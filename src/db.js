const { Pool } = require('pg');

const isProd = process.env.NODE_ENV === 'production';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Render requires SSL for hosted databases; local Postgres does not.
  ssl: isProd ? { rejectUnauthorized: false } : false,
});

module.exports = pool;
