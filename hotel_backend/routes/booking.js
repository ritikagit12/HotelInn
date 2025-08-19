const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');

const Booking = require('../models/Booking');
const RoomInventory = require('../models/RoomInventory');

router.post('/book', async (req, res) => {
  try {
    const data = req.body;

    const roomData = await RoomInventory.findOne({ type: data.roomCategory });
    if (!roomData) return res.status(404).json({ error: 'Room category not found' });

    const maxGuestsAllowed = roomData.guestsPerRoom * data.roomCount;
    if (data.guestCount > maxGuestsAllowed) {
      return res.status(400).json({
        error: `Only ${roomData.guestsPerRoom} guests allowed per room. Total allowed for ${data.roomCount} rooms is ${maxGuestsAllowed}.`
      });
    }

    const totalRoomPrice = roomData.pricePerRoom * data.roomCount;
    const tax = Math.round(totalRoomPrice * 0.12);
    const grandTotal = totalRoomPrice + tax;

    const newBooking = new Booking({
      ...data,
      totalAmount: grandTotal
    });

    await newBooking.save();
    // ✅ Subtract the booked rooms from inventory
    roomData.totalRooms -= data.roomCount;
    await roomData.save();

    res.json({ message: 'Booking successful', bookingId: newBooking._id });

  } catch (err) {
    console.error("Booking Error:", err);
    res.status(500).json({ error: 'Server error' });


  }
});

// booking.js (or a new file like availability.js)
router.post('/check', async (req, res) => {
  try {
    const { roomCategory, checkInDate, checkOutDate } = req.body;

    const inventory = await RoomInventory.findOne({ type: roomCategory });
    if (!inventory) return res.status(404).json({ available: false, message: 'Room type not found' });

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    const overlappingBookings = await Booking.find({
      roomCategory,
      $or: [
        {
          checkInDate: { $lt: checkOut },
          checkOutDate: { $gt: checkIn }
        }
      ]
    });

    const totalBooked = overlappingBookings.reduce((sum, booking) => sum + booking.roomCount, 0);
    const availableRooms = inventory.totalRooms - totalBooked;

    res.json({
      available: availableRooms > 0,
      availableRooms
    });

  } catch (err) {
    console.error("Availability check error:", err);
    res.status(500).json({ available: false, message: 'Server error' });
  }
});

router.get('/category/:roomCategory', async (req, res) => {
  try {
    const roomCategory = req.params.roomCategory.toLowerCase();

    const bookings = await Booking.find({
      roomCategory: { $regex: new RegExp(`^${roomCategory}$`, 'i') } // case-insensitive exact match
    });

    res.json(bookings);
  } catch (err) {
    console.error("Error fetching bookings:", err);
    res.status(500).json({ error: 'Server error' });
  }
});


router.post('/confirm', async (req, res) => {
  const { bookingId, email, name } = req.body;

  try {
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    booking.status = 'Confirmed';
    await booking.save();

    const transporter = nodemailer.createTransport({
      service: 'Gmail',
      auth: {
        user: process.env.GMAIL_USER, // ✅ or use your email directly here
        pass: process.env.GMAIL_PASS  // ✅ use 16-digit Gmail app password
      }
    });

    const mailOptions = {
      from: 'panchmukhishiksha@gmail.com',
      to: email,
      subject: '🌟 Booking Confirmed - Welcome to Hotel Inn!',
      html: `
    <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9f9f9;">
      <div style="max-width: 600px; margin: auto; background-color:rgb(195, 168, 111); padding: 30px; border-radius: 10px; box-shadow: 0 0 10px rgba(0,0,0,0.1);">
        <h2 style="color:rgb(132, 102, 68); text-align: center;">Welcome to <span style="color: #5e422e;">Hotel Inn</span>!</h2>
        <hr style="border: none; height: 1px; background-color: #eee; margin: 20px 0;">
        <p style="font-size: 16px;">Dear <strong>${name}</strong>,</p>

        <p style="font-size: 16px;">
          🎉 <strong>Congratulations!</strong> Your booking from 
          <strong style="color:#333;">${new Date(booking.checkInDate).toDateString()}</strong> 
          to 
          <strong style="color:#333;">${new Date(booking.checkOutDate).toDateString()}</strong> 
          has been <span style="color:green;"><strong>confirmed</strong></span>.
        </p>

        <p style="font-size: 16px;">We are delighted to welcome you to our hotel and hope you have a comfortable and pleasant stay with us.</p>

        <p style="font-size: 16px;">If you need any assistance before your stay, feel free to reply to this email.</p>

        <br>

        <p style="font-size: 16px;">Warm regards,</p>
        <p style="font-size: 16px; font-weight: bold;">Hotel Inn Team</p>
      </div>
    </div>
  `
    };


    // ✅ Proper Promise-based usage
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent:', info.response);

    res.json({ message: 'Booking confirmed and email sent.' });

  } catch (err) {
    console.error('❌ Error confirming booking:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});


module.exports = router;
