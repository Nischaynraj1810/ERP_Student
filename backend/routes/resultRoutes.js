import express from 'express';
import {
  enterResult,
  getStudentResults,
  getMyResults,
  getAllResults,
  updateResult
} from '../controllers/resultController.js';
import { verifyToken, roleAuthorization } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', verifyToken, roleAuthorization('faculty', 'admin'), enterResult);
router.get('/all', verifyToken, getAllResults);
router.get('/my', verifyToken, roleAuthorization('student'), getMyResults);
router.get('/:studentId', verifyToken, getStudentResults);
router.put('/:id', verifyToken, roleAuthorization('faculty', 'admin'), updateResult);

export default router;
