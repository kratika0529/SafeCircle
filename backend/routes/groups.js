const express = require('express');
const { nanoid } = require('nanoid');
const Group = require('../models/Group');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// POST /api/groups - create a new group, returns join code
router.post('/', auth, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Group name is required' });

    const joinCode = nanoid(7).toUpperCase();
    const group = await Group.create({
      name,
      joinCode,
      owner: req.userId,
      members: [req.userId],
    });

    await User.findByIdAndUpdate(req.userId, { $push: { groups: group._id } });

    res.status(201).json({ group });
  } catch (err) {
    res.status(500).json({ message: 'Could not create group', error: err.message });
  }
});

// POST /api/groups/join - join a group using its code
router.post('/join', auth, async (req, res) => {
  try {
    const { joinCode } = req.body;
    const group = await Group.findOne({ joinCode: (joinCode || '').toUpperCase() });
    if (!group) return res.status(404).json({ message: 'No group found with that code' });

    if (!group.members.includes(req.userId)) {
      group.members.push(req.userId);
      await group.save();
      await User.findByIdAndUpdate(req.userId, { $addToSet: { groups: group._id } });
    }

    res.json({ group });
  } catch (err) {
    res.status(500).json({ message: 'Could not join group', error: err.message });
  }
});

// GET /api/groups/mine - list groups the current user belongs to
router.get('/mine', auth, async (req, res) => {
  const groups = await Group.find({ members: req.userId }).populate('members', 'name email lastLocation');
  res.json({ groups });
});

// GET /api/groups/:id - group detail with member locations
router.get('/:id', auth, async (req, res) => {
  const group = await Group.findById(req.params.id).populate('members', 'name email lastLocation');
  if (!group) return res.status(404).json({ message: 'Group not found' });
  if (!group.members.some((m) => m._id.toString() === req.userId)) {
    return res.status(403).json({ message: 'You are not a member of this group' });
  }
  res.json({ group });
});

module.exports = router;
