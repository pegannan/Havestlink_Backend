const jwt = require('jsonwebtoken');
const pool = require('../db');
const httpError = require('../utils/httpError');

// Use on any route that needs a logged-in user.
// Reads the "Authorization: Bearer <token>", checks it, and sets req.user.
async function authRequired(req, res, next) {
  try {
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw httpError(401, 'Login required');
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      throw httpError(401, 'Session expired or invalid. Please log in again.');
    }

    // Look the user up again instead of trusting the token's role.
    // That way a deleted account, or a changed role, takes effect immediately.
    const { rows } = await pool.query(
      'SELECT id, role FROM users WHERE id = $1',
      [payload.id]
    );
    if (!rows[0]) throw httpError(401, 'Account no longer exists');

    req.user = { id: rows[0].id, role: rows[0].role };
    next();
  } catch (err) {
    next(err);
  }
}

// Use AFTER authRequired. for example: requireRole('farmer') or requireRole('farmer', 'admin') to allow either.
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return next(httpError(401, 'Login required'));
    if (!allowedRoles.includes(req.user.role)) {
      return next(httpError(403, 'You do not have permission to do that'));
    }
    next();
  };
}

module.exports = { authRequired, requireRole };