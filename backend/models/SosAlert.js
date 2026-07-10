const mongoose = require('mongoose');

const sosAlertSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group' },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  status: { type: String, enum: ['active', 'resolved'], default: 'active' },
  smsSentTo: [{ type: String }],
}, { timestamps: true });

module.exports = mongoose.model('SosAlert', sosAlertSchema);
