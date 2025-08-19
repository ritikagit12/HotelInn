const express = require('express');
const router = express.Router();
const RoomInventory = require('../models/RoomInventory');

router.post('/set', async (req, res) => {
  const rooms = req.body.rooms; // array of objects

  try {
    for (const room of rooms) {
      await RoomInventory.findOneAndUpdate(
        { type: room.type },
        { totalRooms: room.totalRooms,
          guestsPerRoom: room.guestsPerRoom ,
           pricePerRoom: room.pricePerRoom 
         },
        { upsert: true, new: true }
      );
    }

    res.json({ message: 'Room inventory updated successfully' });
  } catch (err) {
    console.error('Error updating inventory:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/inventory/get-price?category=Premium Room
router.get('/get-price', async (req, res) => {
  const category = req.query.category;
  if (!category) return res.status(400).json({ error: "Room category required" });

  try {
    const room = await RoomInventory.findOne({ type: category });
    if (!room) return res.status(404).json({ error: "Room not found" });

    res.json({
      price: room.pricePerRoom,
      guestsPerRoom: room.guestsPerRoom
    });
  } catch (err) {
    console.error("Error fetching price:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/inventory/get-guests?category=Premium Room
router.get('/get-guests', async (req, res) => {
  const category = req.query.category;
  if (!category) return res.status(400).json({ error: "Room category required" });

  try {
    const room = await RoomInventory.findOne({ type: category });
    if (!room) return res.status(404).json({ error: "Room not found" });

    res.json({ guestsPerRoom: room.guestsPerRoom });
  } catch (err) {
    console.error("Error fetching guest limit:", err);
    res.status(500).json({ error: "Server error" });
  }
});
module.exports = router;
