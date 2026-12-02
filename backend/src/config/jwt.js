/**
 * Returns the configured JWT secret or throws immediately if missing.
 */
function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || !secret.trim()) {
    throw new Error('FATAL: JWT_SECRET environment variable is not configured.');
  }
  return secret;
}

module.exports = { getJwtSecret };
