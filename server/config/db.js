const mongoose = require('mongoose');

let isConnected = false;
let connectionPromise = null;

const connectDB = async () => {
  if (isConnected) {
    return;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      retryWrites: true
    }).then(conn => {
      isConnected = true;
      console.log(`✓ MongoDB connected: ${conn.connection.host}`);
      return conn;
    }).catch(error => {
      isConnected = false;
      connectionPromise = null;
      console.error(`✗ MongoDB connection error: ${error.message}`);
      console.error('  → Make sure your IP is whitelisted in MongoDB Atlas Network Access');
      console.error('  → Check that your Atlas cluster is active (not paused)');
      console.error('  → https://cloud.mongodb.com → Network Access → Add Current IP (0.0.0.0/0 for Vercel)');
    });
  }

  await connectionPromise;
};

const getConnectionStatus = () => isConnected;

module.exports = { connectDB, getConnectionStatus };
