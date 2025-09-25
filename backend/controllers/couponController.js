import Coupon from '../models/Coupon.js';
import User from '../models/User.js';

// Create a new coupon
export const createCoupon = async (req, res) => {
  try {
    const {
      code,
      type,
      value,
      minPurchase,
      maxDiscount,
      startDate,
      endDate,
      usageLimit,
      perUserLimit,
      applicableProducts,
      applicableCategories,
      excludedProducts,
      firstTimeOnly,
      status,
      description
    } = req.body;

    // Validate coupon code format
    const formattedCode = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
    
    if (!formattedCode || formattedCode.length < 3 || formattedCode.length > 20) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code must be 3-20 uppercase alphanumeric characters'
      });
    }

    // Check if coupon code already exists
    const existingCoupon = await Coupon.findOne({ code: formattedCode });
    if (existingCoupon) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code already exists'
      });
    }

    // Create new coupon with formatted code
    const coupon = await Coupon.create({
      code: formattedCode,
      type,
      value,
      minPurchase: minPurchase || 0,
      maxDiscount: maxDiscount || null,
      startDate: startDate || new Date(),
      endDate,
      usageLimit: usageLimit || null,
      perUserLimit: perUserLimit || 1,
      applicableProducts: applicableProducts || [],
      applicableCategories: applicableCategories || [],
      excludedProducts: excludedProducts || [],
      firstTimeOnly: firstTimeOnly || false,
      status: status || 'active',
      description,
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Coupon created successfully',
      coupon
    });
  } catch (error) {
    console.error('Error creating coupon:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating coupon',
      error: error.message
    });
  }
};

// Get all coupons with filtering, sorting, and pagination
export const getCoupons = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      status,
      type,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    const query = {};

    // Add filters
    if (search) {
      query.$or = [
        { code: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (status) {
      query.status = status;
    }
    
    if (type) {
      query.type = type;
    }

    // Handle date-based filtering
    const now = new Date();
    if (req.query.active === 'true') {
      query.startDate = { $lte: now };
      query.endDate = { $gt: now };
      query.status = 'active';
    } else if (req.query.expired === 'true') {
      query.$or = [
        { endDate: { $lt: now } },
        { status: 'expired' }
      ];
    } else if (req.query.upcoming === 'true') {
      query.startDate = { $gt: now };
    }

    // Create sort object
    const sort = {};
    sort[sortBy] = order === 'asc' ? 1 : -1;

    const coupons = await Coupon.find(query)
      .populate('createdBy', 'fullName email')
      .populate('updatedBy', 'fullName email')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Coupon.countDocuments(query);

    res.json({
      success: true,
      coupons,
      total,
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Error fetching coupons:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching coupons',
      error: error.message
    });
  }
};

// Get a single coupon by ID
export const getCouponById = async (req, res) => {
  try {
    const { id } = req.params;

    const coupon = await Coupon.findById(id)
      .populate('createdBy', 'fullName email')
      .populate('updatedBy', 'fullName email')
      .populate('applicableProducts', 'name price images')
      .populate('applicableCategories', 'name')
      .populate('excludedProducts', 'name price images');

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
    }

    res.json({
      success: true,
      coupon
    });
  } catch (error) {
    console.error('Error fetching coupon:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching coupon',
      error: error.message
    });
  }
};

