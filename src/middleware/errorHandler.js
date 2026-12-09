// Last stop for every error. Sends clean JSON and hides internal details.
module.exports = (err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }

  const status = err.status || 500;
  if (status >= 500) console.error(err); // log the real problem for us

  res.status(status).json({
    error: status >= 500 ? 'Something went wrong on the server' : err.message,
  });
};