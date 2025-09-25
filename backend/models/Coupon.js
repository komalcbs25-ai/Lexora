import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, 'Coupon code is required'],
    trim: true,
    uppercase: true,
    unique: true,
    minlength: [3, 'Coupon code must be at least 3 characters'],
    maxlength: [20, 'Coupon code cannot exceed 20 characters']
  },
  type: {
    type: String,
    required: [true, 'Coupon type is required'],
    enum: {
      values: ['percentage', 'fixed'],
      message: 'Coupon type must be either percentage or fixed'
    }
  },
  value: {
    type: Number,
    required: [true, 'Coupon value is required'],
    min: [1, 'Coupon value must be at least 1'],
    validate: {
      validator: function(value) {
        return this.type !== 'percentage' || value <= 100;
      },
      message: 'Percentage discount cannot exceed 100%'
    }
  },
  minPurchase: {
    type: Number,
    default: 0,
    min: [0, 'Minimum purchase amount cannot be negative']
  },
  maxDiscount: {
    type: Number,
    default: null
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required'],
    default: Date.now
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required'],
    validate: {
      validator: function(value) {
        return value > this.startDate;
      },
      message: 'End date must be after start date'
    }
  },
  usageLimit: {
    type: Number,
    default: null,
    min: [1, 'Usage limit must be at least 1']
  },
  perUserLimit: {
    type: Number,
    default: 1,
    min: [1, 'Per user limit must be at least 1']
  },
  usedCount: {
    type: Number,
    default: 0
  },
  usedBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users'
    },
    usedCount: {
      type: Number,
      default: 1
    },
    lastUsed: {
      type: Date,
      default: Date.now
    }
  }],
  applicableProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  applicableCategories: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  }],
  excludedProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  firstTimeOnly: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'expired'],
    default: 'active'
  },
  description: {
    type: String,
    trim: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Users',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Users'
  }
}, {
  timestamps: true
});

// Indexes for faster queries
// couponSchema.index({ code: 1 }, { unique: true });
// couponSchema.index({ status: 1 });
couponSchema.index({ startDate: 1, endDate: 1 });
couponSchema.index({ 'usedBy.user': 1 });

// Virtual for checking if coupon is expired
couponSchema.virtual('isExpired').get(function() {
  return this.endDate < new Date();
});

// Virtual for checking if coupon is active
couponSchema.virtual('isActive').get(function() {
  return this.status === 'active' && 
         this.startDate <= new Date() && 
         this.endDate >= new Date() &&
         (this.usageLimit === null || this.usedCount < this.usageLimit);
});

// Pre-save middleware to update status based on dates
couponSchema.pre('save', function(next) {
  const now = new Date();
  
  // Update status based on dates
  if (this.endDate < now) {
    this.status = 'expired';
  } else if (this.startDate > now) {
    this.status = 'inactive';
  }
  
  // Update status based on usage limit
  if (this.usageLimit !== null && this.usedCount >= this.usageLimit) {
    this.status = 'expired';
  }
  
  next();
});

// Method to check if a user can use this coupon
couponSchema.methods.canBeUsedBy = function(userId) {
  // Check if coupon is active
  if (!this.isActive) {
    return { valid: false, message: 'Coupon is not active or has expired' };
  }
  
  // Check if user has reached their limit
  const userUsage = this.usedBy.find(u => u.user.toString() === userId.toString());
  
  if (this.firstTimeOnly && userUsage) {
    return { valid: false, message: 'This coupon is for first-time use only' };
  }
  
  if (userUsage && this.perUserLimit && userUsage.usedCount >= this.perUserLimit) {
    return { valid: false, message: `You've reached the usage limit for this coupon` };
  }
  
  return { valid: true };
};

// Method to apply coupon to an order amount
couponSchema.methods.calculateDiscount = function(orderAmount) {
  // Check if order meets minimum purchase requirement
  if (orderAmount < this.minPurchase) {
    return { 
      valid: false, 
      message: `Minimum purchase amount of ₹${this.minPurchase} required` 
    };
  }
  
  let discountAmount = 0;
  
  if (this.type === 'percentage') {
    discountAmount = (orderAmount * this.value) / 100;
    
    // Apply maximum discount cap if set
    if (this.maxDiscount !== null && discountAmount > this.maxDiscount) {
      discountAmount = this.maxDiscount;
    }
  } else {
    // Fixed amount discount
    discountAmount = this.value;
    
    // Ensure discount doesn't exceed order amount
    if (discountAmount > orderAmount) {
      discountAmount = orderAmount;
    }
  }
  
  return {
    valid: true,
    discountAmount,
    finalAmount: orderAmount - discountAmount
  };
};

// Static method to find valid coupons for a user
couponSchema.statics.findValidForUser = async function(userId) {
  const now = new Date();
  
  return this.find({
    status: 'active',
    startDate: { $lte: now },
    endDate: { $gt: now },
    $or: [
      { usageLimit: null },
      { usedCount: { $lt: '$usageLimit' } }
    ],
    $or: [
      { 'usedBy.user': { $ne: userId } },
      { 
        'usedBy.user': userId,
        $expr: { $lt: ['$usedBy.usedCount', '$perUserLimit'] }
      },
      { 'usedBy': { $size: 0 } }
    ]
  }).sort({ endDate: 1 });
};

const Coupon = mongoose.models.Coupon || mongoose.model('Coupon', couponSchema);

export default Coupon;
