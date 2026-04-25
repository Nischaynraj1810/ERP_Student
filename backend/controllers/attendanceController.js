import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';

const calculateAttendancePercentage = async (studentId) => {
  try {
    const attendanceRecords = await Attendance.find({ student_id: studentId }).select('status');

    if (!attendanceRecords || attendanceRecords.length === 0) {
      await Student.findByIdAndUpdate(studentId, { attendance_percentage: 0 });
      return 0;
    }

    const totalClasses = attendanceRecords.length;
    const presentCount = attendanceRecords.filter(record => record.status === 'present').length;
    const percentage = (presentCount / totalClasses) * 100;

    await Student.findByIdAndUpdate(studentId, {
      attendance_percentage: parseFloat(percentage.toFixed(2))
    });

    return percentage;
  } catch (error) {
    console.error('Calculate attendance error:', error);
    return 0;
  }
};

export const markAttendance = async (req, res) => {
  try {
    const { studentId, date, status } = req.body;
    const markedBy = req.user.id;

    if (!studentId || !status) {
      return res.status(400).json({
        success: false,
        message: 'Student ID and status are required'
      });
    }

    if (!['present', 'absent'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be either present or absent'
      });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const attendanceDate = date || new Date().toISOString().split('T')[0];

    const attendance = await Attendance.findOneAndUpdate(
      { student_id: studentId, date: attendanceDate },
      {
        student_id: studentId,
        date: attendanceDate,
        status,
        marked_by: markedBy
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
        runValidators: true
      }
    );

    const percentage = await calculateAttendancePercentage(studentId);

    res.status(200).json({
      success: true,
      message: 'Attendance marked successfully',
      attendance,
      attendancePercentage: percentage.toFixed(2)
    });

  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error marking attendance'
    });
  }
};

export const getStudentAttendance = async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const attendanceRecords = await Attendance.find({ student_id: studentId }).sort({ date: -1 });

    const totalClasses = attendanceRecords.length;
    const presentCount = attendanceRecords.filter(record => record.status === 'present').length;
    const absentCount = totalClasses - presentCount;
    const percentage = totalClasses > 0 ? (presentCount / totalClasses) * 100 : 0;

    res.status(200).json({
      success: true,
      student: {
        id: student.id,
        name: student.name,
        regNo: student.reg_no
      },
      attendance: {
        records: attendanceRecords,
        totalClasses,
        presentCount,
        absentCount,
        percentage: percentage.toFixed(2)
      }
    });

  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching attendance'
    });
  }
};

export const getAllAttendance = async (req, res) => {
  try {
    const attendanceRecords = await Attendance.find()
      .sort({ date: -1 })
      .populate({
        path: 'student_id',
        select: 'id name reg_no department'
      });

    const attendance = attendanceRecords.map((record) => {
      const rec = record.toJSON();
      const student = rec.student_id || null;
      return {
        ...rec,
        student_id: student?.id || rec.student_id,
        students: student
          ? {
              id: student.id,
              name: student.name,
              reg_no: student.reg_no,
              department: student.department
            }
          : null
      };
    });

    res.status(200).json({
      success: true,
      count: attendance.length,
      attendance
    });

  } catch (error) {
    console.error('Get all attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching attendance records'
    });
  }
};

export const getMyAttendance = async (req, res) => {
  try {
    const userId = req.user.id;

    const student = await Student.findOne({ user_id: userId });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const attendanceRecords = await Attendance.find({ student_id: student.id }).sort({ date: -1 });

    const totalClasses = attendanceRecords.length;
    const presentCount = attendanceRecords.filter(record => record.status === 'present').length;
    const absentCount = totalClasses - presentCount;
    const percentage = totalClasses > 0 ? (presentCount / totalClasses) * 100 : 0;

    res.status(200).json({
      success: true,
      attendance: {
        records: attendanceRecords,
        totalClasses,
        presentCount,
        absentCount,
        percentage: percentage.toFixed(2)
      }
    });

  } catch (error) {
    console.error('Get my attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching attendance'
    });
  }
};
