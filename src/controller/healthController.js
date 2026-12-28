const mongoose = require('mongoose');

function getHealth(req, res) {
  res.json({
    status: mongoose.connection.readyState === 1 ? 'ok' : 'starting',
  });
}

module.exports = { getHealth };
