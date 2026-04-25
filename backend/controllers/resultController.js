import Result from '../models/Result.js';
import Student from '../models/Student.js';

const calculateGrade = (marks) => {
  if (marks >= 90) return 'A+';
  if (marks >= 75) return 'A';
  if (marks >= 60) return 'B';
  if (marks >= 50) return 'C';
  return 'Fail';
};

export const enterResult = async (req, res) => {
  try {
    const { studentId, subject, marks } = req.body;
    const enteredBy = req.user.id;

    if (!studentId || !subject || marks === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Student ID, subject, and marks are required'
      });
    }

    const marksNum = parseInt(marks);
    if (isNaN(marksNum) || marksNum < 0 || marksNum > 100) {
      return res.status(400).json({
        success: false,
        message: 'Marks must be between 0 and 100'
      });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const grade = calculateGrade(marksNum);

    const result = await Result.create({
      student_id: studentId,
      subject,
      marks: marksNum,
      grade,
      entered_by: enteredBy
    });

    res.status(201).json({
      success: true,
      message: 'Result entered successfully',
      result
    });

  } catch (error) {
    console.error('Enter result error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error entering result'
    });
  }
};

export const getStudentResults = async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const results = await Result.find({ student_id: studentId }).sort({ created_at: -1 });

    const totalMarks = results.reduce((sum, result) => sum + result.marks, 0);
    const averageMarks = results.length > 0 ? (totalMarks / results.length).toFixed(2) : 0;

    res.status(200).json({
      success: true,
      student: {
        id: student.id,
        name: student.name,
        regNo: student.reg_no,
        cgpa: student.cgpa
      },
      results: {
        records: results,
        totalSubjects: results.length,
        averageMarks,
        totalMarks
      }
    });

  } catch (error) {
    console.error('Get results error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching results'
    });
  }
};

export const getMyResults = async (req, res) => {
  try {
    const userId = req.user.id;

    const student = await Student.findOne({ user_id: userId });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const results = await Result.find({ student_id: student.id }).sort({ created_at: -1 });

    const totalMarks = results.reduce((sum, result) => sum + result.marks, 0);
    const averageMarks = results.length > 0 ? (totalMarks / results.length).toFixed(2) : 0;

    res.status(200).json({
      success: true,
      results: {
        records: results,
        totalSubjects: results.length,
        averageMarks,
        totalMarks
      }
    });

  } catch (error) {
    console.error('Get my results error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching results'
    });
  }
};

export const getAllResults = async (req, res) => {
  try {
    const resultRecords = await Result.find()
      .sort({ created_at: -1 })
      .populate({
        path: 'student_id',
        select: 'id name reg_no department'
      });

    const results = resultRecords.map((record) => {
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
      count: results.length,
      results
    });

  } catch (error) {
    console.error('Get all results error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching results'
    });
  }
};

export const updateResult = async (req, res) => {
  try {
    const { id } = req.params;
    const { marks } = req.body;

    if (marks === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Marks are required'
      });
    }

    const marksNum = parseInt(marks);
    if (isNaN(marksNum) || marksNum < 0 || marksNum > 100) {
      return res.status(400).json({
        success: false,
        message: 'Marks must be between 0 and 100'
      });
    }

    const grade = calculateGrade(marksNum);

    const result = await Result.findByIdAndUpdate(
      id,
      {
        marks: marksNum,
        grade
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Result updated successfully',
      result
    });

  } catch (error) {
    console.error('Update result error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating result'
    });
  }
};
