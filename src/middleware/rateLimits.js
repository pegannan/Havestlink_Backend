const { rateLimit } = require('express-rate-limit');

// What the person sees when they hit a limit (the frontend shows the "error" text)
const tooMany = (what) => ({
  error: `Too many ${what}. Please wait a few minutes and try again.`,
});

const common = { standardHeaders: 'draft-7', legacyHeaders: false };

// Only FAILED log ins count, so a real user who logs in fine is never blocked,
// but someone guessing passwords is stopped after 20 wrong tries.
const loginLimiter = rateLimit({
  ...common,
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  message: tooMany('failed log in attempts'),
});

// Stops someone creating thousands of accounts
const registerLimiter = rateLimit({
  ...common,
  windowMs: 60 * 60 * 1000,
  limit: 30,
  message: tooMany('sign-up attempts'),
});

// A generous ceiling for everything else, to blunt simple flooding
const apiLimiter = rateLimit({
  ...common,
  windowMs: 15 * 60 * 1000,
  limit: 1500,
  message: tooMany('requests'),
});

module.exports = { loginLimiter, registerLimiter, apiLimiter };