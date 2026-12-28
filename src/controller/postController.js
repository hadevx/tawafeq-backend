const Post = require('../models/Post');
const Report = require('../models/Report');
const {
  containsContactDetails,
  escapeRegex,
  isValidPostId,
} = require('../utils/validation');

async function listPosts(req, res, next) {
  try {
    const search = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 100);
    const filter = search
      ? { text: { $regex: escapeRegex(search), $options: 'i' } }
      : {};

    const posts = await Post.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return res.json({
      posts: posts.map(({ _id, text, name, createdAt }) => ({
        id: _id.toString(),
        text,
        name,
        createdAt,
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

    if (text.length < 3 || text.length > 1000) {
      return res.status(400).json({ error: 'text_must_be_3_to_1000_characters' });
    }
    if (name.length > 30) {
      return res.status(400).json({ error: 'name_must_be_30_characters_or_less' });
    }
    if (containsContactDetails(`${text} ${name}`)) {
      return res.status(400).json({ error: 'contact_details_not_allowed' });
    }

    const post = await Post.create({ text, name });
    return res.status(201).json({
      post: {
        id: post.id,
        text: post.text,
        name: post.name,
        createdAt: post.createdAt,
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

module.exports = { createPost, listPosts, reportPost };
