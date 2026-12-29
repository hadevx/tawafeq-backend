const express = require('express');
const rateLimit = require('express-rate-limit');
const adminController = require('../controller/adminController');
const healthController = require('../controller/healthController');
const postController = require('../controller/postController');
const settingsController = require('../controller/settingsController');
const requireAdmin = require('../middleware/adminAuth');

const router = express.Router();

const postCreationLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

const reportLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

const commentLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

router.get('/health', healthController.getHealth);
router.get('/settings/avatar', settingsController.getAvatarStyle);
router.get('/posts', postController.listPosts);
router.post('/posts', postCreationLimiter, postController.createPost);
router.post('/posts/:id/reports', reportLimiter, postController.reportPost);
router.post('/posts/:id/reactions', postController.reactToPost);
router.get('/posts/:id/comments', postController.listComments);
router.post('/posts/:id/comments', commentLimiter, postController.createComment);
router.get('/admin/reports', requireAdmin, adminController.listReports);
router.delete('/admin/posts/:id', requireAdmin, adminController.deletePost);
router.delete('/admin/comments/:id', requireAdmin, adminController.deleteComment);
router.put('/admin/settings/avatar', requireAdmin, settingsController.updateAvatarStyle);

module.exports = router;
