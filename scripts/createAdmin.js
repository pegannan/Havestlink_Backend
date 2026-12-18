// Creates an admin account directly in a database (admins cannot self-register).
//
// Usage:
//   node scripts/createAdmin.js <databaseUrl> <email> <password> "<name>"
//
// Example (local):
//   node scripts/createAdmin.js postgres://postgres:PASS@localhost:5432/harvestlink admin@harvestlink.test Admin12345 "Site Admin"

const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

async function main() {
  const [databaseUrl, email, password, name] = process.argv.slice(2);

  if (!databaseUrl || !email || !password || !name) {
    console.error('Usage: node scripts/createAdmin.js <databaseUrl> <email> <password> "<name>"');
    process.exit(1);
  }
  if (password.length < 8) {
    console.error('Password must be at least 8 characters.');
    process.exit(1);
  }

  // Hosted databases (like Render) need SSL; a local one does not.
  const isLocal = /localhost|127\.0\.0\.1/.test(databaseUrl);
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });

  try {
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'admin')
       RETURNING id, email, role`,
      [name, email.toLowerCase(), hash]
    );
    console.log('Admin created:', rows[0]);
  } catch (err) {
    if (err.code === '23505') console.error('That email already exists.');
    else console.error('Failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();