const express = require('express');
const User = require('../models/User');
const { verifyToken } = require('../middleware/auth');
const router = express.Router();

router.post('/create', verifyToken, async (req, res) => {
  try {
    const { fullName, email, profilePic } = req.body;
    const user = await User.findOneAndUpdate(
      { uid: req.user.uid },
      { uid: req.user.uid, fullName, email, profilePic },
      { upsert: true, new: true }
    );
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/all', verifyToken, async (req, res) => {
  try {
    const users = await User.find({ uid: { $ne: req.user.uid } }).select('-__v');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/profile', verifyToken, async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { uid: req.user.uid },
      req.body,
      { new: true }
    );
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;