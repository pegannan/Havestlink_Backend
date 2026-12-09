require('dotenv').config(); // must run before db.js is loaded
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(helmet());
app.use(
  cors({
    // Comma-separated list, must match the browser's origin EXACTLY
    origin: (process.env.CLIENT_ORIGIN || '').split(',').map((s) => s.trim()),
  })
);
app.use(express.json());

// Day 1 smoke test: proves the server, .env and database all work together
app.get('/health', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT now() AS time');
    res.json({ status: 'ok', dbTime: rows[0].time });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error', message: 'Database unreachable' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));