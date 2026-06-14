const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      retryWrites: true
    });
    isConnected = true;
    console.log(`✓ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    isConnected = false;
    console.error(`✗ MongoDB connection error: ${error.message}`);
    console.error('  → Make sure your IP is whitelisted in MongoDB Atlas Network Access');
    console.error('  → Check that your Atlas cluster is active (not paused)');
    console.error('  → https://cloud.mongodb.com → Network Access → Add Current IP');
    console.error('');
    console.error('  Server will start anyway — UI will load but chat requires MongoDB.');
  }
};

const getConnectionStatus = () => isConnected;

module.exports = { connectDB, getConnectionStatus };
