const Post = require('../models/Post');
const Report = require('../models/Report');
const Comment = require('../models/Comment');
const { isValidCommentId, isValidPostId } = require('../utils/validation');

async function listReports(req, res, next) {
  try {
    const reports = await Report.find()
      .sort({ lastReportedAt: -1 })
      .populate('postId', 'text name createdAt')
      .lean();

    return res.json({
      reports: reports
        .filter((report) => report.postId)
        .map((report) => ({
          post: {
            id: report.postId._id.toString(),
            text: report.postId.text,
            name: report.postId.name,
            createdAt: report.postId.createdAt,
          },
          count: report.count,
          lastReportedAt: report.lastReportedAt,
        })),
    });
  } catch (error) {
    return next(error);
  }
}

async function deletePost(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidPostId(id)) {
      return res.status(400).json({ error: 'invalid_post_id' });
    }

    const post = await Post.findByIdAndDelete(id);
    if (!post) {
      return res.status(404).json({ error: 'post_not_found' });
    }

    await Report.deleteOne({ postId: post._id });
    await Comment.deleteMany({ postId: post._id });
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
}

async function deleteComment(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidCommentId(id)) {
      return res.status(400).json({ error: 'invalid_comment_id' });
    }

    const comment = await Comment.findByIdAndDelete(id);
    if (!comment) {
      return res.status(404).json({ error: 'comment_not_found' });
    }

    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
}

async function updatePostAvatar(req, res, next) {
  try {
    const { id } = req.params;
    const { style } = req.body || {};
    if (!isValidPostId(id)) {
      return res.status(400).json({ error: 'invalid_post_id' });
    }
    if (style !== 'default' && style !== 'pa') {
      return res.status(400).json({ error: 'invalid_avatar_style' });
    }

    const post = await Post.findByIdAndUpdate(
      id,
      { $set: { avatarStyle: style, avatarId: '' } },
      { new: true, runValidators: true }
    )
      .select('avatarStyle avatarId')
      .lean();

    if (!post) {
      return res.status(404).json({ error: 'post_not_found' });
    }

    return res.json({ style: post.avatarStyle, avatarId: post.avatarId || '' });
  } catch (error) {
    return next(error);
  }
}

async function updatePostPin(req, res, next) {
  try {
    const { id } = req.params;
    const { isPinned } = req.body || {};
    if (!isValidPostId(id)) {
      return res.status(400).json({ error: 'invalid_post_id' });
    }
    if (typeof isPinned !== 'boolean') {
      return res.status(400).json({ error: 'invalid_pin_state' });
    }

    const post = await Post.findByIdAndUpdate(
      id,
      { $set: { isPinned } },
      { new: true, runValidators: true }
    )
      .select('isPinned')
      .lean();

    if (!post) {
      return res.status(404).json({ error: 'post_not_found' });
    }

    return res.json({ isPinned: post.isPinned });
  } catch (error) {
    return next(error);
  }
}

async function updatePostVerification(req, res, next) {
  try {
    const { id } = req.params;
    const { isVerified } = req.body || {};
    if (!isValidPostId(id)) {
      return res.status(400).json({ error: 'invalid_post_id' });
    }
    if (typeof isVerified !== 'boolean') {
      return res.status(400).json({ error: 'invalid_verification_state' });
    }

    const post = await Post.findByIdAndUpdate(
      id,
      { $set: { isVerified } },
      { new: true, runValidators: true }
    )
      .select('isVerified')
      .lean();

    if (!post) {
      return res.status(404).json({ error: 'post_not_found' });
    }

    return res.json({ isVerified: post.isVerified });
  } catch (error) {
    return next(error);
  }
}

async function updatePostComments(req, res, next) {
  try {
    const { id } = req.params;
    const { commentsClosed } = req.body || {};
    if (!isValidPostId(id)) {
      return res.status(400).json({ error: 'invalid_post_id' });
    }
    if (typeof commentsClosed !== 'boolean') {
      return res.status(400).json({ error: 'invalid_comments_state' });
    }

    const post = await Post.findByIdAndUpdate(
      id,
      { $set: { commentsClosed } },
      { new: true, runValidators: true }
    )
      .select('commentsClosed')
      .lean();

    if (!post) {
      return res.status(404).json({ error: 'post_not_found' });
    }

    return res.json({ commentsClosed: post.commentsClosed });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  deleteComment,
  deletePost,
  listReports,
  updatePostAvatar,
  updatePostComments,
  updatePostPin,
  updatePostVerification,
};
