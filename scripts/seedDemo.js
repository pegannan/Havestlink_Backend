// Loads the sample data from demoData.js into a database.
//
// Usage:
//   node scripts/seedDemo.js <databaseUrl>
//
// It refuses to run twice, so it will not create duplicates.

const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const { DEMO_PASSWORD, users, listings } = require('./demoData');

// Today plus n days, as YYYY-MM-DD
const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

async function main() {
  const databaseUrl = process.argv[2];
  if (!databaseUrl) {
    console.error('Usage: node scripts/seedDemo.js <databaseUrl>');
    process.exit(1);
  }

  // Hosted databases need SSL; a local one does not.
  const isLocal = /localhost|127\.0\.0\.1/.test(databaseUrl);
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });
  const client = await pool.connect();

  try {
    await client.query('BEGIN'); // all or nothing, so a failure leaves no half-loaded data

    const clash = await client.query(
      'SELECT 1 FROM users WHERE lower(email) = ANY($1)',
      [users.map((u) => u.email)]
    );
    if (clash.rows.length) {
      console.log('Demo accounts already exist. Nothing was changed.');
      await client.query('ROLLBACK');
      return;
    }

    // Accounts
    const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
    const ids = [];
    for (const u of users) {
      const r = await client.query(
        `INSERT INTO users (name, email, password_hash, role, region, market, phone)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [u.name, u.email, hash, u.role, u.region, u.market, u.phone]
      );
      ids.push(r.rows[0].id);
    }
    const farmerIds = ids.slice(0, 3);
    const buyerIds = ids.slice(3);

    // Listings and their inquiries
    let inquiryCount = 0;
    for (const l of listings) {
      const seller = users[l.farmer];
      const soldOut = l.left === 0;
      const threshold = l.threshold ?? Math.round(l.start * 0.2 * 100) / 100;

      const ins = await client.query(
        `INSERT INTO listings
           (seller_id, produce_name, variety, quantity, initial_quantity, low_stock_threshold,
            unit, unit_price, market, region, freshness, available_from, available_until,
            notes, removed)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
         RETURNING id`,
        [
          farmerIds[l.farmer], l.produce, l.variety || null, l.left, l.start, threshold,
          l.unit, l.price, seller.market, seller.region,
          soldOut ? 'sold_out' : l.fresh,
          day(-2), day(Math.max(l.days, 1)),
          l.notes || null, Boolean(l.removed),
        ]
      );

      for (const [buyer, qty, status, message, note] of l.inq || []) {
        await client.query(
          `INSERT INTO inquiries
             (listing_id, buyer_id, quantity_requested, message, status, response_note, responded_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            ins.rows[0].id, buyerIds[buyer], qty, message || null, status, note || null,
            status === 'pending' ? null : new Date(),
          ]
        );
        inquiryCount++;
      }
    }

    await client.query('COMMIT');
    console.log(`Loaded ${users.length} accounts, ${listings.length} listings and ${inquiryCount} inquiries.`);
    console.log(`Every demo account uses the password: ${DEMO_PASSWORD}`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Failed, nothing was saved:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();