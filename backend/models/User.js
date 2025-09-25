import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const userSchema = new mongoose.Schema({
  fullName: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true, 
    match: [/.+@.+\..+/, 'Please enter a valid email address'] 
  },
  phoneNumber: {
    type:String, 
    required: true, 
    match: [/^\d{10}$/, 'Please enter a valid 10-digit phone number'] 
  },
  password: { 
    type: String, 
    required: true 
  },
  
  isEmailVerified: { 
    type: Boolean, 
    default: false 
  },
  isPhoneVerified: { 
    type: Boolean, 
    default: false 
  },
  
  emailOTP: { 
    type: String 
  },
  phoneOTP: { 
    type: String 
  },
  otpExpires: { 
    type: Date 
  },
  
  resetPasswordToken: { 
    type: String 
  },
  resetPasswordExpires: { 
    type: Date 
  },

  role: { 
    type: String, 
    enum: ['user', 'admin', 'moderator'], 
    default: 'admin' 
  },
  
  lastLogin: { 
    type: Date 
  },
  lastLoginIp: { 
    type: String 
  },
  loginHistory: [{
    ip: { 
      type: String 
    },
    device: { 
      type: String,  // Will store stringified device info
    },
    timestamp: { 
      type: Date, 
      default: Date.now 
    }
  }],
  
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
}, { 
  timestamps: true 
});

// Indexes
// userSchema.index({ email }, { unique: true });
// userSchema.index({ phoneNumber }, { unique: true });
// userSchema.index({ resetPasswordToken });

// Password hashing middleware
userSchema.pre('save', async function(next) {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

// Instance methods
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.generateAuthToken = function() {
  const token = jwt.sign(
    { 
      _id: this._id,
      email: this.email,
      role: this.role  // Adding role to token
    }, 
    process.env.JWT_SECRET || 'your_jwt_secret_key', 
    { 
      expiresIn: '60d' 
    }
  );
  return token;
};

userSchema.methods.isOTPExpired = function() {
  return this.otpExpires < Date.now();
};

const User = mongoose.models.Users || mongoose.model('Users', userSchema);

export default User;
