const express = require('express');
const { body, param } = require('express-validator');
const SwapRequest = require('../models/SwapRequest');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// SEND a swap request  →  POST /api/swaps
router.post('/', auth, [
  body('toUser').isMongoId().withMessage('Invalid user'),
  body('toUser').custom((v, { req }) => v !== req.userId).withMessage("You can't swap with yourself"),
  body('skillOffered').trim().isLength({ min: 1, max: 40 }).withMessage('Choose a skill you will teach'),
  body('skillWanted').trim().isLength({ min: 1, max: 40 }).withMessage('Choose a skill you want to learn')
], validate, async (req, res) => {
  const { toUser, skillOffered, skillWanted } = req.body;

  // don't stack duplicate pending requests for the same exchange
  const dup = await SwapRequest.findOne({ fromUser: req.userId, toUser, skillOffered, skillWanted, status: 'pending' });
  if (dup) return res.status(409).json({ message: 'You already sent this request' });

  const swap = await SwapRequest.create({ fromUser: req.userId, toUser, skillOffered, skillWanted });
  res.status(201).json(swap);
});

// VIEW my requests (sent + received)  →  GET /api/swaps
router.get('/', auth, async (req, res) => {
  const sent = await SwapRequest.find({ fromUser: req.userId })
    .sort({ createdAt: -1 }).populate('toUser', 'name email');
  const received = await SwapRequest.find({ toUser: req.userId })
    .sort({ createdAt: -1 }).populate('fromUser', 'name email');
  res.json({ sent, received });
});

// ACCEPT or REJECT a request  →  PUT /api/swaps/:id
router.put('/:id', auth, [
  param('id').isMongoId().withMessage('Invalid request'),
  body('status').isIn(['accepted', 'rejected']).withMessage('Status must be accepted or rejected')
], validate, async (req, res) => {
  const { status } = req.body;   // 'accepted' or 'rejected'

  const swap = await SwapRequest.findById(req.params.id);
  if (!swap) return res.status(404).json({ message: 'Request not found' });

  // only the receiver can accept/reject
  if (swap.toUser.toString() !== req.userId) {
    return res.status(403).json({ message: 'Not authorized to update this request' });
  }

  swap.status = status;
  await swap.save();
  res.json(swap);
});

module.exports = router;
