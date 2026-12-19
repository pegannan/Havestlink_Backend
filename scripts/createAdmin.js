// Creates an admin account, or resets the password of an existing admin.
// Admins cannot self-register, so this script is the only way to make one.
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

  // Hosted databases (Neon, Render) need SSL; a local one does not.
  const isLocal = /localhost|127\.0\.0\.1/.test(databaseUrl);
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });

  try {
    const cleanEmail = email.toLowerCase();
    const hash = await bcrypt.hash(password, 10);

    // Is there already an account with this email?
    const existing = await pool.query(
      'SELECT id, role FROM users WHERE lower(email) = $1',
      [cleanEmail]
    );

    if (existing.rows[0]) {
      // Never turn an ordinary farmer or buyer into an admin by accident
      if (existing.rows[0].role !== 'admin') {
        console.error(`That email belongs to a ${existing.rows[0].role} account, not an admin.`);
        process.exitCode = 1;
        return;
      }
      await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, existing.rows[0].id]);
      console.log('Admin already existed. Password reset for:', cleanEmail);
      return;
    }

    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'admin')
       RETURNING id, email, role`,
      [name, cleanEmail, hash]
    );
    console.log('Admin created:', rows[0]);
  } catch (err) {
    console.error('Failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();