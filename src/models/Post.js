const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 1000,
      trim: true,
    },
    name: {
      type: String,
      maxlength: 30,
      trim: true,
      default: '',
    },
    avatarStyle: {
      type: String,
      enum: ['default', 'pa'],
      default: 'default',
    },
    likes: {
      type: Number,
      min: 0,
      default: 0,
    },
    dislikes: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Post', postSchema);
