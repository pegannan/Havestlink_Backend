const express = require('express');
const { body, query, param } = require('express-validator');
const pool = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');

const router = express.Router();

const FRESHNESS = ['fresh_harvest', 'sell_soon', 'sold_out'];

// Every listing query starts from this, so stock_level is always derived fresh.
const BASE_SELECT = `
  SELECT l.*,
         u.name   AS seller_name,
         u.region AS seller_region,
         CASE WHEN l.quantity = 0 THEN 'out'
              WHEN l.quantity <= l.low_stock_threshold THEN 'low'
              ELSE 'in_stock' END AS stock_level
  FROM listings l
  JOIN users u ON u.id = l.seller_id`;

const hasValue = (v) => v !== undefined && v !== null && v !== '';
const escapeLike = (s) => String(s).replace(/[\\%_]/g, '\\$&');

async function findListing(id) {
  const { rows } = await pool.query(
    `${BASE_SELECT} WHERE l.id = $1 AND l.removed = false`,
    [id]
  );
  return rows[0];
}

// Runs fn(client) inside BEGIN/COMMIT, rolling back if anything throws.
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

function declinePending(client, listingId, note) {
  return client.query(
    `UPDATE inquiries
     SET status = 'declined', responded_at = now(), response_note = $2
     WHERE listing_id = $1 AND status = 'pending'`,
    [listingId, note]
  );
}

const idRule = param('id').isInt({ min: 1 }).withMessage('Invalid listing id');

// Fields shared by create and update
const fieldRules = [
  body('produce_name').trim().isLength({ min: 1, max: 100 })
    .withMessage('Produce name is required (max 100 characters)'),
  body('variety').optional({ values: 'falsy' }).trim().isLength({ max: 100 })
    .withMessage('Variety is too long'),
  body('unit').trim().isLength({ min: 1, max: 30 })
    .withMessage('Unit is required (for example kg, crate, bag)'),
  body('unit_price').isFloat({ gt: 0 }).withMessage('Unit price must be more than 0').toFloat(),
  body('market').trim().isLength({ min: 1, max: 150 })
    .withMessage('Market or location is required'),
  body('region').optional({ values: 'falsy' }).trim().isLength({ max: 100 })
    .withMessage('Region is too long'),
  body('available_from').optional({ values: 'falsy' })
    .isDate({ format: 'YYYY-MM-DD', strictMode: true })
    .withMessage('Available-from must be a date like 2026-12-15'),
  body('available_until').optional({ values: 'falsy' })
    .isDate({ format: 'YYYY-MM-DD', strictMode: true })
    .withMessage('Available-until must be a date like 2026-12-20')
    .bail()
    .custom((v, { req }) => !req.body.available_from || v >= req.body.available_from)
    .withMessage('Available-until cannot be before available-from'),
  body('notes').optional({ values: 'falsy' }).trim().isLength({ max: 500 })
    .withMessage('Notes must be 500 characters or fewer'),
  body('low_stock_threshold').optional({ values: 'falsy' })
    .isFloat({ min: 0 }).withMessage('Low-stock threshold must be 0 or more'),
];

const createRules = [
  body('quantity').isFloat({ gt: 0 }).withMessage('Quantity must be more than 0').toFloat(),
  body('freshness').isIn(['fresh_harvest', 'sell_soon'])
    .withMessage('Freshness must be fresh_harvest or sell_soon'),
  ...fieldRules,
];

const updateRules = [
  body('quantity').isFloat({ min: 0 }).withMessage('Quantity must be 0 or more').toFloat(),
  body('freshness').isIn(FRESHNESS).withMessage('Invalid freshness value')
    .bail()
    .custom((v, { req }) => (v === 'sold_out') === (Number(req.body.quantity) === 0))
    .withMessage('Sold Out listings must have quantity 0, and quantity 0 means Sold Out'),
  ...fieldRules,
];

const listRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be 1 or more'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('limit must be 1 to 50'),
  query('freshness').optional({ values: 'falsy' }).isIn(FRESHNESS)
    .withMessage('Invalid freshness filter'),
  query('sort').optional({ values: 'falsy' }).isIn(['newest', 'price_low', 'price_high'])
    .withMessage('Invalid sort option'),
  query('min_price').optional({ values: 'falsy' }).isFloat({ min: 0 })
    .withMessage('min_price must be 0 or more'),
  query('max_price').optional({ values: 'falsy' }).isFloat({ min: 0 })
    .withMessage('max_price must be 0 or more'),
];

const ORDER = {
  newest: 'l.created_at DESC',
  price_low: 'l.unit_price ASC, l.created_at DESC',
  price_high: 'l.unit_price DESC, l.created_at DESC',
};

