const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const SessionSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  startAt: { type: Date, default: Date.now },
  endAt: Date,
  totalActiveMs: { type: Number, default: 0 },
  totalIdleMs: { type: Number, default: 0 },
  events: [{ type: { type: String }, ts: Date, meta: Schema.Types.Mixed }]
}, { timestamps: true });

module.exports = mongoose.model('Session', SessionSchema);
