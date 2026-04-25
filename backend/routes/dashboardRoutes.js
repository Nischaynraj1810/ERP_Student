import express from 'express';
import {
  getAdminStats,
  getFacultyStats,
  getStudentStats
} from '../controllers/dashboardController.js';
import { verifyToken, roleAuthorization } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/admin', verifyToken, roleAuthorization('admin'), getAdminStats);
router.get('/faculty', verifyToken, roleAuthorization('faculty'), getFacultyStats);
router.get('/student', verifyToken, roleAuthorization('student'), getStudentStats);

export default router;
