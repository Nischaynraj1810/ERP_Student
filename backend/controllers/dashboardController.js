import User from '../models/User.js';
import Student from '../models/Student.js';
import Attendance from '../models/Attendance.js';
import Result from '../models/Result.js';

export const getAdminStats = async (req, res) => {
  try {
    const [totalStudents, totalFaculty, totalUsers] = await Promise.all([
      Student.countDocuments(),
      User.countDocuments({ role: 'faculty' }),
      User.countDocuments()
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        totalFaculty,
        totalUsers
      }
    });

  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching statistics'
    });
  }
};

export const getFacultyStats = async (req, res) => {
  try {
    const [totalStudents, attendanceMarked, resultsEntered] = await Promise.all([
      Student.countDocuments(),
      Attendance.countDocuments({ marked_by: req.user.id }),
      Result.countDocuments({ entered_by: req.user.id })
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        attendanceMarked,
        resultsEntered
      }
    });

  } catch (error) {
    console.error('Get faculty stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching statistics'
    });
  }
};

export const getStudentStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const student = await Student.findOne({ user_id: userId });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const [attendanceRecords, results] = await Promise.all([
      Attendance.find({ student_id: student.id }).select('status'),
      Result.find({ student_id: student.id }).select('marks grade')
    ]);

    const totalClasses = attendanceRecords.length;
    const presentCount = attendanceRecords.filter(r => r.status === 'present').length;
    const attendancePercentage = totalClasses > 0 ? (presentCount / totalClasses) * 100 : 0;

    const totalMarks = results.reduce((sum, r) => sum + r.marks, 0);
    const averageMarks = results.length > 0 ? (totalMarks / results.length) : 0;

    res.status(200).json({
      success: true,
      stats: {
        name: student.name,
        regNo: student.reg_no,
        department: student.department,
        year: student.year,
        cgpa: student.cgpa,
        attendancePercentage: attendancePercentage.toFixed(2),
        totalClasses,
        presentCount,
        totalSubjects: results.length,
        averageMarks: averageMarks.toFixed(2)
      }
    });

  } catch (error) {
    console.error('Get student stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching statistics'
    });
  }
};
