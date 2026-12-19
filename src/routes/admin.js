const express = require('express');
const { body, query, param } = require('express-validator');
const pool = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const inTransaction = require('../utils/transaction');

const router = express.Router();

// Every route in this file is for admins only.
router.use(authRequired, requireRole('admin'));

const TOPICS = ['drying', 'crate_handling', 'storage_conditions', 'reducing_spoilage', 'general'];
const idRule = param('id').isInt({ min: 1 }).withMessage('Invalid id');

// ---------- Summary counts ----------

// GET /admin/summary
router.get(
  '/summary',
  asyncHandler(async (req, res) => {
    const count = async (sql) => (await pool.query(sql)).rows[0].n;

    const [active, total, inquiries, pending, low] = await Promise.all([
      // "Active" = still on the board and not sold out (see Decisions.md)
      count(`SELECT COUNT(*)::int AS n FROM listings WHERE removed = false AND freshness <> 'sold_out'`),
      count(`SELECT COUNT(*)::int AS n FROM listings WHERE removed = false`),
      count(`SELECT COUNT(*)::int AS n FROM inquiries`),
      count(`SELECT COUNT(*)::int AS n FROM inquiries WHERE status = 'pending'`),
      count(`SELECT COUNT(*)::int AS n FROM listings
             WHERE removed = false AND quantity > 0 AND quantity <= low_stock_threshold`),
    ]);

    // Users grouped by role, with a zero for any role nobody has yet
    const roles = await pool.query('SELECT role, COUNT(*)::int AS n FROM users GROUP BY role');
    const usersByRole = { farmer: 0, buyer: 0, admin: 0 };
    roles.rows.forEach((r) => { usersByRole[r.role] = r.n; });

    res.json({
      active_listings: active,
      total_listings: total,
      inquiries_placed: inquiries,
      pending_inquiries: pending,
      low_stock: low,
      users_by_role: usersByRole,
    });
  })
);

// ---------- Listing moderation ----------

// GET /admin/listings?status=live|removed|all
router.get(
  '/listings',
  query('status').optional({ values: 'falsy' }).isIn(['live', 'removed', 'all'])
    .withMessage('Invalid status'),
  validate,
  asyncHandler(async (req, res) => {
    const status = req.query.status || 'live';
    // These strings are fixed in our code, never built from user input
    const where = { live: 'WHERE l.removed = false', removed: 'WHERE l.removed = true', all: '' }[status];

    const { rows } = await pool.query(
      `SELECT l.*, u.name AS seller_name, u.email AS seller_email
       FROM listings l JOIN users u ON u.id = l.seller_id
       ${where}
       ORDER BY l.created_at DESC
       LIMIT 200`
    );
    res.json({ listings: rows });
  })
);

// PUT /admin/listings/:id : fix inaccurate details on any listing.
// Stock and freshness are left alone on purpose, so the stock rules stay with the seller.
router.put(
  '/listings/:id',
  idRule,
  body('produce_name').trim().isLength({ min: 1, max: 100 }).withMessage('Produce name is required'),
  body('variety').optional({ values: 'falsy' }).trim().isLength({ max: 100 }).withMessage('Variety is too long'),
  body('unit_price').isFloat({ gt: 0 }).withMessage('Unit price must be more than 0'),
  body('market').trim().isLength({ min: 1, max: 150 }).withMessage('Market is required'),
  body('region').optional({ values: 'falsy' }).trim().isLength({ max: 100 }).withMessage('Region is too long'),
  body('notes').optional({ values: 'falsy' }).trim().isLength({ max: 500 }).withMessage('Notes are too long'),
  validate,
  asyncHandler(async (req, res) => {
    const b = req.body;
    const { rows } = await pool.query(
      `UPDATE listings
       SET produce_name = $1, variety = $2, unit_price = $3, market = $4,
           region = $5, notes = $6, updated_at = now()
       WHERE id = $7 AND removed = false
       RETURNING *`,
      [b.produce_name, b.variety || null, Number(b.unit_price), b.market,
       b.region || null, b.notes || null, Number(req.params.id)]
    );
    if (!rows[0]) throw httpError(404, 'Listing not found');
    res.json({ listing: rows[0] });
  })
);

// DELETE /admin/listings/:id : remove a misleading listing (hidden, not erased)
router.delete(
  '/listings/:id',
  idRule,
  validate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    await inTransaction(async (client) => {
      const { rows } = await client.query(
        `UPDATE listings SET removed = true, updated_at = now()
         WHERE id = $1 AND removed = false RETURNING id`,
        [id]
      );
      if (!rows[0]) throw httpError(404, 'Listing not found');
      // Buyers waiting on a removed listing should not be left hanging
      await client.query(
        `UPDATE inquiries
         SET status = 'declined', responded_at = now(), response_note = 'Listing removed by an admin'
         WHERE listing_id = $1 AND status = 'pending'`,
        [id]
      );
    });
    res.status(204).end();
  })
);

// ---------- Guides ----------

const guideRules = [
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Title is required (max 200 characters)'),
  body('crop').trim().isLength({ min: 1, max: 100 }).withMessage('Crop is required'),
  body('topic').isIn(TOPICS).withMessage('Choose a valid topic'),
  body('body').trim().isLength({ min: 1, max: 5000 }).withMessage('Guide text is required (max 5000 characters)'),
  body('sources').optional({ values: 'falsy' }).trim().isLength({ max: 1000 }).withMessage('Sources are too long'),
];

// POST /admin/guides
router.post(
  '/guides',
  guideRules,
  validate,
  asyncHandler(async (req, res) => {
    const b = req.body;
    const { rows } = await pool.query(
      `INSERT INTO guides (title, crop, topic, body, sources, created_by)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [b.title, b.crop, b.topic, b.body, b.sources || null, req.user.id]
    );
    res.status(201).json({ guide: rows[0] });
  })
);

// PUT /admin/guides/:id
router.put(
  '/guides/:id',
  idRule,
  guideRules,
  validate,
  asyncHandler(async (req, res) => {
    const b = req.body;
    const { rows } = await pool.query(
      `UPDATE guides
       SET title = $1, crop = $2, topic = $3, body = $4, sources = $5, updated_at = now()
       WHERE id = $6 RETURNING *`,
      [b.title, b.crop, b.topic, b.body, b.sources || null, Number(req.params.id)]
    );
    if (!rows[0]) throw httpError(404, 'Guide not found');
    res.json({ guide: rows[0] });
  })
);

// DELETE /admin/guides/:id
router.delete(
  '/guides/:id',
  idRule,
  validate,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query('DELETE FROM guides WHERE id = $1 RETURNING id', [
      Number(req.params.id),
    ]);
    if (!rows[0]) throw httpError(404, 'Guide not found');
    res.status(204).end();
  })
);

module.exports = router;