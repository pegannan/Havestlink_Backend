const pool = require('../db');

// Runs fn(client) between BEGIN and COMMIT. If anything throws, everything
// done inside is rolled back, so we never end up with half-finished changes.
module.exports = async function inTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};