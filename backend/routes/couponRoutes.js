import express from 'express';
import { 
  createCoupon, 
  getCoupons, 
  getCouponById, 
  updateCoupon, 
  deleteCoupon,
  validateCoupon,
  applyCoupon,
  getUserCoupons,
  bulkUpdateCouponStatus,
  getCouponStats,
  exportCoupons,
  generateCouponCode,
  checkCouponAvailability
} from '../controllers/couponController.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/check/:code', checkCouponAvailability);

// Protected routes (require authentication)
router.use(authenticateToken);

// User coupon routes
router.post('/validate', validateCoupon);
router.post('/apply', applyCoupon);
router.get('/user', getUserCoupons);

// Admin-only routes
router.use(isAdmin);

// CRUD operations - admin only
router.post('/', createCoupon);
router.get('/', getCoupons);
router.get('/export', exportCoupons);
router.get('/generate', generateCouponCode);
router.get('/:id', getCouponById);
router.get('/:id/stats', getCouponStats);
router.put('/:id', updateCoupon);
router.delete('/:id', deleteCoupon);
router.post('/bulk-update', bulkUpdateCouponStatus);

export default router;