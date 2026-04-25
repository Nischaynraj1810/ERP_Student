import bcrypt from 'bcrypt';
import User from '../models/User.js';
import Student from '../models/Student.js';

export const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ created_at: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      students
    });

  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching students'
    });
  }
};

export const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    res.status(200).json({
      success: true,
      student
    });

  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching student'
    });
  }
};

export const getStudentByUserId = async (req, res) => {
  try {
    const userId = req.user.id;

    const student = await Student.findOne({ user_id: userId });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    res.status(200).json({
      success: true,
      student
    });

  } catch (error) {
    console.error('Get student by user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching student profile'
    });
  }
};

export const createStudent = async (req, res) => {
  try {
    const { name, email, password, regNo, department, year, cgpa } = req.body;

    if (!name || !email || !password || !regNo || !department || !year) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be provided'
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    const existingStudent = await Student.findOne({ reg_no: regNo });

    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message: 'Student already exists with this registration number'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'student'
    });

    let newStudent;
    try {
      newStudent = await Student.create({
        user_id: newUser.id,
        reg_no: regNo,
        name,
        department,
        year: parseInt(year, 10),
        cgpa: cgpa ? parseFloat(cgpa) : 0,
        attendance_percentage: 0
      });
    } catch (studentError) {
      await User.findByIdAndDelete(newUser.id);
      throw studentError;
    }

    res.status(201).json({
      success: true,
      message: 'Student created successfully',
      student: newStudent
    });

  } catch (error) {
    console.error('Create student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating student'
    });
  }
};

export const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, department, year, cgpa } = req.body;

    const existingStudent = await Student.findById(id);

    if (!existingStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (department) updateData.department = department;
    if (year) updateData.year = parseInt(year, 10);
    if (cgpa !== undefined) updateData.cgpa = parseFloat(cgpa);

    const updatedStudent = await Student.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true
    });

    if (name && existingStudent.user_id) {
      await User.findByIdAndUpdate(existingStudent.user_id, { name });
    }

    res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      student: updatedStudent
    });

  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating student'
    });
  }
};

export const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findById(id).select('user_id');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    await Student.findByIdAndDelete(id);

    if (student.user_id) {
      await User.findByIdAndDelete(student.user_id);
    }

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully'
    });

  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting student'
    });
  }
};
