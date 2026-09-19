const express = require('express');
const { body } = require('express-validator');
const Like = require('../models/Like');
const Pass = require('../models/Pass');
const SwapRequest = require('../models/SwapRequest');
const User = require('../models/User');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

const targetRules = [
  body('toUser').isMongoId().withMessage('Invalid user'),
  body('toUser').custom((v, { req }) => v !== req.userId).withMessage("You can't swipe on yourself")
];

// LIKE someone  →  POST /api/likes   body: { toUser }
router.post('/', auth, targetRules, validate, async (req, res) => {
  try {
    const { toUser } = req.body;

    // save my like (ignore if already liked)
    await Like.findOneAndUpdate(
      { fromUser: req.userId, toUser },
      { fromUser: req.userId, toUser },
      { upsert: true }
    );

    // did they already like me? → IT'S A MATCH
    const theyLikedMe = await Like.findOne({ fromUser: toUser, toUser: req.userId });

    if (theyLikedMe) {
      // create an accepted swap between us (if not already there)
      const existing = await SwapRequest.findOne({
        $or: [
          { fromUser: req.userId, toUser },
          { fromUser: toUser, toUser: req.userId }
        ]
      });

      if (!existing) {
        const me = await User.findById(req.userId);
        const them = await User.findById(toUser);
        await SwapRequest.create({
          fromUser: req.userId,
          toUser,
          skillOffered: me.skillsOffered[0] || 'General',
          skillWanted: them.skillsOffered[0] || 'General',
          status: 'accepted'
        });
      }
      return res.json({ match: true, message: "It's a match!" });
    }

    res.json({ match: false, message: 'Liked' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PASS on someone  →  POST /api/likes/pass   body: { toUser }
// remembered so Discover doesn't show them again
router.post('/pass', auth, targetRules, validate, async (req, res) => {
  const { toUser } = req.body;
  await Pass.findOneAndUpdate(
    { fromUser: req.userId, toUser },
    { fromUser: req.userId, toUser },
    { upsert: true }
  );
  res.json({ passed: true });
});

// MY MATCHES (mutual likes)  →  GET /api/likes/matches
router.get('/matches', auth, async (req, res) => {
  const iLiked = await Like.find({ fromUser: req.userId });
  const likedIds = iLiked.map(l => l.toUser);

  const mutual = await Like.find({
    fromUser: { $in: likedIds },
    toUser: req.userId
  }).populate('fromUser', 'name email bio headline skillsOffered skillsWanted rating ratingCount');

  res.json(mutual.map(m => m.fromUser).filter(Boolean));
});

module.exports = router;
