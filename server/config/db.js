// Optional: connects to MongoDB Atlas (or any Mongo instance) using Mongoose.
// Not wired into server.js by default — the project runs on the JSON file
// store in utils/db.js out of the box. See the PDF guide for how to switch.

const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is missing from your .env file.');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri);
  console.log('MongoDB connected:', mongoose.connection.host);

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err.message);
  });
}

module.exports = { connectDB };