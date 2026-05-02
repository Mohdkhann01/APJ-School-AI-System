const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Student = require('./models/Student');
const Attendance = require('./models/Attendance');
const Fee = require('./models/Fee');
const Result = require('./models/Result');

// Load env vars
dotenv.config();

// Connect to DB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('MongoDB Connected for Seeder');
  } catch (error) {
    console.error('MongoDB Connection Error in Seeder:', error);
    process.exit(1);
  }
};
connectDB();

const importData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Student.deleteMany();
    await Attendance.deleteMany();
    await Fee.deleteMany();
    await Result.deleteMany();

    // 1. Create Users
    const users = await User.create([
      { name: 'Admin User', email: 'admin@school.com', password: 'password123', role: 'admin' },
      { name: 'John Teacher', email: 'teacher@school.com', password: 'password123', role: 'teacher' },
      { name: 'Student Doe', email: 'student@school.com', password: 'password123', role: 'student' }
    ]);

    const studentUserId = users[2]._id;

    // 2. Create Students
    const students = await Student.create([
      {
        userId: studentUserId,
        enrollmentNo: 'ENR001',
        firstName: 'Student',
        lastName: 'Doe',
        dateOfBirth: '2010-05-15',
        gender: 'Male',
        class: '10A',
        section: 'A',
        parentName: 'John Doe Sr.',
        parentContact: '1234567890'
      },
      {
        userId: users[1]._id, // Just using another ID for dummy
        enrollmentNo: 'ENR002',
        firstName: 'Jane',
        lastName: 'Smith',
        dateOfBirth: '2011-02-20',
        gender: 'Female',
        class: '10A',
        section: 'A',
        parentName: 'Alice Smith',
        parentContact: '0987654321'
      }
    ]);

    // 3. Create Attendance
    await Attendance.create([
      { studentId: students[0]._id, class: '10A', section: 'A', date: new Date(), status: 'Present' },
      { studentId: students[1]._id, class: '10A', section: 'A', date: new Date(), status: 'Absent' }
    ]);

    // 4. Create Fees
    await Fee.create([
      { studentId: students[0]._id, feeType: 'Tuition', amount: 500, dueDate: '2026-06-01', status: 'Paid' },
      { studentId: students[1]._id, feeType: 'Tuition', amount: 500, dueDate: '2026-06-01', status: 'Pending' }
    ]);

    // 5. Create Results
    await Result.create([
      { 
        studentId: students[0]._id, 
        examType: 'Midterm', 
        academicYear: '2025-26',
        subjects: [
          { subjectName: 'Mathematics', marksObtained: 85, totalMarks: 100 },
          { subjectName: 'Science', marksObtained: 92, totalMarks: 100 }
        ]
      }
    ]);

    console.log('Real Data Imported Successfully!');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

const deleteData = async () => {
  try {
    await User.deleteMany();
    await Student.deleteMany();
    await Attendance.deleteMany();
    await Fee.deleteMany();
    await Result.deleteMany();
    console.log('Data Destroyed...');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

if (process.argv[2] === '-i') {
  importData();
} else if (process.argv[2] === '-d') {
  deleteData();
} else {
  console.log('Please provide -i to import or -d to destroy data');
  process.exit();
}
