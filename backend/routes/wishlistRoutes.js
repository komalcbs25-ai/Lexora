import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { 
  getWishlist, 
  addToWishlist, 
  removeFromWishlist, 
  clearWishlist,
  checkWishlistItem  // Add this new controller function
} from '../controllers/wishlistController.js';

const router = express.Router();

// Get wishlist items
router.get('/', authenticateToken, getWishlist);

// Check if product is in wishlist
router.get('/check/:productId', authenticateToken, checkWishlistItem);

// Add item to wishlist
router.post('/add', authenticateToken, addToWishlist);

// Remove item from wishlist
router.delete('/item/:productId', authenticateToken, removeFromWishlist);

// Clear wishlist
router.delete('/clear', authenticateToken, clearWishlist);

export default router;
