const mongoose = require('mongoose');

const roomInventorySchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    unique: true
  },
  totalRooms: {
    type: Number,
    required: true
  },
  guestsPerRoom: {
    type: Number,
    required: true
  },
  pricePerRoom: {
  type: Number,
  required: true
  }
});

module.exports = mongoose.model('RoomInventory', roomInventorySchema);
