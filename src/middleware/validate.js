// this middleware checks the results of express-validator rules and returns a 400 error if any failed. Otherwise it calls next().

const { validationResult } = require('express-validator');

// Place after a list of express-validator rules.
module.exports = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  res.status(400).json({
    error: 'Validation failed',
    details: errors.array().map((e) => ({ field: e.path, message: e.msg })),
  });
};