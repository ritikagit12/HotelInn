const express = require('express');
const router = express.Router();

// GET /api/logout
router.get('/', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error("Logout error:", err);
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.clearCookie('connect.sid'); // only needed if using cookies
    res.json({ message: 'Logged out successfully' });
  });
});

module.exports = router;
