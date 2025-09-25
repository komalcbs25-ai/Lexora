
import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { 
  getCart, 
  addToCart, 
  updateCartItemQuantity, 
  removeCartItem, 
  clearCart 
} from '../controllers/cartController.js';

const router = express.Router();

// Get cart items
router.get('/', authenticateToken, getCart);

// Add item to cart
router.post('/add', authenticateToken, addToCart);

// Update item quantity
router.put('/update-quantity', authenticateToken, updateCartItemQuantity);

// Remove item from cart
router.delete('/item/:itemId', authenticateToken, removeCartItem);

// Clear cart
router.delete('/clear', authenticateToken, clearCart);

export default router;

