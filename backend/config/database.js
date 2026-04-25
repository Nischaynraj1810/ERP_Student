import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/student_erp';

export const connectDatabase = async () => {
  try {
    await mongoose.connect(mongoUri);
    console.log('Database connected successfully');
    return true;
  } catch (error) {
    console.error('Database connection error:', error.message || error);
    return false;
  }
};
