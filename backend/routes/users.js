const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// GET my profile  →  GET /api/users/me   (protected)
router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.userId).select('-password');
  res.json(user);
});

// UPDATE my profile (bio + skills)  →  PUT /api/users/me   (protected)
// UPDATE my profile (bio + skills)  →  PUT /api/users/me   (protected)
router.put('/me', auth, async (req, res) => {
  const { bio, headline, skillsOffered, skillsWanted } = req.body;
  const user = await User.findByIdAndUpdate(
    req.userId,
    { bio, headline, skillsOffered, skillsWanted },
    { new: true }
  ).select('-password');
  res.json(user);
});
// BROWSE all users (for finding swap partners)  →  GET /api/users   (protected)
router.get('/', auth, async (req, res) => {
  const users = await User.find({ _id: { $ne: req.userId } }).select('-password');
  res.json(users);
});
// SMART MATCHES  →  GET /api/users/matches   (protected)
router.get('/matches', auth, async (req, res) => {
  try {
    const me = await User.findById(req.userId);

    // find users who OFFER at least one skill I WANT
    const candidates = await User.find({
      _id: { $ne: req.userId },
      skillsOffered: { $in: me.skillsWanted }
    }).select('-password');

    // score each candidate
    const matches = candidates.map((u) => {
      const theyTeachMe = u.skillsOffered.filter(s => me.skillsWanted.includes(s));
      const iTeachThem  = me.skillsOffered.filter(s => u.skillsWanted.includes(s));
      return {
        user: u,
        theyTeachMe,          // skills they offer that I want
        iTeachThem,           // skills I offer that they want
        mutual: iTeachThem.length > 0,   // perfect two-way match
        score: theyTeachMe.length + iTeachThem.length * 2
      };
    });

    // best matches first
    matches.sort((a, b) => b.score - a.score);
    res.json(matches);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// SEARCH users by skill  →  GET /api/users/search?skill=guitar   (protected)
router.get('/search', auth, async (req, res) => {
  const { skill } = req.query;
  const users = await User.find({
    _id: { $ne: req.userId },
    skillsOffered: { $regex: skill, $options: 'i' }   // case-insensitive match
  }).select('-password');
  res.json(users);
});

module.exports = router;