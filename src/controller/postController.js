const Post = require('../models/Post');
const Report = require('../models/Report');
const Comment = require('../models/Comment');
const { ensureAnonymousNumbers, nextAnonymousNumber } = require('../utils/anonymousNumber');
const {
  containsContactDetails,
  escapeRegex,
  isValidPostId,
} = require('../utils/validation');

const validAvatarIds = new Set([
  '', '1', '2', '3', '4', '5', '6', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18',
]);

async function listPosts(req, res, next) {
  try {
    const search = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 100);
    const filter = search
      ? { text: { $regex: escapeRegex(search), $options: 'i' } }
      : {};

    const posts = await Post.find(filter)
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(limit)
      .lean();
    await ensureAnonymousNumbers(Post, posts);
    const commentCounts = posts.length
      ? await Comment.aggregate([
          { $match: { postId: { $in: posts.map((post) => post._id) } } },
          { $group: { _id: '$postId', count: { $sum: 1 } } },
        ])
      : [];
    const commentCountByPostId = new Map(
      commentCounts.map(({ _id, count }) => [_id.toString(), count])
    );

    return res.json({
      posts: posts.map(({ _id, text, struckRanges, name, avatarId, anonymousNumber, createdAt, likes, dislikes, avatarStyle, isPinned, isVerified, commentsClosed }) => ({
        id: _id.toString(),
        text,
        struckRanges: struckRanges || [],
        name,
        avatarId: avatarId || '',
        anonymousNumber,
        createdAt,
        likes: likes ?? 0,
        dislikes: dislikes ?? 0,
        commentCount: commentCountByPostId.get(_id.toString()) || 0,
        avatarStyle: avatarStyle || 'default',
        isPinned: isPinned || false,
        isVerified: isVerified || false,
        commentsClosed: commentsClosed || false,
      })),
    });
  } catch (error) {
    return next(error);
  }
}

