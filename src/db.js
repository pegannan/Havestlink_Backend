const { Pool, types } = require('pg');

// By default pg returns NUMERIC columns as strings and DATE columns as
// Date objects (which can shift by timezone).
types.setTypeParser(1700, parseFloat); // NUMERIC 
types.setTypeParser(1082, (v) => v);   // DATE- string

// This function decides about SSL from the database address itself because Render databases need SSL, but a local one does not. 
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