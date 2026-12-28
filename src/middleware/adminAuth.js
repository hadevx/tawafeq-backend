const crypto = require('node:crypto');

function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_API_KEY;
  const provided = req.get('x-admin-key') || '';

  if (!expected) {
    return res.status(503).json({ error: 'admin_not_configured' });
  }

  const expectedBuffer = Buffer.from(expected);
  const providedBuffer = Buffer.from(provided);
  const matches =
    expectedBuffer.length === providedBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, providedBuffer);

  if (!matches) {
    return res.status(401).json({ error: 'unauthorized' });
  }

  return next();
}

module.exports = requireAdmin;
