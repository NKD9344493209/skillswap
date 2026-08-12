const mongoose = require('mongoose');

const swapRequestSchema = new mongoose.Schema({
  fromUser:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  toUser:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skillOffered: { type: String, required: true },   // what the sender will teach
  skillWanted:  { type: String, required: true },   // what the sender wants to learn
  status:       { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('SwapRequest', swapRequestSchema);