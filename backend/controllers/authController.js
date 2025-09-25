import User from '../models/User.js';
import sendEmail from '../config/emailConfig.js';

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const generateEmailContent = (fullName, otp) => {
  return {
    subject: 'Email Verification - Your App',
    html: `
      <h1>Welcome!</h1>
      <p>Hello ${fullName},</p>
      <p>Your verification code is:</p>
      <h2 style="color: #e11d48; font-size: 24px; letter-spacing: 2px;">${otp}</h2>
      <p>This code will expire in 10 minutes.</p>
    `
  };
};

export const register = async (req, res) => {
  try {
    const { fullName, email, phoneNumber, password } = req.body;

    // Check if user already exists
    let user = await User.findOne({ email });
    
    if (user) {
      // If user exists but email and mobile not verified, allow re-registration
      if (!user.isEmailVerified && !user.isMobileVerified) {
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
            role: "admin",
            phoneNumber: user.phoneNumber,
            isEmailVerified: user.isEmailVerified,
            isMobileVerified: user.isMobileVerified
          }
        });
      } else {
        // If either email or mobile is verified, don't allow re-registration
        return res.status(400).json({
          success: false,
          message: 'User already exists and is partially or fully verified'
        });
      }
    }

    // If user doesn't exist, create new user
    user = new User({
      fullName,
      email,
      phoneNumber,
      password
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
        isEmailVerified: user.isEmailVerified,
        isMobileVerified: user.isMobileVerified
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
};

export const verifyEmail = async (req, res) => {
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

    // Add console.log for debugging
    console.log('Received OTP:', otp);
    console.log('Stored OTP:', user.emailOTP);
    console.log('OTP Expires:', user.otpExpires);
    console.log('Current time:', new Date());

    if (user.emailOTP !== otp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP'
      });
    }

    if (user.otpExpires < Date.now()) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired'
      });
    }

    // Update user verification status
    user.isEmailVerified = true;
    user.emailOTP = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Email verified successfully'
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

export const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;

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
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    await user.save();

    // Send new verification email
    const emailContent = generateEmailContent(user.fullName, emailOTP);
    await sendEmail({
      to: email,
      subject: emailContent.subject,
      html: emailContent.html
    });

    res.json({
      success: true,
      message: 'New OTP sent successfully'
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

export const updateProfile = async (req, res) => {
  try {
    const { fullName, email, phoneNumber, password } = req.body;
    const userId = req.user._id; // From auth middleware

    // Check if email is being changed and if it's already in use
    if (email) {
      const existingUser = await User.findOne({ email, _id: { $ne: userId } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email already in use'
        });
      }
    }

    // Check if phone is being changed and if it's already in use
    if (phoneNumber) {
      const existingUser = await User.findOne({ phoneNumber, _id: { $ne: userId } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Phone number already in use'
        });
      }
    }

    const updateData = {
      fullName,
      email,
      phoneNumber,
    };

    // Only update password if provided
    if (password) {
      updateData.password = password;
    }

    // If email is changed, require new verification
    if (email) {
      updateData.isEmailVerified = false;
      updateData.emailOTP = generateOTP();
      updateData.otpExpires = new Date(Date.now() + 10 * 60 * 1000);

      // Send verification email
      const emailContent = generateEmailContent(fullName, updateData.emailOTP);
      await sendEmail({
        to: email,
        subject: emailContent.subject,
        html: emailContent.html
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password -emailOTP -otpExpires');

    const token = user.generateAuthToken();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      token,
      user
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
};

export const login = async (req, res) => {
  try {
    const { emailOrPhone, password } = req.body;

    // Find user by email or phone number
    const user = await User.findOne({
      
      $or: [
        { email: emailOrPhone },
        { phoneNumber: emailOrPhone }
      ]
    });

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

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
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
        token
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
      
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

export const verifyToken = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
   
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error verifying token'
    });
  }
};
