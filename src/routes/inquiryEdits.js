const express = require('express');
const { body, param } = require('express-validator');
const pool = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');

// A buyer can change or remove their OWN inquiry.
// (The seller's accept and decline live in inquiries.js.)
const router = express.Router();

const idRule = param('id').isInt({ min: 1 }).withMessage('Invalid id');

// PUT /inquiries/:id : edit quantity and message, only while the inquiry is still pending
router.put(
  '/inquiries/:id',
  authRequired,
  requireRole('buyer'),
  idRule,
  body('quantity_requested').isFloat({ gt: 0 }).withMessage('Quantity must be more than 0'),
  body('message').optional({ values: 'falsy' }).trim().isLength({ max: 500 })
    .withMessage('Message must be 500 characters or fewer'),
  validate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const wanted = Number(req.body.quantity_requested);

    const { rows } = await pool.query(
      `SELECT i.status, l.quantity, l.removed
       FROM inquiries i
       JOIN listings l ON l.id = i.listing_id
       WHERE i.id = $1 AND i.buyer_id = $2`,
      [id, req.user.id]
    );
    const found = rows[0];
    if (!found) throw httpError(404, 'Inquiry not found');
    if (found.status !== 'pending') {
      throw httpError(409, "This inquiry has already been answered, so it can't be edited");
    }
    if (found.removed) throw httpError(409, 'This listing is no longer available');
    if (wanted > found.quantity) throw httpError(400, `Only ${found.quantity} available. Ask for less.`);

    // The extra "status = 'pending'" protects us if the seller accepts at the very same moment
    const updated = await pool.query(
      `UPDATE inquiries SET quantity_requested = $1, message = $2
       WHERE id = $3 AND buyer_id = $4 AND status = 'pending'
       RETURNING id`,
      [wanted, req.body.message || null, id, req.user.id]
    );
    if (!updated.rows[0]) {
      throw httpError(409, "This inquiry was just answered, so it can't be edited");
    }
    res.json({ ok: true });
  })
);

// DELETE /inquiries/:id : withdraw a pending inquiry or clear a declined one.
// Accepted inquiries stay, because the stock has already been set aside for them.
router.delete(
  '/inquiries/:id',
  authRequired,
  requireRole('buyer'),
  idRule,
  validate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const deleted = await pool.query(
      `DELETE FROM inquiries
       WHERE id = $1 AND buyer_id = $2 AND status <> 'accepted'
       RETURNING id`,
      [id, req.user.id]
    );
    if (!deleted.rows[0]) {
      // Work out why item failed: not theirs (404) or already accepted (409)
      const own = await pool.query(
        'SELECT 1 FROM inquiries WHERE id = $1 AND buyer_id = $2',
        [id, req.user.id]
      );
      throw own.rows[0]
        ? httpError(409, "Accepted inquiries can't be deleted")
        : httpError(404, 'Inquiry not found');
    }
    res.status(204).end();
  })
);

module.exports = router;