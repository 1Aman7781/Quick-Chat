const express = require('express');
const Message = require('../models/Message');
const { verifyToken } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const router = express.Router();

const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

router.post('/send', verifyToken, upload.single('file'), async (req, res) => {
  try {
    const { receiverId, text } = req.body;
    const messageData = {
      senderId: req.user.uid,
      receiverId,
      text
    };
    
    if (req.file) {
      messageData.fileUrl = `/uploads/${req.file.filename}`;
      messageData.fileType = req.file.mimetype;
    }
    
    const message = new Message(messageData);
    await message.save();
    res.json(message);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:userId', verifyToken, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { senderId: req.user.uid, receiverId: req.params.userId },
        { senderId: req.params.userId, receiverId: req.user.uid }
      ]
    }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/read/:messageId', verifyToken, async (req, res) => {
  try {
    await Message.findByIdAndUpdate(req.params.messageId, { readStatus: true });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;