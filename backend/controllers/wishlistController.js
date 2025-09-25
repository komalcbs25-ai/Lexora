import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import mongoose from 'mongoose';

// Get wishlist items
export const getWishlist = async (req, res) => {
  try {
    // Find wishlist for current user
    let wishlist = await Wishlist.findOne({ user: req.user._id })
      .populate({
        path: 'items.product',
        select: 'name price images category'
      });
    
    // If no wishlist exists, create an empty one
    if (!wishlist) {
      wishlist = new Wishlist({
        user: req.user._id,
        items: []
      });
      await wishlist.save();
    }
    
    res.json({
      success: true,
      items: wishlist.items
    });
  } catch (error) {
    console.error('Get wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch wishlist items',
      error: error.message
    });
  }
};

// Add item to wishlist
export const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;
    
    // Validate product ID
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      });
    }
    
    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    // Find wishlist for current user
    let wishlist = await Wishlist.findOne({ user: req.user._id });
    
    // If no wishlist exists, create a new one
    if (!wishlist) {
      wishlist = new Wishlist({
        user: req.user._id,
        items: []
      });
    }
    
    // Check if product already exists in wishlist
    const existingItem = wishlist.items.find(
      item => item.product.toString() === productId
    );
    
    if (!existingItem) {
      // Add product to wishlist if it doesn't exist
      wishlist.items.push({
        product: productId
      });
      
      await wishlist.save();
    }
    
    // Populate product details for response
    await wishlist.populate({
      path: 'items.product',
      select: 'name price images category'
    });
    
    res.status(200).json({
      success: true,
      message: 'Item added to wishlist',
      items: wishlist.items
    });
  } catch (error) {
    console.error('Add to wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add item to wishlist',
      error: error.message
    });
  }
};

// Remove item from wishlist
export const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;
    
    // Find wishlist for current user
    const wishlist = await Wishlist.findOne({ user: req.user._id });
    
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'Wishlist not found'
      });
    }
    
    // Remove item from wishlist
    wishlist.items = wishlist.items.filter(
      item => item.product.toString() !== productId
    );
    
    await wishlist.save();
    
    res.json({
      success: true,
      message: 'Item removed from wishlist',
      items: wishlist.items
    });
  } catch (error) {
    console.error('Remove from wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove item from wishlist',
      error: error.message
    });
  }
};

// Clear wishlist
export const clearWishlist = async (req, res) => {
  try {
    // Find wishlist for current user
    const wishlist = await Wishlist.findOne({ user: req.user._id });
    
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'Wishlist not found'
      });
    }
    
    // Clear items
    wishlist.items = [];
    await wishlist.save();
    
    res.json({
      success: true,
      message: 'Wishlist cleared'
    });
  } catch (error) {
    console.error('Clear wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear wishlist',
      error: error.message
    });
  }
};

// Check if a product is in the user's wishlist
export const checkWishlistItem = async (req, res) => {
  try {
    const userId = req.user._id;
    const productId = req.params.productId;
    
    const wishlist = await Wishlist.findOne({ user: userId });
    
    if (!wishlist) {
      return res.json({
        success: true,
        isInWishlist: false
      });
    }
    
    const isInWishlist = wishlist.items.some(item => 
      item.product.toString() === productId
    );
    
    res.json({
      success: true,
      isInWishlist
    });
  } catch (error) {
    console.error('Error checking wishlist item:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking wishlist item'
    });
  }
};
