const mongoose = require('mongoose');

const anonymousNumberSchema = new mongoose.Schema(
  {
    _id: {
      type: Number,
      required: true,
    },
  },
  { versionKey: false }
);

module.exports = mongoose.model('AnonymousNumber', anonymousNumberSchema);
