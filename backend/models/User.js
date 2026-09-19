const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name:          { type: String, required: true },
  email:         { type: String, required: true, unique: true },
  password:      { type: String, required: true },
  bio:           { type: String, default: '' },
  headline:      { type: String, default: '' },
  skillsOffered: [{ type: String }],   // skills I can teach
  skillsWanted:  [{ type: String }],   // skills I want to learn
  rating:        { type: Number, default: 0 },   // average of received ratings (0 = none yet)
  ratingCount:   { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
