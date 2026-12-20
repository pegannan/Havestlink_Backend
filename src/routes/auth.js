const express = require('express');
const bcrypt = require('bcryptjs');
const { body } = require('express-validator');
const pool = require('../db');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { signToken, toPublicUser } = require('../utils/users');

const router = express.Router();

const registerRules = [
  body('name').trim().isLength({ min: 1, max: 100 })
    .withMessage('Name is required (max 100 characters)'),
  body('email').trim().isEmail().withMessage('Enter a valid email address'),
  body('password').isLength({ min: 8, max: 72 })
    .withMessage('Password must be 8 to 72 characters'),
  // Only farmer or buyer can self-register. Admins are created in the database.
  body('role').isIn(['farmer', 'buyer'])
    .withMessage('Role must be farmer or buyer'),
  body('region').optional({ values: 'falsy' }).trim().isLength({ max: 100 }),
  body('market').optional({ values: 'falsy' }).trim().isLength({ max: 150 }),
  body('phone').optional({ values: 'falsy' }).trim().isLength({ max: 30 }),
];

const loginRules = [
  body('email').trim().isEmail().withMessage('Enter a valid email address'),
  body('password').notEmpty().withMessage('Password is required'),
];

// POST /auth/register
router.post(
  '/register',
  registerRules,
  validate,
  asyncHandler(async (req, res) => {
    const { name, password, role, region, market, phone } = req.body;
    const email = req.body.email.toLowerCase();

    const passwordHash = await bcrypt.hash(password, 10);

    try {
      const { rows } = await pool.query(
        `INSERT INTO users (name, email, password_hash, role, region, market, phone)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [name, email, passwordHash, role, region || null, market || null, phone || null]
      );
      const user = rows[0];
      res.status(201).json({ token: signToken(user), user: toPublicUser(user) });
    } catch (err) {
      // 23505 = unique violation (email already registered)
      if (err.code === '23505') {
        throw httpError(409, 'An account with this email already exists');
      }
      throw err;
    }
  })
);

// POST /auth/login
router.post(
  '/login',
  loginRules,
  validate,
  asyncHandler(async (req, res) => {
    const email = req.body.email.toLowerCase();

    const { rows } = await pool.query(
      'SELECT * FROM users WHERE lower(email) = $1',
      [email]
    );
    const user = rows[0];

    // Same message for "no such email" and "wrong password" so attackers
    // cannot discover which emails are registered.
    const ok = user && (await bcrypt.compare(req.body.password, user.password_hash));
    if (!ok) throw httpError(401, 'Invalid email or password');

    res.json({ token: signToken(user), user: toPublicUser(user) });
  })
);

// module.exports is for testing purposes, so the app can mount this router at /auth
module.exports = router;