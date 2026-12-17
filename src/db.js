const { Pool, types } = require('pg');

// By default pg returns NUMERIC columns as strings and DATE columns as
// Date objects (which can shift by timezone). Fix both once, here.
types.setTypeParser(1700, parseFloat); // NUMERIC -> number
types.setTypeParser(1082, (v) => v);   // DATE    -> 'YYYY-MM-DD' string

const isProd = process.env.NODE_ENV === 'production';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Render requires SSL for hosted databases; local Postgres does not.
  ssl: isProd ? { rejectUnauthorized: false } : false,
});

module.exports = pool;