import Address from '../models/Address.js';
import mongoose from 'mongoose';

// Create a new address
export const createAddress = async (req, res) => {
  try {
    const {
      addressType,
      isDefault,
      fullName,
      phoneNumber,
      alternatePhone,
      addressLine1,
      addressLine2,
      landmark,
      city,
      state,
      pincode,
      country
    } = req.body;

    // Create new address
    const address = await Address.create({
      user: req.user._id,
      addressType: addressType || 'home',
      isDefault: isDefault || false,
      fullName,
      phoneNumber,
      alternatePhone,
      addressLine1,
      addressLine2,
      landmark,
      city,
      state,
      pincode,
      country: country || 'India'
    });

    res.status(201).json({
      success: true,
      message: 'Address added successfully',
      address
    });
  } catch (error) {
    console.error('Error creating address:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding address',
      error: error.message
    });
  }
};

// Get all addresses for the current user
export const getUserAddresses = async (req, res) => {
  try {
    const addresses = await Address.findByUser(req.user._id);

    res.json({
      success: true,
      addresses,
      count: addresses.length
    });
  } catch (error) {
    console.error('Error fetching addresses:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching addresses',
      error: error.message
    });
  }
};

// Get a single address by ID
export const getAddressById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid address ID'
      });
    }

    const address = await Address.findOne({
      _id: id,
      user: req.user._id,
      isActive: true
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    res.json({
      success: true,
      address
    });
  } catch (error) {
    console.error('Error fetching address:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching address',
      error: error.message
    });
  }
};

// Update an address
export const updateAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      addressType,
      isDefault,
      fullName,
      phoneNumber,
      alternatePhone,
      addressLine1,
      addressLine2,
      landmark,
      city,
      state,
      pincode,
      country
    } = req.body;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid address ID'
      });
    }

    // Find address and verify ownership
    const address = await Address.findOne({
      _id: id,
      user: req.user._id,
      isActive: true
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    // Update address fields
    const updatedAddress = await Address.findByIdAndUpdate(
      id,
      {
        addressType: addressType || address.addressType,
        isDefault: isDefault !== undefined ? isDefault : address.isDefault,
        fullName: fullName || address.fullName,
        phoneNumber: phoneNumber || address.phoneNumber,
        alternatePhone: alternatePhone || address.alternatePhone,
        addressLine1: addressLine1 || address.addressLine1,
        addressLine2: addressLine2 || address.addressLine2,
        landmark: landmark || address.landmark,
        city: city || address.city,
        state: state || address.state,
        pincode: pincode || address.pincode,
        country: country || address.country,
        updatedAt: Date.now()
      },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Address updated successfully',
      address: updatedAddress
    });
  } catch (error) {
    console.error('Error updating address:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating address',
      error: error.message
    });
  }
};

// Set an address as default
export const setDefaultAddress = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid address ID'
      });
    }

    // Find address and verify ownership
    const address = await Address.findOne({
      _id: id,
      user: req.user._id,
      isActive: true
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    // Set as default (pre-save middleware will handle unsetting other defaults)
    address.isDefault = true;
    await address.save();

    res.json({
      success: true,
      message: 'Default address updated successfully',
      address
    });
  } catch (error) {
    console.error('Error setting default address:', error);
    res.status(500).json({
      success: false,
      message: 'Error setting default address',
      error: error.message
    });
  }
};

// Delete an address (soft delete)
export const deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid address ID'
      });
    }

    // Find address and verify ownership
    const address = await Address.findOne({
      _id: id,
      user: req.user._id,
      isActive: true
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    // Soft delete by setting isActive to false
    address.isActive = false;
    await address.save();

    // If deleted address was default, set another address as default
    if (address.isDefault) {
      const nextAddress = await Address.findOne({
        user: req.user._id,
        isActive: true,
        _id: { $ne: id }
      });

      if (nextAddress) {
        nextAddress.isDefault = true;
        await nextAddress.save();
      }
    }

    res.json({
      success: true,
      message: 'Address deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting address:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting address',
      error: error.message
    });
  }
};

// Get default address for the current user
export const getDefaultAddress = async (req, res) => {
  try {
    const address = await Address.findDefaultByUser(req.user._id);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'No default address found'
      });
    }

    res.json({
      success: true,
      address
    });
  } catch (error) {
    console.error('Error fetching default address:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching default address',
      error: error.message
    });
  }
};