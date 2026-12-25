const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  getSocialPosts,
  createSocialPost,
  retrySocialPost,
  processScheduledHandler,
  deleteSocialPost,
} = require('../controllers/socialPostsController');

// Allow either CRON_SECRET header or valid Admin JWT for scheduled processor
const cronOrAdminGuard = (req, res, next) => {
  const cronSecret = process.env.CRON_SECRET;
  const provided = req.headers['x-cron-secret'];
  if (cronSecret && provided && provided === cronSecret) {
    return next();
  }
  return authMiddleware(req, res, next);
};

router.get('/', authMiddleware, getSocialPosts);
router.post('/', authMiddleware, createSocialPost);
router.post('/process-scheduled', cronOrAdminGuard, processScheduledHandler);
router.post('/:id/retry', authMiddleware, retrySocialPost);
router.delete('/:id', authMiddleware, deleteSocialPost);

module.exports = router;
