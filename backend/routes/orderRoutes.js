import express from 'express';
import multer from 'multer';
import { 
  createOrder,
  getOrders,
  getUserOrders,
  getOrderById,
  getOrderByNumber,
  updateOrderStatus,
  cancelOrder,
  generateInvoice,
  updatePaymentStatus,
  processRefund,
  getOrderStats,
  exportOrders,
  addOrderNote,
  deleteOrderNote,
  addTrackingInfo,
  getRecentOrders,
  bulkUpdateOrderStatus
} from '../controllers/orderController.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Protect all routes with authentication
router.use(authenticateToken);

// Customer routes
router.post('/', createOrder);
router.get('/user', getUserOrders);
router.get('/user/:id', getOrderById);
router.get('/number/:orderNumber', getOrderByNumber);
router.post('/:id/cancel', cancelOrder);
router.get('/:id/invoice', generateInvoice);

// Admin-only routes
router.get('/', isAdmin, getOrders);
router.get('/export', isAdmin, exportOrders);
router.get('/stats', isAdmin, getOrderStats);
router.get('/recent', isAdmin, getRecentOrders);
router.put('/:id/status', isAdmin, updateOrderStatus);
router.put('/:id/payment', isAdmin, updatePaymentStatus);
router.post('/:id/refund', isAdmin, processRefund);
router.post('/:id/notes', isAdmin, addOrderNote);
router.delete('/:id/notes/:noteId', isAdmin, deleteOrderNote);
router.post('/:id/tracking', isAdmin, addTrackingInfo);
router.post('/bulk-update-status', isAdmin, bulkUpdateOrderStatus);

export default router;