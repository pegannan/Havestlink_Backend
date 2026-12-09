// Create an error that carries an HTTP status code.
// Usage: throw httpError(404, 'Listing not found');
module.exports = function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
};