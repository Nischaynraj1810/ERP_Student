import bcrypt from 'bcrypt';
import { connectDatabase } from './config/database.js';
import User from './models/User.js';
import Student from './models/Student.js';
import dotenv from 'dotenv';

dotenv.config();

async function seedDatabase() {
  console.log('Starting database seeding...');

  try {
    const isDbConnected = await connectDatabase();
    if (!isDbConnected) {
      throw new Error('Failed to connect to MongoDB');
    }

    const adminPassword = await bcrypt.hash('admin123', 10);
    const facultyPassword = await bcrypt.hash('faculty123', 10);
    const studentPassword = await bcrypt.hash('student123', 10);

    const existingAdmin = await User.findOne({ email: 'admin@erp.com' });

    if (!existingAdmin) {
      await User.create({
        name: 'Admin User',
        email: 'admin@erp.com',
        password: adminPassword,
        role: 'admin'
      });

      console.log('Admin user created successfully');
    } else {
      console.log('Admin user already exists');
    }

    const existingFaculty = await User.findOne({ email: 'faculty@erp.com' });

    if (!existingFaculty) {
      await User.create({
        name: 'Faculty User',
        email: 'faculty@erp.com',
        password: facultyPassword,
        role: 'faculty'
      });

      console.log('Faculty user created successfully');
    } else {
      console.log('Faculty user already exists');
    }

    let existingStudentUser = await User.findOne({ email: 'student@erp.com' });

    if (!existingStudentUser) {
      existingStudentUser = await User.create({
        name: 'John Doe',
        email: 'student@erp.com',
        password: studentPassword,
        role: 'student'
      });

      console.log('Student user created successfully');
    } else {
      console.log('Student user already exists');
    }

    const existingStudentProfile = await Student.findOne({ user_id: existingStudentUser.id });
    if (!existingStudentProfile) {
      await Student.create({
        user_id: existingStudentUser.id,
        reg_no: 'STU001',
        name: 'John Doe',
        department: 'Computer Science',
        year: 2,
        cgpa: 8.5,
        attendance_percentage: 85.0
      });
      console.log('Student profile created successfully');
    } else {
      console.log('Student profile already exists');
    }

    console.log('\nSeeding completed!');
    console.log('\nTest Credentials:');
    console.log('Admin: admin@erp.com / admin123');
    console.log('Faculty: faculty@erp.com / faculty123');
    console.log('Student: student@erp.com / student123');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();
