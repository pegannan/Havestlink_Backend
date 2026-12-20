const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const pool = require('./db');
const listingsRoutes = require('./routes/listings');
const guidesRoutes = require('./routes/guides');
const authRoutes = require('./routes/auth');
const meRoutes = require('./routes/me');
const errorHandler = require('./middleware/errorHandler');
const inquiriesRoutes = require('./routes/inquiries');
const adminRoutes = require('./routes/admin');
const inquiryEdits = require('./routes/inquiryEdits');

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
app.use('/listings', listingsRoutes);
app.use('/guides', guidesRoutes);
app.use(inquiriesRoutes);
app.use('/admin', adminRoutes);
app.use('/inquiry-edits', inquiryEdits);

// Anything not matched above
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// Must be last
app.use(errorHandler);

module.exports = app;