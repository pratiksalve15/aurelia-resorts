const express = require('express');
const { v4: uuid } = require('uuid');
const { readData, writeData } = require('../utils/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function nightsBetween(checkIn, checkOut) {
  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  const ms = outDate - inDate;
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

function datesOverlap(startA, endA, startB, endB) {
  return new Date(startA) < new Date(endB) && new Date(startB) < new Date(endA);
}

function isRoomAvailable(roomId, checkIn, checkOut, excludeBookingId = null) {
  const bookings = readData('bookings.json');
  return !bookings.some(
    (b) =>
      b.roomId === roomId &&
      b.status !== 'cancelled' &&
      b.id !== excludeBookingId &&
      datesOverlap(checkIn, checkOut, b.checkIn, b.checkOut)
  );
}

// GET /api/bookings/availability?roomId=&checkIn=&checkOut=
router.get('/availability', (req, res) => {
  const { roomId, checkIn, checkOut } = req.query;
  if (!roomId || !checkIn || !checkOut) {
    return res.status(400).json({ message: 'roomId, checkIn, and checkOut are required.' });
  }
  if (nightsBetween(checkIn, checkOut) < 1) {
    return res.status(400).json({ message: 'Check-out must be after check-in.' });
  }
  const available = isRoomAvailable(roomId, checkIn, checkOut);
  res.json({ available });
});

// POST /api/bookings  (protected)
router.post('/', requireAuth, (req, res) => {
  const { roomId, checkIn, checkOut, guests, guestName, guestEmail, guestPhone } = req.body;

  if (!roomId || !checkIn || !checkOut || !guests) {
    return res.status(400).json({ message: 'roomId, checkIn, checkOut, and guests are required.' });
  }

  const nights = nightsBetween(checkIn, checkOut);
  if (nights < 1) {
    return res.status(400).json({ message: 'Check-out must be after check-in.' });
  }

  const rooms = readData('rooms.json');
  const room = rooms.find((r) => r.id === roomId);
  if (!room) return res.status(404).json({ message: 'Room not found.' });

  if (guests > room.capacity) {
    return res.status(400).json({ message: `This room sleeps up to ${room.capacity} guests.` });
  }

  if (!isRoomAvailable(roomId, checkIn, checkOut)) {
    return res.status(409).json({ message: 'This room is already booked for those dates.' });
  }

  const bookings = readData('bookings.json');
  const newBooking = {
    id: uuid(),
    userId: req.user.id,
    roomId,
    roomName: room.name,
    checkIn,
    checkOut,
    nights,
    guests,
    pricePerNight: room.price,
    totalPrice: room.price * nights,
    guestName: guestName || req.user.name,
    guestEmail: guestEmail || req.user.email,
    guestPhone: guestPhone || '',
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };

  bookings.push(newBooking);
  writeData('bookings.json', bookings);

  res.status(201).json({ booking: newBooking });
});

// GET /api/bookings/my  (protected)
router.get('/my', requireAuth, (req, res) => {
  const bookings = readData('bookings.json');
  const mine = bookings
    .filter((b) => b.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ bookings: mine });
});

// PATCH /api/bookings/:id/cancel  (protected)
router.patch('/:id/cancel', requireAuth, (req, res) => {
  const bookings = readData('bookings.json');
  const booking = bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found.' });
  if (booking.userId !== req.user.id) {
    return res.status(403).json({ message: 'You can only cancel your own bookings.' });
  }
  booking.status = 'cancelled';
  writeData('bookings.json', bookings);
  res.json({ booking });
});

module.exports = router;
