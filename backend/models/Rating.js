const mongoose = require('mongoose');

// one rating per (rater → rated) pair; re-rating updates the existing document
const ratingSchema = new mongoose.Schema({
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  toUser:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  stars:    { type: Number, required: true, min: 1, max: 5 },
  comment:  { type: String, default: '', maxlength: 300 }
}, { timestamps: true });

ratingSchema.index({ fromUser: 1, toUser: 1 }, { unique: true });

module.exports = mongoose.model('Rating', ratingSchema);
