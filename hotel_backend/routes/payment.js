const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');

// ✅ Manual UPI Ref ID Confirmation
router.post('/confirm', async (req, res) => {
  const { bookingId, refId } = req.body;
  const booking = await Booking.findById(bookingId);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });

  booking.upiRefId = refId;
  booking.paymentStatus = 'Confirmed';
  await booking.save();

  res.json({ message: '✅ Payment confirmed successfully.' });
});

module.exports = router;
