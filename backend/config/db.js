const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`\n=========================================================`);
    console.error(`CRITICAL: MongoDB Connection Error`);
    console.error(`=========================================================`);
    console.error(`Message: ${error.message}`);
    console.error(`\nPossible Reasons:`);
    console.error(`1. Your current IP address is NOT whitelisted in MongoDB Atlas.`);
    console.error(`   Solution: Go to MongoDB Atlas -> Network Access -> Add IP Address -> Add Current IP.`);
    console.error(`2. Your network is blocking the connection to MongoDB Atlas.`);
    console.error(`3. The database credentials in the .env file are incorrect.`);
    console.error(`\nThe server will continue running, but API calls requiring the database will fail.`);
    console.error(`=========================================================\n`);
    // Non-fatal, so we don't do process.exit(1)
  }
};

module.exports = connectDB;
