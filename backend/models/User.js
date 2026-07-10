const mongoose = require('mongoose');

const emergencyContactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  relation: { type: String, default: '' },
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true },
  passwordHash: { type: String, required: true },
  emergencyContacts: { type: [emergencyContactSchema], default: [] },
  groups: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Group' }],
  lastLocation: {
    lat: Number,
    lng: Number,
    updatedAt: Date,
  },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
