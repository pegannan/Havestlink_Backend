const express = require('express');
const { body, query, param } = require('express-validator');
const pool = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');

const router = express.Router();

const idRule = param('id').isInt({ min: 1 }).withMessage('Invalid id');

// Contact phone numbers are shared only once an inquiry is ACCEPTED.
const BUYER_SELECT = `
  SELECT i.*, l.produce_name, l.variety, l.unit, l.unit_price, l.market,
         user.name AS seller_name,
         CASE WHEN i.status = 'accepted' THEN user.phone END AS seller_phone
  FROM inquiries i
  JOIN listings l ON l.id = i.listing_id
  JOIN users user ON user.id = l.seller_id`;

const SELLER_SELECT = `
  SELECT i.*, l.produce_name, l.variety, l.unit, l.market,
         l.quantity AS stock_remaining,
         buyer.name AS buyer_name, buyer.market AS buyer_market,
         CASE WHEN i.status = 'accepted' THEN buyer.phone END AS buyer_phone
  FROM inquiries i
  JOIN listings l ON l.id = i.listing_id
  JOIN users buyer ON buyer.id = i.buyer_id`;

async function inTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// POST /listings/:id/inquiries : buyers only
router.post(
  '/listings/:id/inquiries',
  authRequired,
  requireRole('buyer'),
  idRule,
  body('quantity_requested').isFloat({ gt: 0 })
    .withMessage('Quantity must be more than 0').toFloat(),
  body('message').optional({ values: 'falsy' }).trim().isLength({ max: 500 })
    .withMessage('Message must be 500 characters or fewer'),
  validate,
  asyncHandler(async (req, res) => {
    const listingId = Number(req.params.id);
    const wanted = Number(req.body.quantity_requested);

    const { rows } = await pool.query(
      'SELECT id, quantity, freshness FROM listings WHERE id = $1 AND removed = false',
      [listingId]
    );
    const listing = rows[0];
    if (!listing) throw httpError(404, 'Listing not found');
    if (listing.freshness === 'sold_out' || listing.quantity === 0) {
      throw httpError(409, 'This listing is sold out');
    }
    if (wanted > listing.quantity) {
      throw httpError(400, `Only ${listing.quantity} available. Ask for less.`);
    }

    try {
      const ins = await pool.query(
        `INSERT INTO inquiries (listing_id, buyer_id, quantity_requested, message)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [listingId, req.user.id, wanted, req.body.message || null]
      );
      const view = await pool.query(`${BUYER_SELECT} WHERE i.id = $1`, [ins.rows[0].id]);
      res.status(201).json({ inquiry: view.rows[0] });
    } catch (err) {
      // The partial unique index allows only one pending inquiry per buyer per listing
      if (err.code === '23505') {
        throw httpError(409, 'You already have a pending inquiry on this listing');
      }
      throw err;
    }
  })
);

// GET /me/inquiries : the buyer's tracking page
router.get(
  '/me/inquiries',
  authRequired,
  requireRole('buyer'),
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      `${BUYER_SELECT} WHERE i.buyer_id = $1 ORDER BY i.created_at DESC`,
      [req.user.id]
    );
    res.json({ inquiries: rows });
  })
);

// GET /me/inquiries/received : the farmer's inbox (pending first)
router.get(
  '/me/inquiries/received',
  authRequired,
  requireRole('farmer'),
  query('status').optional({ values: 'falsy' }).isIn(['pending', 'accepted', 'declined'])
    .withMessage('Invalid status filter'),
  validate,
  asyncHandler(async (req, res) => {
    const params = [req.user.id];
    let statusSql = '';
    if (req.query.status) {
      params.push(req.query.status);
      statusSql = 'AND i.status = $2';
    }
    const { rows } = await pool.query(
      `${SELLER_SELECT}
       WHERE l.seller_id = $1 ${statusSql}
       ORDER BY (i.status = 'pending') DESC, i.created_at DESC`,
      params
    );
    res.json({ inquiries: rows });
  })
);

// PATCH /inquiries/:id : the listing's owner accepts or declines
router.patch(
  '/inquiries/:id',
  authRequired,
  requireRole('farmer'),
  idRule,
  body('status').isIn(['accepted', 'declined'])
    .withMessage('Status must be accepted or declined'),
  body('note').optional({ values: 'falsy' }).trim().isLength({ max: 200 })
    .withMessage('Note must be 200 characters or fewer'),
  validate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const sellerId = req.user.id;
    const note = req.body.note || null;

    if (req.body.status === 'accepted') {
      await inTransaction(async (client) => {
        // Lock the inquiry AND its listing so two accepts cannot oversell the stock
        const { rows } = await client.query(
          `SELECT i.status, i.quantity_requested, i.listing_id, l.seller_id, l.quantity
           FROM inquiries i
           JOIN listings l ON l.id = i.listing_id
           WHERE i.id = $1
           FOR UPDATE OF i, l`,
          [id]
        );
        const row = rows[0];
        if (!row || row.seller_id !== sellerId) throw httpError(404, 'Inquiry not found');
        if (row.status !== 'pending') throw httpError(409, 'This inquiry has already been answered');
        if (row.quantity_requested > row.quantity) {
          throw httpError(409, `Only ${row.quantity} remaining. Decline this request instead.`);
        }

        // The stock flips to Sold Out at zero
        const upd = await client.query(
          `UPDATE listings
           SET quantity  = quantity - $1::numeric,
               freshness = CASE WHEN quantity - $1::numeric = 0 THEN 'sold_out' ELSE freshness END,
               updated_at = now()
           WHERE id = $2
           RETURNING quantity`,
          [row.quantity_requested, row.listing_id]
        );

        await client.query(
          `UPDATE inquiries SET status = 'accepted', responded_at = now(), response_note = $2
           WHERE id = $1`,
          [id, note]
        );

        // If that emptied the listing, decline everyone still waiting
        if (upd.rows[0].quantity === 0) {
          await client.query(
            `UPDATE inquiries
             SET status = 'declined', responded_at = now(), response_note = 'Listing sold out'
             WHERE listing_id = $1 AND status = 'pending'`,
            [row.listing_id]
          );
        }
      });
    } else {
      const upd = await pool.query(
        `UPDATE inquiries
         SET status = 'declined', responded_at = now(), response_note = $3
         WHERE id = $1 AND status = 'pending'
           AND listing_id IN (SELECT id FROM listings WHERE seller_id = $2)
         RETURNING id`,
        [id, sellerId, note]
      );
      if (!upd.rows[0]) {
        // Work out why: not theirs (404) or already answered (409)
        const own = await pool.query(
          `SELECT 1 FROM inquiries i JOIN listings l ON l.id = i.listing_id
           WHERE i.id = $1 AND l.seller_id = $2`,
          [id, sellerId]
        );
        throw own.rows[0]
          ? httpError(409, 'This inquiry has already been answered')
          : httpError(404, 'Inquiry not found');
      }
    }

    const view = await pool.query(`${SELLER_SELECT} WHERE i.id = $1`, [id]);
    res.json({ inquiry: view.rows[0] });
  })
);

module.exports = router;