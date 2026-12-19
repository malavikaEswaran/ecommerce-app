const mongoose = require('mongoose');

async function connectDB() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce';

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    console.error(
      'Make sure MongoDB is running locally, or set a valid MONGO_URI (e.g. MongoDB Atlas) in your .env file.'
    );
    process.exit(1);
  }
}

module.exports = connectDB;
