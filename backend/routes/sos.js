const express = require('express');
const SosAlert = require('../models/SosAlert');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { sendSMS } = require('../config/twilio');

const router = express.Router();

// POST /api/sos - trigger an SOS alert
// Sends SMS to the user's emergency contacts and (if provided) broadcasts to a group via Socket.io
router.post('/', auth, async (req, res) => {
  try {
    const { lat, lng, groupId } = req.body;
    if (lat === undefined || lng === undefined) {
      return res.status(400).json({ message: 'Location (lat, lng) is required' });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const alert = await SosAlert.create({
      user: user._id,
      group: groupId || undefined,
      location: { lat, lng },
    });

    const mapsLink = `https://www.google.com/maps?q=${lat},${lng}`;
    const message = `SOS ALERT: ${user.name} may need help. Live location: ${mapsLink}`;

    const smsSentTo = [];
    for (const contact of user.emergencyContacts) {
      const sent = await sendSMS(contact.phone, message);
      if (sent) smsSentTo.push(contact.phone);
    }
    alert.smsSentTo = smsSentTo;
    await alert.save();

    // Broadcast to group members in real time via Socket.io
    const io = req.app.get('io');
    if (io && groupId) {
      io.to(groupId).emit('sos:alert', {
        alertId: alert._id,
        userId: user._id,
        userName: user.name,
        location: { lat, lng },
        createdAt: alert.createdAt,
      });
    }

    res.status(201).json({ alert, smsSentTo });
  } catch (err) {
    res.status(500).json({ message: 'Could not send SOS alert', error: err.message });
  }
});

// PUT /api/sos/:id/resolve - mark an alert as resolved
router.put('/:id/resolve', auth, async (req, res) => {
  const alert = await SosAlert.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    { status: 'resolved' },
    { new: true }
  );
  if (!alert) return res.status(404).json({ message: 'Alert not found' });

  const io = req.app.get('io');
  if (io && alert.group) {
    io.to(alert.group.toString()).emit('sos:resolved', { alertId: alert._id });
  }

  res.json({ alert });
});

// GET /api/sos/history - alerts triggered by the current user
router.get('/history', auth, async (req, res) => {
  const alerts = await SosAlert.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json({ alerts });
});

module.exports = router;
