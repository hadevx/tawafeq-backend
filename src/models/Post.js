const mongoose = require('mongoose');

const struckRangeSchema = new mongoose.Schema(
  {
    start: { type: Number, required: true, min: 0 },
    end: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const postSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 1000,
      trim: true,
    },
    struckRanges: {
      type: [struckRangeSchema],
      default: [],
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
    avatarStyle: {
      type: String,
      enum: ['default', 'pa'],
      default: 'default',
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    commentsClosed: {
      type: Boolean,
      default: false,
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
