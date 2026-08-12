const express = require('express');
const Message = require('../models/Message');
const auth = require('../middleware/auth');

const router = express.Router();

// SEND a message  →  POST /api/messages   body: { toUser, text }
router.post('/', auth, async (req, res) => {
  try {
    const { toUser, text } = req.body;
    const msg = await Message.create({ fromUser: req.userId, toUser, text });
    res.status(201).json(msg);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET conversation with one user  →  GET /api/messages/:userId
router.get('/:userId', auth, async (req, res) => {
  const other = req.params.userId;
  const msgs = await Message.find({
    $or: [
      { fromUser: req.userId, toUser: other },
      { fromUser: other, toUser: req.userId }
    ]
  }).sort({ createdAt: 1 });
  res.json(msgs);
});

module.exports = router;