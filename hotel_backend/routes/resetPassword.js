const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const User = require('../models/User');

// Step 2: Perform Password Reset
router.post('/', async (req, res) => {
  const { id, token, password } = req.body;
  if (!id || !token || !password) return res.status(400).json({ error: 'Invalid input' });

  const user = await User.findById(id);
  if (!user || user.resetToken !== token || user.resetTokenExpiry < Date.now()) {
    return res.status(400).json({ error: 'Invalid or expired token' });
  }

  user.password = await bcrypt.hash(password, 10);
  user.resetToken = undefined;
  user.resetTokenExpiry = undefined;
  await user.save();

  res.json({ message: 'Password reset successful' });
});

module.exports = router;
