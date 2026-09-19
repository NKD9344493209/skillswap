const mongoose = require('mongoose');

// a "pass" (swipe left) — remembered so the same profile isn't shown again
const passSchema = new mongoose.Schema({
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  toUser:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

passSchema.index({ fromUser: 1, toUser: 1 }, { unique: true });

module.exports = mongoose.model('Pass', passSchema);
