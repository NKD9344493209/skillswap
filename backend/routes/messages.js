const express = require('express');
const { body, param } = require('express-validator');
const Message = require('../models/Message');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { emitToUser } = require('../socket');

const router = express.Router();

// SEND a message  →  POST /api/messages   body: { toUser, text }
router.post('/', auth, [
  body('toUser').isMongoId().withMessage('Invalid user'),
  body('text').trim().isLength({ min: 1, max: 1000 }).withMessage('Message must be 1–1000 characters')
], validate, async (req, res) => {
  const { toUser, text } = req.body;
  const msg = await Message.create({ fromUser: req.userId, toUser, text });

  // real-time delivery to both participants (all their open tabs)
  emitToUser(toUser, 'message', msg);
  emitToUser(req.userId, 'message', msg);

  res.status(201).json(msg);
});

// GET conversation with one user  →  GET /api/messages/:userId
router.get('/:userId', auth, [
  param('userId').isMongoId().withMessage('Invalid user')
], validate, async (req, res) => {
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