// Update a coupon
export const updateCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    
    // First, get the existing coupon to compare with
    const existingCoupon = await Coupon.findById(id);
    if (!existingCoupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
    }
    
    // If dates are not being changed, remove them from updateData to avoid validation issues
    // Check if the dates in the request are the same as the existing dates (accounting for format differences)
    if (updateData.startDate && updateData.endDate) {
      const requestStartDate = new Date(updateData.startDate);
      const requestEndDate = new Date(updateData.endDate);
      const existingStartDate = new Date(existingCoupon.startDate);
      const existingEndDate = new Date(existingCoupon.endDate);
      
      // Normalize dates for comparison (remove time part)
      requestStartDate.setHours(0, 0, 0, 0);
      requestEndDate.setHours(0, 0, 0, 0);
      existingStartDate.setHours(0, 0, 0, 0);
      existingEndDate.setHours(0, 0, 0, 0);
      
      // If dates are the same, remove them from the update
      if (requestStartDate.getTime() === existingStartDate.getTime() && 
          requestEndDate.getTime() === existingEndDate.getTime()) {
        delete updateData.startDate;
        delete updateData.endDate;
        console.log('Dates unchanged, removing from update data');
      }
    }
    
    // Only validate dates if they are actually being updated
    if (updateData.startDate && updateData.endDate) {
      // Parse dates and set to consistent times to avoid timezone issues
      const startDate = new Date(updateData.startDate);
      const endDate = new Date(updateData.endDate);
      
      // Set both to noon to avoid timezone issues
      startDate.setHours(12, 0, 0, 0);
      endDate.setHours(12, 0, 0, 0);
      
      // Compare only the date parts
      if (endDate.getTime() <= startDate.getTime()) {
        return res.status(400).json({
          success: false,
          message: 'End date must be after start date'
        });
      }
      
      // Update the dates in the update data
      updateData.startDate = startDate;
      updateData.endDate = endDate;
    } else if (updateData.endDate && !updateData.startDate) {
      // If only end date is provided, compare with existing start date
      const startDate = new Date(existingCoupon.startDate);
      const endDate = new Date(updateData.endDate);
      
      // Set both to noon to avoid timezone issues
      startDate.setHours(12, 0, 0, 0);
      endDate.setHours(12, 0, 0, 0);
      
      // Compare only the date parts
      if (endDate.getTime() <= startDate.getTime()) {
        return res.status(400).json({
          success: false,
          message: 'End date must be after start date'
        });
      }
      
      // Update the end date in the update data
      updateData.endDate = endDate;
    } else if (updateData.startDate && !updateData.endDate) {
      // If only start date is provided, compare with existing end date
      const startDate = new Date(updateData.startDate);
      const endDate = new Date(existingCoupon.endDate);
      
      // Set both to noon to avoid timezone issues
      startDate.setHours(12, 0, 0, 0);
      endDate.setHours(12, 0, 0, 0);
      
      // Compare only the date parts
      if (endDate.getTime() <= startDate.getTime()) {
        return res.status(400).json({
          success: false,
          message: 'End date must be after start date'
        });
      }
      
      // Update the start date in the update data
      updateData.startDate = startDate;
    }
    
    // Validate other fields as before
    if (updateData.type && !['percentage', 'fixed'].includes(updateData.type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coupon type. Must be "percentage" or "fixed"'
      });
    }
    
    if (updateData.value !== undefined) {
      if (isNaN(updateData.value) || updateData.value <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Coupon value must be greater than 0'
        });
      }
      
      // For percentage type, value cannot exceed 100
      if (updateData.type === 'percentage' || 
         (updateData.type === undefined && existingCoupon.type === 'percentage')) {
        if (updateData.value > 100) {
          return res.status(400).json({
            success: false,
            message: 'Percentage discount cannot exceed 100%'
          });
        }
      }
    }
    
    // If code is being updated, ensure it's uppercase and validate format
    if (updateData.code) {
      updateData.code = updateData.code.toUpperCase().replace(/[^A-Z0-9]/g, '');
      
      if (!/^[A-Z0-9]{3,20}$/.test(updateData.code)) {
        return res.status(400).json({
          success: false,
          message: 'Coupon code must be 3-20 uppercase alphanumeric characters'
        });
      }
      
      // Check if the new code already exists (excluding this coupon)
      const codeExists = await Coupon.findOne({ 
        code: updateData.code,
        _id: { $ne: id }
      });
      
      if (codeExists) {
        return res.status(400).json({
          success: false,
          message: 'Coupon code already exists'
        });
      }
    }
    
    // Add updatedBy field
    updateData.updatedBy = req.user._id;
    
    // Log the update data for debugging
    console.log('Update data being applied:', updateData);

    // Update the coupon
    const coupon = await Coupon.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Coupon updated successfully',
      coupon
    });
  } catch (error) {
    console.error('Error updating coupon:', error);
    
    // Improved error handling
    if (error.name === 'ValidationError') {
      // Handle Mongoose validation errors
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    } else if (error.name === 'CastError') {
      // Handle invalid ID format
      return res.status(400).json({
        success: false,
        message: 'Invalid coupon ID format'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error updating coupon',
      error: error.message
    });
  }
};

