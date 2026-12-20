// import necessary modules and middleware

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const pool = require('./db');
const { loginLimiter, registerLimiter, apiLimiter } = require('./middleware/rateLimits');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/auth');
const meRoutes = require('./routes/me');
const listingsRoutes = require('./routes/listings');
const inquiriesRoutes = require('./routes/inquiries');
const inquiryEdits = require('./routes/inquiryEdits');
const guidesRoutes = require('./routes/guides');
const adminRoutes = require('./routes/admin');

const app = express();

// Render puts a proxy in front of the server. Without this every visitor would
// look like the same IP address to the rate limiter.
app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    // Comma-separated list, must match the browser's origin EXACTLY
    origin: (process.env.CLIENT_ORIGIN || '').split(',').map((s) => s.trim()),
  })
);
app.use(express.json({ limit: '20kb' })); // plenty for our forms, small enough to refuse junk
app.use(apiLimiter);

// Smoke test: proves the server, .env and database all work together
app.get('/health', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT now() AS time');
    res.json({ status: 'ok', dbTime: rows[0].time });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error', message: 'Database unreachable' });
  }
});

// Stricter limits on the two account endpoints, before the routes themselves. 
// strict limits are needed because these endpoints are public and could be abused by a bot. The other endpoints are protected by authentication, so they don't need such strict limits.
app.use('/auth/login', loginLimiter);
app.use('/auth/register', registerLimiter);

app.use('/auth', authRoutes);
app.use('/me', meRoutes);
app.use('/listings', listingsRoutes);
app.use(inquiriesRoutes);
app.use(inquiryEdits);
app.use('/guides', guidesRoutes);
app.use('/admin', adminRoutes);

// Anything not matched above
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

app.use(errorHandler);

module.exports = app;