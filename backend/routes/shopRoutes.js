import express from 'express';
import { 
  getShopData,
  getFeaturedCollections
} from '../controllers/shopController.js';

const router = express.Router();

// Public routes - no authentication required
router.get('/products', getShopData);
router.get('/featured-collections', getFeaturedCollections);

export default router;