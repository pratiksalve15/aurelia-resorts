const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    roomId: { type: String, required: true },
    roomName: String,
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    nights: Number,
    guests: { type: Number, required: true },
    pricePerNight: Number,
    totalPrice: Number,
    guestName: String,
    guestEmail: String,
    guestPhone: String,
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
