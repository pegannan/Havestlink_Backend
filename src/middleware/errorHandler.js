// Postgres error codes we can explain in plain words instead of a vague 500.
// [HTTP status, message shown to the person]
const DATABASE_ERRORS = {
  '22001': [400, 'Some text is too long'],
  '22003': [400, 'One of the numbers is too large'],
  '22007': [400, 'That date is not valid'],
  '22008': [400, 'That date is not valid'],
  '22P02': [400, 'One of the values is not valid'],
  '23502': [400, 'A required value is missing'],
  '23503': [409, 'That refers to something that no longer exists'],
  '23505': [409, 'That already exists'],
  '23514': [400, 'One of the values is not allowed'],
};

// Last stop for every error. Sends clean JSON and hides internal details.
module.exports = (err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'That request is too large' });
  }

  // A database problem we recognise (our own errors carry a status, so they skip this)
  if (!err.status && DATABASE_ERRORS[err.code]) {
    const [status, message] = DATABASE_ERRORS[err.code];
    return res.status(status).json({ error: message });
  }

  const status = err.status || 500;
  if (status >= 500) console.error(err); // log the real problem for us

  res.status(status).json({
    error: status >= 500 ? 'Something went wrong on the server' : err.message,
  });
};