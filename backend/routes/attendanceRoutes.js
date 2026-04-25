import express from 'express';
import {
  markAttendance,
  getStudentAttendance,
  getAllAttendance,
  getMyAttendance
} from '../controllers/attendanceController.js';
import { verifyToken, roleAuthorization } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/mark', verifyToken, roleAuthorization('faculty', 'admin'), markAttendance);
router.get('/all', verifyToken, getAllAttendance);
router.get('/my', verifyToken, roleAuthorization('student'), getMyAttendance);
router.get('/:studentId', verifyToken, getStudentAttendance);

export default router;
