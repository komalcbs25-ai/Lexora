import express from 'express';
import { register, login, verifyEmail, resendOTP, updateProfile, verifyToken } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/verify-email', verifyEmail);
router.post('/resend-otp', resendOTP);
router.post('/update-profile', authenticateToken, updateProfile);
router.get('/validate-token', authenticateToken, verifyToken);

export default router;
