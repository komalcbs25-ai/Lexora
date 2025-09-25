import User from '../models/User.js';
import sendEmail from '../config/emailConfig.js';

// Helper functions
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const generateEmailContent = (fullName, otp) => {
  return {
    subject: 'Email Verification - Shah Revivals',
    html: `
      <h1>Welcome to Shah Revivals!</h1>
      <p>Hello ${fullName},</p>
      <p>Your verification code is:</p>
      <h2 style="color: #e11d48; font-size: 24px; letter-spacing: 2px;">${otp}</h2>
      <p>This code will expire in 10 minutes.</p>
      <p>Thank you for joining our community!</p>
    `
  };
};

// User registration
export const userRegister = async (req, res) => {
  try {
    const { fullName, email, phoneNumber, password } = req.body;

    // Check if user already exists
    let user = await User.findOne({ 
      $or: [
        { email },
        { phoneNumber }
      ] 
    });
    
    if (user) {
      // If user exists but email not verified, allow re-registration
      if (!user.isEmailVerified) {
        // Update user details
        user.fullName = fullName;
        user.phoneNumber = phoneNumber;
        if (password) {
          user.password = password; // Password will be hashed by the User model pre-save middleware
        }

        // Generate and set new OTP
        const emailOTP = generateOTP();
        user.emailOTP = emailOTP;
        user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        await user.save();

        // Send verification email
        const emailContent = generateEmailContent(fullName, emailOTP);
        await sendEmail({
          to: email,
          subject: emailContent.subject,
          html: emailContent.html
        });

        const token = user.generateAuthToken();

        return res.status(200).json({
          success: true,
          message: 'User details updated. Please verify your email.',
          token,
          user: {
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            phoneNumber: user.phoneNumber,
            isEmailVerified: user.isEmailVerified
          }
        });
      } else {
        // If email is verified, don't allow re-registration
        return res.status(400).json({
          success: false,
          message: 'An account with this email or phone number already exists'
        });
      }
    }

    // If user doesn't exist, create new user
    user = new User({
      fullName,
      email,
      phoneNumber,
      password,
      role: 'user' // Explicitly set role as user
    });

    // Generate and set OTP
    const emailOTP = generateOTP();
    user.emailOTP = emailOTP;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await user.save();

    // Send verification email
    const emailContent = generateEmailContent(fullName, emailOTP);
    await sendEmail({
      to: email,
      subject: emailContent.subject,
      html: emailContent.html
    });

    const token = user.generateAuthToken();

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please verify your email.',
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        isEmailVerified: user.isEmailVerified
      }
    });

  } catch (error) {
    console.error('User registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
};

// User login
export const userLogin = async (req, res) => {
  try {
    const { email, phoneNumber, password } = req.body;

    // Check if either email or phone number is provided
    if (!email && !phoneNumber) {
      return res.status(400).json({
        success: false,
        message: 'Please provide either email or phone number'
      });
    }

    // Find user by email or phone number
    let user;
    if (email) {
      user = await User.findOne({ email });
    } else {
      user = await User.findOne({ phoneNumber });
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate auth token
    const token = user.generateAuthToken();

    // If email is not verified, generate new OTP and send email
    if (!user.isEmailVerified) {
      const emailOTP = generateOTP();
      user.emailOTP = emailOTP;
      user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Send verification email
      const emailContent = generateEmailContent(user.fullName, emailOTP);
      await sendEmail({
        to: user.email,
        subject: emailContent.subject,
        html: emailContent.html
      });

      await user.save();

      return res.status(200).json({
        success: true,
        message: 'Email verification required',
        requireEmailVerification: true,
        token,
        user: {
          _id: user._id,
          fullName: user.fullName,
          email: user.email,
          phoneNumber: user.phoneNumber,
          isEmailVerified: user.isEmailVerified
        }
      });
    }

    // Update last login details
    user.lastLogin = new Date();
    user.lastLoginIp = req.ip;
    user.loginHistory.push({
      ip: req.ip,
      device: req.headers['user-agent'],
      timestamp: new Date()
    });
    await user.save();

    // Return success response
    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        isEmailVerified: user.isEmailVerified,
        role: user.role,
        lastLogin: user.lastLogin
      }
    });

  } catch (error) {
    console.error('User login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

// Verify email with OTP
export const verifyUserEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;

    // Validate input
    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required'
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email already verified'
      });
    }

    // Check if OTP is valid and not expired
    if (user.emailOTP !== otp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP'
      });
    }

    if (user.otpExpires < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired'
      });
    }

    // Mark email as verified
    user.isEmailVerified = true;
    user.emailOTP = undefined;
    user.otpExpires = undefined;
    await user.save();

    // Generate new token with updated user info
    const token = user.generateAuthToken();

    res.status(200).json({
      success: true,
      message: 'Email verified successfully',
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        isEmailVerified: user.isEmailVerified,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Email verification failed',
      error: error.message
    });
  }
};

// Resend OTP
export const resendUserOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email already verified'
      });
    }

    // Generate new OTP
    const emailOTP = generateOTP();
    user.emailOTP = emailOTP;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    // Send verification email
    const emailContent = generateEmailContent(user.fullName, emailOTP);
    await sendEmail({
      to: email,
      subject: emailContent.subject,
      html: emailContent.html
    });

    res.status(200).json({
      success: true,
      message: 'OTP sent successfully'
    });

  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resend OTP',
      error: error.message
    });
  }
};