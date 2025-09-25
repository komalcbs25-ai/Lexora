import User from "../models/User";

router.get('/validate-token', authenticateToken, async (req, res) => {
  try {
    // req.user._id is set by authenticateToken middleware
    const user = await User.findById(req.user._id)
      .select('-password -emailOTP -otpExpires');

      console.log(`verifying token for user: auth.js`);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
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
    console.error('Token validation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error validating token'
    });
  }
});
