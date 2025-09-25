import express from 'express';
import multer from 'multer';
import { createBrand, getBrands, updateBrand, deleteBrand } from '../controllers/brandController.js';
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

// Protect all routes with authentication and admin middleware
router.use(authenticateToken, isAdmin);

// Brand routes
router.post('/', upload.single('logo'), createBrand);
router.get('/', getBrands);
router.put('/:id', upload.single('logo'), updateBrand);
router.delete('/:id', deleteBrand);

export default router;