async function createPost(req, res, next) {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const avatarId = typeof body.avatarId === 'string' ? body.avatarId : '';

    if (text.length < 3 || text.length > 1000) {
      return res.status(400).json({ error: 'text_must_be_3_to_1000_characters' });
    }
    if (!validAvatarIds.has(avatarId)) {
      return res.status(400).json({ error: 'invalid_avatar_id' });
    }
    if (name.length > 30) {
      return res.status(400).json({ error: 'name_must_be_30_characters_or_less' });
    }
    if (containsContactDetails(`${text} ${name}`)) {
      return res.status(400).json({ error: 'contact_details_not_allowed' });
    }

    const post = await Post.create({
      text,
      name,
      avatarId,
      ...(name
        ? {}
        : {
            anonymousNumber: await nextAnonymousNumber(),
            anonymousNumberRandomized: true,
          }),
    });
    return res.status(201).json({
      post: {
        id: post.id,
        text: post.text,
        struckRanges: post.struckRanges || [],
        name: post.name,
        avatarId: post.avatarId || '',
        anonymousNumber: post.anonymousNumber,
        createdAt: post.createdAt,
        likes: post.likes,
        dislikes: post.dislikes,
        avatarStyle: post.avatarStyle,
        isPinned: post.isPinned || false,
        isVerified: post.isVerified || false,
        commentsClosed: post.commentsClosed || false,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function getPost(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidPostId(id)) {
      return res.status(400).json({ error: 'invalid_post_id' });
    }

    const post = await Post.findById(id).lean();
    if (!post) {
      return res.status(404).json({ error: 'post_not_found' });
    }
    await ensureAnonymousNumbers(Post, [post]);

    const commentCount = await Comment.countDocuments({ postId: post._id });
    return res.json({
      post: {
        id: post._id.toString(),
        text: post.text,
        struckRanges: post.struckRanges || [],
        name: post.name,
        avatarId: post.avatarId || '',
        anonymousNumber: post.anonymousNumber,
        createdAt: post.createdAt,
        likes: post.likes ?? 0,
        dislikes: post.dislikes ?? 0,
        commentCount,
        avatarStyle: post.avatarStyle || 'default',
        isPinned: post.isPinned || false,
        isVerified: post.isVerified || false,
        commentsClosed: post.commentsClosed || false,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function reportPost(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidPostId(id)) {
      return res.status(400).json({ error: 'invalid_post_id' });
    }

    const postExists = await Post.exists({ _id: id });
    if (!postExists) {
      return res.status(404).json({ error: 'post_not_found' });
    }

    await Report.findOneAndUpdate(
      { postId: id },
      { $inc: { count: 1 }, $set: { lastReportedAt: new Date() } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(202).json({ status: 'reported' });
  } catch (error) {
    return next(error);
  }
}

async function reactToPost(req, res, next) {
  try {
    const { id } = req.params;
    const { type } = req.body || {};

    if (!isValidPostId(id)) {
      return res.status(400).json({ error: 'invalid_post_id' });
    }
    if (type !== 'like' && type !== 'dislike') {
      return res.status(400).json({ error: 'invalid_reaction_type' });
    }

    const field = type === 'like' ? 'likes' : 'dislikes';
    const post = await Post.findByIdAndUpdate(
      id,
      { $inc: { [field]: 1 } },
      { new: true }
    )
      .select('likes dislikes')
      .lean();

    if (!post) {
      return res.status(404).json({ error: 'post_not_found' });
    }

    return res.json({
      status: 'reacted',
      likes: post.likes,
      dislikes: post.dislikes,
    });
  } catch (error) {
    return next(error);
  }
}

async function listComments(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidPostId(id)) {
      return res.status(400).json({ error: 'invalid_post_id' });
    }

    const postExists = await Post.exists({ _id: id });
    if (!postExists) {
      return res.status(404).json({ error: 'post_not_found' });
    }

    const requestedLimit = Number.parseInt(req.query.limit, 10);
    const requestedOffset = Number.parseInt(req.query.offset, 10);
    const limit = Math.min(Math.max(requestedLimit || 20, 1), 100);
    const offset = Number.isSafeInteger(requestedOffset)
      ? Math.max(requestedOffset, 0)
      : 0;
    const [comments, total] = await Promise.all([
      Comment.find({ postId: id })
        .sort({ createdAt: -1, _id: -1 })
        .skip(offset)
        .limit(limit)
        .lean(),
      Comment.countDocuments({ postId: id }),
    ]);
    await ensureAnonymousNumbers(Comment, comments);

    return res.json({
      comments: comments.map(({ _id, text, name, avatarId, anonymousNumber, createdAt }) => ({
        id: _id.toString(),
        text,
        name,
        avatarId: avatarId || '',
        anonymousNumber,
        createdAt,
      })),
      total,
      hasMore: offset + comments.length < total,
    });
  } catch (error) {
    return next(error);
  }
}

async function createComment(req, res, next) {
  try {
    const { id } = req.params;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const avatarId = typeof body.avatarId === 'string' ? body.avatarId : '';

    if (!isValidPostId(id)) {
      return res.status(400).json({ error: 'invalid_post_id' });
    }
    if (text.length < 3 || text.length > 500) {
      return res.status(400).json({ error: 'comment_text_must_be_3_to_500_characters' });
    }
    if (!validAvatarIds.has(avatarId)) {
      return res.status(400).json({ error: 'invalid_avatar_id' });
    }
    if (name.length > 30) {
      return res.status(400).json({ error: 'name_must_be_30_characters_or_less' });
    }
    if (containsContactDetails(`${text} ${name}`)) {
      return res.status(400).json({ error: 'contact_details_not_allowed' });
    }

    const post = await Post.findById(id).select('commentsClosed').lean();
    if (!post) {
      return res.status(404).json({ error: 'post_not_found' });
    }
    if (post.commentsClosed) {
      return res.status(403).json({ error: 'comments_closed' });
    }

    const comment = await Comment.create({
      postId: id,
      text,
      name,
      avatarId,
      ...(name
        ? {}
        : {
            anonymousNumber: await nextAnonymousNumber(),
            anonymousNumberRandomized: true,
          }),
    });
    return res.status(201).json({
      comment: {
        id: comment.id,
        text: comment.text,
        name: comment.name,
        avatarId: comment.avatarId || '',
        anonymousNumber: comment.anonymousNumber,
        createdAt: comment.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { createComment, createPost, getPost, listComments, listPosts, reactToPost, reportPost };
