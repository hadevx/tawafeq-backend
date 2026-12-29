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
    anonymousNumber: {
      type: Number,
      min: 1,
    },
    anonymousNumberRandomized: {
      type: Boolean,
      default: false,
    },
    avatarId: {
      type: String,
      enum: ['', '1', '2', '3', '4', '5', '6', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18'],
      default: '',
    },
  },
  { timestamps: true }
);

commentSchema.index({ postId: 1, createdAt: 1, _id: 1 });

module.exports = mongoose.model('Comment', commentSchema);
