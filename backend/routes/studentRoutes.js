import express from 'express';
import {
  getAllStudents,
  getStudentById,
  getStudentByUserId,
  createStudent,
  updateStudent,
  deleteStudent
} from '../controllers/studentController.js';
import { verifyToken, roleAuthorization } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', verifyToken, getAllStudents);
router.get('/profile', verifyToken, roleAuthorization('student'), getStudentByUserId);
router.get('/:id', verifyToken, getStudentById);
router.post('/', verifyToken, roleAuthorization('admin'), createStudent);
router.put('/:id', verifyToken, roleAuthorization('admin'), updateStudent);
router.delete('/:id', verifyToken, roleAuthorization('admin'), deleteStudent);

export default router;
