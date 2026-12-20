// load environment variables, check for required ones, and start the Express app.

require('dotenv').config(); // must run before anything else reads process.env

if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) {
  console.error('Missing JWT_SECRET or DATABASE_URL. Check your .env file.');
  process.exit(1);
}

const app = require('./app');

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));