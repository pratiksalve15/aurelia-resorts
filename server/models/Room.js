const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true }, // slug-style id, e.g. 'room-courtyard'
  name: { type: String, required: true },
  tagline: String,
  type: { type: String, required: true },
  price: { type: Number, required: true },
  capacity: { type: Number, required: true },
  sizeSqft: Number,
  bedType: String,
  rating: Number,
  reviews: Number,
  description: String,
  amenities: [String],
  images: [String]
});

module.exports = mongoose.model('Room', roomSchema);
