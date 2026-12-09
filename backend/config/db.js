const mongoose = require('mongoose');

/**
 * Connects to MongoDB Atlas using MONGO_URI from backend/.env.
 */
async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.warn('MongoDB not connected: MONGO_URI is not set in backend/.env');
    return false;
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected');
    return true;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

module.exports = connectDB;
