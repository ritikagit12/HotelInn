const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  email: { type: String, required: true },
  mobile: { type: String, required: true },
  title: { type: String, enum: ['Mr', 'Ms'], required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  checkInDate: { type: Date, required: true },
  checkOutDate: { type: Date, required: true },
  roomCategory: { type: String, required: true },
  roomCount: { type: Number, required: true },
  guestCount: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  bookingDate: { type: Date, default: Date.now },
  // ✅ New fields
  upiRefId: { type: String, default: null },
  paymentStatus: { type: String, enum: ['Pending', 'Confirmed'], default: 'Pending' }
  
});

module.exports = mongoose.model('Booking', bookingSchema);
