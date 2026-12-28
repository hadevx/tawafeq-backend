function notFound(req, res) {
  res.status(404).json({ error: 'not_found' });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'invalid_json' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'request_too_large' });
  }

  console.error(error);
  return res.status(500).json({ error: 'internal_server_error' });
}

module.exports = { errorHandler, notFound };
