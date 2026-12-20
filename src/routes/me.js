// This file defines the /me routes, which are for the logged-in user to view and edit their own profile. It is mounted at /me in app.js.

const express = require('express');
const { body } = require('express-validator');
const pool = require('../db');
const { authRequired } = require('../middleware/auth');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { toPublicUser } = require('../utils/users');

const router = express.Router();

// Every route in this file needs a logged-in user
router.use(authRequired);

// GET /me : my profile
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [
      req.user.id,
    ]);
    if (!rows[0]) throw httpError(404, 'User not found');
    res.json({ user: toPublicUser(rows[0]) });
  })
);

const profileRules = [
  body('name').trim().isLength({ min: 1, max: 100 })
    .withMessage('Name is required (max 100 characters)'),
  body('region').optional({ values: 'falsy' }).trim().isLength({ max: 100 })
    .withMessage('Region is too long'),
  body('market').optional({ values: 'falsy' }).trim().isLength({ max: 150 })
    .withMessage('Market is too long'),
  body('phone').optional({ values: 'falsy' }).trim().isLength({ max: 30 })
    .withMessage('Phone is too long'),
  body('bio').optional({ values: 'falsy' }).trim().isLength({ max: 500 })
    .withMessage('Bio must be 500 characters or fewer'),
];

// PUT /me : update my profile
// Only these five fields can change. Email, role and password are not editable here. (Password changes are handled in auth.js.)
router.put(
  '/',
  profileRules,
  validate,
  asyncHandler(async (req, res) => {
    const { name, region, market, phone, bio } = req.body;

    const { rows } = await pool.query(
      `UPDATE users
       SET name = $1, region = $2, market = $3, phone = $4, bio = $5
       WHERE id = $6
       RETURNING *`,
      [name, region || null, market || null, phone || null, bio || null, req.user.id]
    );

    res.json({ user: toPublicUser(rows[0]) });
  })
);

module.exports = router;