const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
    },
    text: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 500,
      trim: true,
    },
    name: {
      type: String,
      maxlength: 30,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

commentSchema.index({ postId: 1, createdAt: 1, _id: 1 });

module.exports = mongoose.model('Comment', commentSchema);
