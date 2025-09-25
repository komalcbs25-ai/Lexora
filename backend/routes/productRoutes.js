import express from 'express';
import multer from 'multer';
import { 
  createProduct, 
  getProducts, 
  getProductById, 
  updateProduct, 
  deleteProduct,
  bulkUpdateProductStatus,
  getProductInventory,
  updateProductInventory,
  exportProducts,
  getProductStats,
  getPublicProductById  // Add this new controller function
} from '../controllers/productController.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Multer configuration for handling file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, '/tmp');  // Temporary storage before uploading to Cloudinary
  },
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage,
  limits: {
    fileSize: 1024 * 1024 * 5 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Not an image! Please upload an image.'), false);
    }
  }
});

// Configure multer for multiple file fields
const productUpload = upload.fields([
  { name: 'featuredImage', maxCount: 1 },
  { name: 'gallery', maxCount: 10 },
  { name: 'variantImages', maxCount: 30 }
]);

// Public routes (no authentication required)
router.get('/public/:id', getPublicProductById);

// Protect all routes below with authentication
router.use(authenticateToken);

// Public routes (accessible to authenticated users)
router.get('/', getProducts);
router.get('/:id', getProductById);

// Admin-only routes
router.use(isAdmin);

// Product CRUD operations
router.post('/', productUpload, createProduct);
router.put('/:id', productUpload, updateProduct);
router.delete('/:id', deleteProduct);

// Bulk operations
router.post('/bulk-update-status', bulkUpdateProductStatus);

// Inventory management
router.get('/inventory/status', getProductInventory);
router.post('/inventory/update', updateProductInventory);

// Export
router.get('/export/data', exportProducts);

// Statistics
router.get('/stats/dashboard', getProductStats);

export default router;
