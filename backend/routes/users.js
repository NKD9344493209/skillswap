const express = require('express');
const { body, query } = require('express-validator');
const User = require('../models/User');
const Like = require('../models/Like');
const Pass = require('../models/Pass');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// shared: turn a comma-list or array into a clean, de-duplicated array of skill names
function cleanSkills(value) {
  const arr = Array.isArray(value) ? value : String(value || '').split(',');
  const seen = new Set();
  return arr.map(s => String(s).trim()).filter(s => s && s.length <= 40)
    .filter(s => { const k = s.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; })
    .slice(0, 20);
}

// shared: score one candidate against me
function scoreMatch(me, u) {
  const theyTeachMe = u.skillsOffered.filter(s => me.skillsWanted.includes(s));
  const iTeachThem  = me.skillsOffered.filter(s => u.skillsWanted.includes(s));
  return {
    theyTeachMe,                       // skills they offer that I want
    iTeachThem,                        // skills I offer that they want
    mutual: iTeachThem.length > 0,     // perfect two-way match
    score: theyTeachMe.length + iTeachThem.length * 2
  };
}

// GET my profile  →  GET /api/users/me   (protected)
router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.userId).select('-password');
  res.json(user);
});

// UPDATE my profile (headline, bio, skills)  →  PUT /api/users/me   (protected)
router.put('/me', auth, [
  body('headline').optional({ values: 'null' }).isString().trim().isLength({ max: 120 }).withMessage('Headline must be under 120 characters'),
  body('bio').optional({ values: 'null' }).isString().trim().isLength({ max: 500 }).withMessage('Bio must be under 500 characters')
], validate, async (req, res) => {
  const { bio, headline, skillsOffered, skillsWanted } = req.body;
  await User.updateOne(
    { _id: req.userId },
    {
      bio: bio ?? '',
      headline: headline ?? '',
      skillsOffered: cleanSkills(skillsOffered),
      skillsWanted: cleanSkills(skillsWanted)
    }
  );
  const user = await User.findById(req.userId).select('-password');
  res.json(user);
});

// BROWSE all users (for finding swap partners)  →  GET /api/users   (protected)
router.get('/', auth, async (req, res) => {
  const users = await User.find({ _id: { $ne: req.userId } }).select('-password');
  res.json(users);
});

// SMART MATCHES  →  GET /api/users/matches   (protected)
router.get('/matches', auth, async (req, res) => {
  const me = await User.findById(req.userId);

  // find users who OFFER at least one skill I WANT
  const candidates = await User.find({
    _id: { $ne: req.userId },
    skillsOffered: { $in: me.skillsWanted }
  }).select('-password');

  const matches = candidates.map((u) => ({ user: u, ...scoreMatch(me, u) }));
  matches.sort((a, b) => b.score - a.score);   // best matches first
  res.json(matches);
});

// DISCOVER DECK  →  GET /api/users/discover   (protected)
// Smart matches first (falls back to everyone), excluding people I've already
// liked or passed, so the deck never repeats after a refresh.
router.get('/discover', auth, async (req, res) => {
  const me = await User.findById(req.userId);
  const liked  = (await Like.find({ fromUser: req.userId }).select('toUser')).map(l => l.toUser);
  const passed = (await Pass.find({ fromUser: req.userId }).select('toUser')).map(p => p.toUser);
  const exclude = [me._id, ...liked, ...passed];

  const toCard = (u, s) => ({ ...u.toObject(), theyTeachMe: s.theyTeachMe, iTeachThem: s.iTeachThem, mutual: s.mutual, score: s.score });

  let cards = [];
  if (me.skillsWanted.length) {
    const candidates = await User.find({
      _id: { $nin: exclude },
      skillsOffered: { $in: me.skillsWanted }
    }).select('-password');
    cards = candidates.map(u => toCard(u, scoreMatch(me, u))).sort((a, b) => b.score - a.score);
  }
  if (cards.length === 0) {
    const everyone = await User.find({ _id: { $nin: exclude } }).select('-password');
    cards = everyone.map(u => toCard(u, scoreMatch(me, u)));
  }
  res.json(cards);
});

// SEARCH users by skill  →  GET /api/users/search?skill=guitar   (protected)
router.get('/search', auth, [
  query('skill').trim().isLength({ min: 1, max: 40 }).withMessage('Enter a skill to search')
], validate, async (req, res) => {
  const skill = req.query.skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');   // escape regex chars
  const users = await User.find({
    _id: { $ne: req.userId },
    skillsOffered: { $regex: skill, $options: 'i' }   // case-insensitive match
  }).select('-password');
  res.json(users);
});

module.exports = router;
