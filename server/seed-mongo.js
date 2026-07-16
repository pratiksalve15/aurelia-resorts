// Run this once after connecting Mongo to load the sample rooms in
// data/rooms.json into your Atlas cluster.
//
//   node seed-mongo.js
//
require('dotenv').config();
const { connectDB } = require('./config/db');
const Room = require('./models/Room');
const rooms = require('./data/rooms.json');

(async () => {
  try {
    await connectDB();
    await Room.deleteMany({});
    await Room.insertMany(rooms);
    console.log(`Seeded ${rooms.length} rooms into MongoDB.`);
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  }
})();
