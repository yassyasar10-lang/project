const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 4000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`MongoDB Connection Warning: ${error.message}`);
    console.log('Attempting in-memory MongoDB fallback for seamless local execution...');
    try {
      // Dynamic import of mongodb-memory-server if available or fallback message
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      const conn = await mongoose.connect(mongoUri);
      console.log(`In-Memory MongoDB Connected: ${conn.connection.host}`);
      
      // Auto-seed in-memory database for immediate usability
      try {
        console.log('Auto-seeding in-memory database...');
        const seedData = require('../utils/seed');
        await seedData(false);
      } catch (seedErr) {
        console.warn(`Auto-seeding Warning: ${seedErr.message}`);
      }
    } catch (memErr) {
      console.error(`MongoDB Fallback Error: ${memErr.message}`);
      console.log('Proceeding with server initialization. Note: DB features require a running MongoDB instance.');
    }
  }
};

module.exports = connectDB;
