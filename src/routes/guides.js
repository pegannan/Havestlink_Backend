const express = require('express');
const { query, param } = require('express-validator');
const pool = require('../db');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');

const router = express.Router();

const TOPICS = ['drying', 'crate_handling', 'storage_conditions', 'reducing_spoilage', 'general'];
const escapeLike = (s) => String(s).replace(/[\\%_]/g, '\\$&');

// GET /guides?crop=&topic=&q= : public, filterable
router.get(
  '/',
  query('topic').optional({ values: 'falsy' }).isIn(TOPICS).withMessage('Invalid topic'),
  validate,
  asyncHandler(async (req, res) => {
    const { crop, topic, q } = req.query;
    const where = ['true'];
    const params = [];

    if (crop) {
      params.push(`%${escapeLike(crop)}%`);
      where.push(`crop ILIKE $${params.length}`);
    }
    if (topic) {
      params.push(topic);
      where.push(`topic = $${params.length}`);
    }
    if (q) {
      params.push(`%${escapeLike(q)}%`);
      const n = params.length;
      where.push(`(title ILIKE $${n} OR body ILIKE $${n} OR crop ILIKE $${n})`);
    }

    const { rows } = await pool.query(
      `SELECT id, title, crop, topic, body, sources, updated_at
       FROM guides WHERE ${where.join(' AND ')}
       ORDER BY crop, title`,
      params
    );
    res.json({ guides: rows });
  })
);

// GET /guides/:id
router.get(
  '/:id',
  param('id').isInt({ min: 1 }).withMessage('Invalid guide id'),
  validate,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      'SELECT id, title, crop, topic, body, sources, updated_at FROM guides WHERE id = $1',
      [Number(req.params.id)]
    );
    if (!rows[0]) throw httpError(404, 'Guide not found');
    res.json({ guide: rows[0] });
  })
);

module.exports = router;