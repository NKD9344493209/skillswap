const express = require('express');
const SwapRequest = require('../models/SwapRequest');
const auth = require('../middleware/auth');

const router = express.Router();

// SEND a swap request  →  POST /api/swaps
router.post('/', auth, async (req, res) => {
  try {
    const { toUser, skillOffered, skillWanted } = req.body;
    const swap = await SwapRequest.create({
      fromUser: req.userId,
      toUser,
      skillOffered,
      skillWanted
    });
    res.status(201).json(swap);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// VIEW my requests (sent + received)  →  GET /api/swaps
router.get('/', auth, async (req, res) => {
  const sent = await SwapRequest.find({ fromUser: req.userId })
    .populate('toUser', 'name email');
  const received = await SwapRequest.find({ toUser: req.userId })
    .populate('fromUser', 'name email');
  res.json({ sent, received });
});

// ACCEPT or REJECT a request  →  PUT /api/swaps/:id
router.put('/:id', auth, async (req, res) => {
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