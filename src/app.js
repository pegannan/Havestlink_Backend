const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const pool = require('./db');
const authRoutes = require('./routes/auth');
const meRoutes = require('./routes/me');
const { authRequired, requireRole } = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(
  cors({
    // Comma-separated list, must match the browser's origin EXACTLY
    origin: (process.env.CLIENT_ORIGIN || '').split(',').map((s) => s.trim()),
  })
);
app.use(express.json());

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

app.use('/auth', authRoutes);
app.use('/me', meRoutes);

// TEMPORARY test route. Delete this on Day 4.
app.get('/_test/farmers-only', authRequired, requireRole('farmer'), (req, res) => {
  res.json({ ok: true, message: 'You are a farmer' });
});

// Anything not matched above
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// Must be last
app.use(errorHandler);

module.exports = app;