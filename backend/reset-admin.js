/**
 * reset-admin.js
 * Resets (or creates) the admin account to:
 *   Email:    admin@school.com
 *   Password: Admin@123
 * Run with:  node reset-admin.js
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
    console.log('✅ MongoDB Connected');

    // Delete existing admin
    await User.deleteOne({ email: 'admin@school.com' });

    // Create fresh admin with known password
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@school.com',
      password: 'Admin@123',
      role: 'admin'
    });

    console.log('');
    console.log('🎉 Admin account RESET successfully!');
    console.log('-------------------------------------');
    console.log('  Email    : admin@school.com');
    console.log('  Password : Admin@123');
    console.log('  Role     : admin');
    console.log('-------------------------------------');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

run();
