const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const ActivitySchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  ts: { type: Date, default: Date.now },
  type: String, // heartbeat | idle | active | focus | blur | disconnect
  meta: Schema.Types.Mixed
});
module.exports = mongoose.model('Activity', ActivitySchema);