// Delete a coupon
export const deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;

    const coupon = await Coupon.findByIdAndDelete(id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
    }

    res.json({
      success: true,
      message: 'Coupon deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting coupon:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting coupon',
      error: error.message
    });
  }
};

// Validate a coupon for a user and order amount
export const validateCoupon = async (req, res) => {
  try {
    const { code, amount } = req.body;
    const userId = req.user._id;

    // Find coupon by code
    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    
    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
    }

    // Check if coupon is active
    if (!coupon.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Coupon is not active or has expired'
      });
    }

    // Check if user can use this coupon
    const userCheck = coupon.canBeUsedBy(userId);
    if (!userCheck.valid) {
      return res.status(400).json({
        success: false,
        message: userCheck.message
      });
    }

    // Calculate discount
    const discountResult = coupon.calculateDiscount(amount);
    if (!discountResult.valid) {
      return res.status(400).json({
        success: false,
        message: discountResult.message
      });
    }

    res.json({
      success: true,
      coupon: {
        _id: coupon._id,
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        minPurchase: coupon.minPurchase,
        maxDiscount: coupon.maxDiscount
      },
      discount: discountResult.discountAmount,
      finalAmount: discountResult.finalAmount
    });
  } catch (error) {
    console.error('Error validating coupon:', error);
    res.status(500).json({
      success: false,
      message: 'Error validating coupon',
      error: error.message
    });
  }
};

// Apply a coupon (mark as used)
export const applyCoupon = async (req, res) => {
  try {
    const { code, orderId } = req.body;
    const userId = req.user._id;

    // Find coupon by code
    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    
    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
    }

    // Check if coupon is active
    if (!coupon.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Coupon is not active or has expired'
      });
    }

    // Check if user can use this coupon
    const userCheck = coupon.canBeUsedBy(userId);
    if (!userCheck.valid) {
      return res.status(400).json({
        success: false,
        message: userCheck.message
      });
    }

    // Update coupon usage
    const userUsageIndex = coupon.usedBy.findIndex(u => 
      u.user.toString() === userId.toString()
    );

    if (userUsageIndex >= 0) {
      // User has used this coupon before, increment count
      coupon.usedBy[userUsageIndex].usedCount += 1;
      coupon.usedBy[userUsageIndex].lastUsed = new Date();
    } else {
      // First time user is using this coupon
      coupon.usedBy.push({
        user: userId,
        usedCount: 1,
        lastUsed: new Date()
      });
    }

    // Increment total usage count
    coupon.usedCount += 1;

    // Save the updated coupon
    await coupon.save();

    res.json({
      success: true,
      message: 'Coupon applied successfully',
      couponId: coupon._id
    });
  } catch (error) {
    console.error('Error applying coupon:', error);
    res.status(500).json({
      success: false,
      message: 'Error applying coupon',
      error: error.message
    });
  }
};

// Get valid coupons for current user
export const getUserCoupons = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Find valid coupons for this user
    const coupons = await Coupon.findValidForUser(userId);
    
    res.json({
      success: true,
      coupons: coupons.map(coupon => ({
        _id: coupon._id,
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        minPurchase: coupon.minPurchase,
        maxDiscount: coupon.maxDiscount,
        endDate: coupon.endDate,
        description: coupon.description
      }))
    });
  } catch (error) {
    console.error('Error fetching user coupons:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user coupons',
      error: error.message
    });
  }
};

// Bulk update coupon status
export const bulkUpdateCouponStatus = async (req, res) => {
  try {
    const { ids, status } = req.body;
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No coupon IDs provided'
      });
    }
    
    if (!status || !['active', 'inactive', 'expired'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }
    
    const result = await Coupon.updateMany(
      { _id: { $in: ids } },
      { 
        $set: { 
          status,
          updatedBy: req.user._id
        } 
      }
    );
    
    res.json({
      success: true,
      message: `${result.modifiedCount} coupons updated successfully`,
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    console.error('Error updating coupons in bulk:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating coupons in bulk',
      error: error.message
    });
  }
};

