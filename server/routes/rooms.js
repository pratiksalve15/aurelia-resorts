const express = require('express');
const { readData } = require('../utils/db');

const router = express.Router();

// GET /api/rooms
router.get('/', (req, res) => {
  const rooms = readData('rooms.json');
  res.json({ rooms });
});

// GET /api/rooms/:id
router.get('/:id', (req, res) => {
  const rooms = readData('rooms.json');
  const room = rooms.find((r) => r.id === req.params.id);
  if (!room) return res.status(404).json({ message: 'Room not found.' });
  res.json({ room });
});

module.exports = router;
