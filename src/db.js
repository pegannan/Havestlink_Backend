const { Pool, types } = require('pg');

// By default pg returns NUMERIC columns as strings and DATE columns as
// Date objects (which can shift by timezone). Fix both once, here.
types.setTypeParser(1700, parseFloat); // NUMERIC -> number
types.setTypeParser(1082, (v) => v);   // DATE    -> 'YYYY-MM-DD' string

// Decide about SSL from the database address itself.
// - Local Postgres (localhost) does not use SSL.
// - Render's INTERNAL address is a short name with no dots (no SSL needed).
// - Render's EXTERNAL address has dots (it ends in .render.com) and requires SSL.
function needsSsl(connectionString) {
  try {
    const host = new URL(connectionString).hostname;
    return host.includes('.') && host !== 'localhost' && host !== '127.0.0.1';
  } catch {
    return false;
  }
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: needsSsl(process.env.DATABASE_URL) ? { rejectUnauthorized: false } : false,
});

module.exports = pool;