// Get coupon usage statistics
export const getCouponStats = async (req, res) => {
  try {
    const { id } = req.params;
    
    const coupon = await Coupon.findById(id);
    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
    }
    
    // Get user details for those who used the coupon
    const usageDetails = await Promise.all(
      coupon.usedBy.map(async (usage) => {
        const user = await User.findById(usage.user).select('fullName email');
        return {
          user: user ? {
            _id: user._id,
            fullName: user.fullName,
            email: user.email
          } : { _id: usage.user, fullName: 'Unknown', email: 'Unknown' },
          usedCount: usage.usedCount,
          lastUsed: usage.lastUsed
        };
      })
    );
    
    // Calculate usage statistics
    const stats = {
      totalUsage: coupon.usedCount,
      uniqueUsers: coupon.usedBy.length,
      usageLimit: coupon.usageLimit,
      usagePercentage: coupon.usageLimit 
        ? Math.round((coupon.usedCount / coupon.usageLimit) * 100) 
        : null,
      isActive: coupon.isActive,
      daysRemaining: coupon.endDate 
        ? Math.ceil((new Date(coupon.endDate) - new Date()) / (1000 * 60 * 60 * 24))
        : null,
      usageDetails: usageDetails
    };
    
    res.json({
      success: true,
      couponCode: coupon.code,
      stats
    });
  } catch (error) {
    console.error('Error fetching coupon statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching coupon statistics',
      error: error.message
    });
  }
};

// Export coupons data
export const exportCoupons = async (req, res) => {
  try {
    const { format = 'json' } = req.query;
    
    // Get all coupons with minimal data
    const coupons = await Coupon.find({})
      .select('code type value minPurchase maxDiscount startDate endDate status usedCount')
      .lean();
    
    if (format === 'csv') {
      // Convert to CSV format
      const fields = ['code', 'type', 'value', 'minPurchase', 'maxDiscount', 'startDate', 'endDate', 'status', 'usedCount'];
      let csv = fields.join(',') + '\n';
      
      coupons.forEach(coupon => {
        const row = fields.map(field => {
          let value = coupon[field];
          
          // Format dates
          if (field === 'startDate' || field === 'endDate') {
            value = value ? new Date(value).toISOString().split('T')[0] : '';
          }
          
          // Escape commas and quotes
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            value = `"${value.replace(/"/g, '""')}"`;
          }
          
          return value !== undefined && value !== null ? value : '';
        }).join(',');
        
        csv += row + '\n';
      });
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=coupons.csv');
      return res.send(csv);
    }
    
    // Default JSON format
    res.json({
      success: true,
      count: coupons.length,
      coupons
    });
  } catch (error) {
    console.error('Error exporting coupons:', error);
    res.status(500).json({
      success: false,
      message: 'Error exporting coupons',
      error: error.message
    });
  }
};

// Generate a random coupon code
export const generateCouponCode = async (req, res) => {
  try {
    const { prefix = '' } = req.query;
    
    // Ensure prefix is uppercase alphanumeric only
    const formattedPrefix = prefix.toUpperCase().replace(/[^A-Z0-9]/g, '');
    
    // Generate a random alphanumeric string (uppercase only)
    const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed similar looking characters
    let code = formattedPrefix;
    
    // Add random characters to reach a total length of 8-10
    const randomLength = Math.floor(Math.random() * 3) + 8; // 8-10 characters
    const charsToAdd = Math.max(0, randomLength - formattedPrefix.length);
    
    for (let i = 0; i < charsToAdd; i++) {
      code += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    
    // Check if code already exists
    const existingCoupon = await Coupon.findOne({ code });
    if (existingCoupon) {
      // If exists, recursively try again with a different code
      return generateCouponCode(req, res);
    }
    
    res.json({
      success: true,
      code
    });
  } catch (error) {
    console.error('Error generating coupon code:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating coupon code',
      error: error.message
    });
  }
};

// Check if a coupon code is valid and available
export const checkCouponAvailability = async (req, res) => {
  try {
    const { code } = req.params;
    
    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code is required'
      });
    }
    
    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    
    if (!coupon) {
      return res.json({
        success: true,
        available: true,
        message: 'Coupon code is available'
      });
    }
    
    res.json({
      success: true,
      available: false,
      message: 'Coupon code already exists'
    });
  } catch (error) {
    console.error('Error checking coupon availability:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking coupon availability',
      error: error.message
    });
  }
};
