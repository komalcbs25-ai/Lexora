import express from 'express';
import { 
  userRegister, 
  userLogin, 
  verifyUserEmail, 
  resendUserOTP 
} from '../controllers/userAuthController.js';

const router = express.Router();

// User authentication routes
router.post('/register', userRegister);
router.post('/login', userLogin);
router.post('/verify-email', verifyUserEmail);
router.post('/resend-otp', resendUserOTP);

export default router;