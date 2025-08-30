const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const UserSchema = new Schema({
  name: String,
  email: { type: String, unique: true, index: true },
  passwordHash: String,
  role: { type: String, enum: ['employee','hr'], default: 'employee' },
  oauthProvider: String,
  isOnline: { type: Boolean, default: false },
  lastSeen: Date,
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
