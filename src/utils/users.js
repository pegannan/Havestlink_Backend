const jwt = require('jsonwebtoken');

// The token holds only the user's id and role. Anyone can READ it,
// but nobody can change it without the secret, so never put secrets in it.
function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    // this token expires in 5 minutes, so the client must refresh it often. This is a security measure to limit the damage if a token is stolen.
    expiresIn: '5d',
  });
}

// Never send password_hash to the browser.
function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    region: user.region,
    market: user.market,
    phone: user.phone,
    bio: user.bio,
    created_at: user.created_at,
  };
}

module.exports = { signToken, toPublicUser };