// GET /listings : public browse with filters and pagination
router.get(
  '/',
  listRules,
  validate,
  asyncHandler(async (req, res) => {
    const { produce, market, region, freshness, q, sort, location, min_price, max_price } = req.query;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 12;

    const where = ['l.removed = false'];
    const params = [];
    const addLike = (column, value) => {
      params.push(`%${escapeLike(value)}%`);
      where.push(`${column} ILIKE $${params.length}`);
    };

    if (produce) addLike('l.produce_name', produce);
    if (market) addLike('l.market', market);
    if (region) addLike('l.region', region);
    if (location) {
      // The marketplace "Location" box matches either the market or the region
      params.push(`%${escapeLike(location)}%`);
      where.push(`(l.market ILIKE $${params.length} OR l.region ILIKE $${params.length})`);
    }
    if (min_price) {
      params.push(Number(min_price));
      where.push(`l.unit_price >= $${params.length}`);
    }
    if (max_price) {
      params.push(Number(max_price));
      where.push(`l.unit_price <= $${params.length}`);
    }
    if (freshness) {
      params.push(freshness);
      where.push(`l.freshness = $${params.length}`);
    }
    if (q) {
      params.push(`%${escapeLike(q)}%`);
      const n = params.length;
      where.push(
        `(l.produce_name ILIKE $${n} OR l.variety ILIKE $${n} OR l.market ILIKE $${n} OR l.notes ILIKE $${n})`
      );
    }
    const whereSql = where.join(' AND ');

    const count = await pool.query(
      `SELECT COUNT(*)::int AS total FROM listings l WHERE ${whereSql}`,
      params
    );
    const total = count.rows[0].total;

    // Sold Out listings always sink to the bottom
    const orderSql = `(l.freshness = 'sold_out') ASC, ${ORDER[sort] || ORDER.newest}`;
    const { rows } = await pool.query(
      `${BASE_SELECT} WHERE ${whereSql} ORDER BY ${orderSql}
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, (page - 1) * limit]
    );

    res.json({ listings: rows, page, limit, total, total_pages: Math.ceil(total / limit) });
  })
);

// GET /listings/mine : the logged-in farmer's own listings (must be above /:id)
router.get(
  '/mine',
  authRequired,
  requireRole('farmer'),
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      `SELECT l.*,
              CASE WHEN l.quantity = 0 THEN 'out'
                   WHEN l.quantity <= l.low_stock_threshold THEN 'low'
                   ELSE 'in_stock' END AS stock_level,
              (SELECT COUNT(*)::int FROM inquiries i
                WHERE i.listing_id = l.id AND i.status = 'pending') AS pending_inquiries
       FROM listings l
       WHERE l.seller_id = $1
       ORDER BY l.created_at DESC`,
      [req.user.id]
    );
    res.json({ listings: rows });
  })
);

// GET /listings/:id : public detail
router.get(
  '/:id',
  idRule,
  validate,
  asyncHandler(async (req, res) => {
    const listing = await findListing(Number(req.params.id));
    if (!listing) throw httpError(404, 'Listing not found');
    res.json({ listing });
  })
);

// POST /listings : farmers only
router.post(
  '/',
  authRequired,
  requireRole('farmer'),
  createRules,
  validate,
  asyncHandler(async (req, res) => {
    const b = req.body;
    const quantity = Number(b.quantity);
    // Default low-stock warning at 20% of the starting quantity
    const threshold = hasValue(b.low_stock_threshold)
      ? Number(b.low_stock_threshold)
      : Math.round(quantity * 0.2 * 100) / 100;

    const { rows } = await pool.query(
      `INSERT INTO listings
         (seller_id, produce_name, variety, quantity, initial_quantity, low_stock_threshold,
          unit, unit_price, market, region, freshness, available_from, available_until, notes)
       VALUES ($1,$2,$3,$4,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       RETURNING id`,
      [
        req.user.id, b.produce_name, b.variety || null, quantity, threshold,
        b.unit, b.unit_price, b.market, b.region || null, b.freshness,
        b.available_from || null, b.available_until || null, b.notes || null,
      ]
    );
    res.status(201).json({ listing: await findListing(rows[0].id) });
  })
);

// PUT /listings/:id : owner only
router.put(
  '/:id',
  authRequired,
  requireRole('farmer'),
  idRule,
  updateRules,
  validate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const b = req.body;

    await inTransaction(async (client) => {
      // seller_id in the WHERE clause is what stops farmer B editing farmer A's listing
      const { rows } = await client.query(
        `UPDATE listings SET
           produce_name = $1, variety = $2, quantity = $3, unit = $4, unit_price = $5,
           market = $6, region = $7, freshness = $8, available_from = $9,
           available_until = $10, notes = $11,
           initial_quantity = GREATEST(initial_quantity, $3::numeric),
           low_stock_threshold = COALESCE($12::numeric, low_stock_threshold),
           updated_at = now()
         WHERE id = $13 AND seller_id = $14 AND removed = false
         RETURNING id`,
        [
          b.produce_name, b.variety || null, Number(b.quantity), b.unit, b.unit_price,
          b.market, b.region || null, b.freshness, b.available_from || null,
          b.available_until || null, b.notes || null,
          hasValue(b.low_stock_threshold) ? Number(b.low_stock_threshold) : null,
          id, req.user.id,
        ]
      );
      if (!rows[0]) throw httpError(404, 'Listing not found');
      if (b.freshness === 'sold_out') await declinePending(client, id, 'Listing sold out');
    });

    res.json({ listing: await findListing(id) });
  })
);

// PATCH /listings/:id/sold-out : one-click "mark as Sold Out"
router.patch(
  '/:id/sold-out',
  authRequired,
  requireRole('farmer'),
  idRule,
  validate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);

    await inTransaction(async (client) => {
      const { rows } = await client.query(
        `UPDATE listings
         SET quantity = 0, freshness = 'sold_out', updated_at = now()
         WHERE id = $1 AND seller_id = $2 AND removed = false
         RETURNING id`,
        [id, req.user.id]
      );
      if (!rows[0]) throw httpError(404, 'Listing not found');
      await declinePending(client, id, 'Listing sold out');
    });

    res.json({ listing: await findListing(id) });
  })
);

// DELETE /listings/:id : owner only. Soft delete, so history is kept.
router.delete(
  '/:id',
  authRequired,
  requireRole('farmer'),
  idRule,
  validate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);

    await inTransaction(async (client) => {
      const { rows } = await client.query(
        `UPDATE listings SET removed = true, updated_at = now()
         WHERE id = $1 AND seller_id = $2 AND removed = false
         RETURNING id`,
        [id, req.user.id]
      );
      if (!rows[0]) throw httpError(404, 'Listing not found');
      await declinePending(client, id, 'Listing removed by the seller');
    });

    res.status(204).end();
  })
);

module.exports = router;