const express = require('express');
const { body, param } = require('express-validator');
const Rating = require('../models/Rating');
const User = require('../models/User');
const Like = require('../models/Like');
const SwapRequest = require('../models/SwapRequest');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// you can only rate someone you've actually swapped with:
// a mutual like, or an accepted swap request in either direction
async function hasWorkedTogether(a, b) {
  const [ab, ba] = await Promise.all([
    Like.findOne({ fromUser: a, toUser: b }),
    Like.findOne({ fromUser: b, toUser: a })
  ]);
  if (ab && ba) return true;
  const swap = await SwapRequest.findOne({
    status: 'accepted',
    $or: [{ fromUser: a, toUser: b }, { fromUser: b, toUser: a }]
  });
  return Boolean(swap);
}

// recompute a user's average from all ratings they've received
async function recompute(userId) {
  const all = await Rating.find({ toUser: userId }).select('stars');
  const count = all.length;
  const avg = count ? Math.round((all.reduce((s, r) => s + r.stars, 0) / count) * 10) / 10 : 0;
  await User.updateOne({ _id: userId }, { rating: avg, ratingCount: count });
  return { rating: avg, ratingCount: count };
}

// RATE a partner  →  POST /api/ratings   body: { toUser, stars, comment? }
router.post('/', auth, [
  body('toUser').isMongoId().withMessage('Invalid user'),
  body('toUser').custom((v, { req }) => v !== req.userId).withMessage("You can't rate yourself"),
  body('stars').isInt({ min: 1, max: 5 }).withMessage('Stars must be 1–5'),
  body('comment').optional().isString().trim().isLength({ max: 300 }).withMessage('Comment must be under 300 characters')
], validate, async (req, res) => {
  const { toUser, stars, comment = '' } = req.body;

  if (!(await hasWorkedTogether(req.userId, toUser))) {
    return res.status(403).json({ message: 'You can only rate people you have swapped with' });
  }

  await Rating.findOneAndUpdate(
    { fromUser: req.userId, toUser },
    { fromUser: req.userId, toUser, stars: Number(stars), comment },
    { upsert: true }
  );
  const summary = await recompute(toUser);
  res.json({ message: 'Thanks for rating!', ...summary });
});

// RATINGS for a user  →  GET /api/ratings/:userId
router.get('/:userId', auth, [
  param('userId').isMongoId().withMessage('Invalid user')
], validate, async (req, res) => {
  const reviews = await Rating.find({ toUser: req.params.userId })
    .sort({ createdAt: -1 }).populate('fromUser', 'name');
  const user = await User.findById(req.params.userId).select('rating ratingCount');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ rating: user.rating, ratingCount: user.ratingCount, reviews });
});

module.exports = router;
