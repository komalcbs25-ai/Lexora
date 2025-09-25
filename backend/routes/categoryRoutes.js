import express from 'express';
import multer from 'multer';
import { createCategory, getCategories, updateCategory, deleteCategory, getCategoryById } from '../controllers/categoryController.js';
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
    if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/jpg' || file.mimetype === 'image/png') {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, JPEG and PNG image files are allowed'), false);
    }
  }
});

// Protect all routes with authentication and admin middleware
router.use(authenticateToken, isAdmin);

// Category routes
router.post('/', upload.single('image'), createCategory);
router.get('/', getCategories);
router.get('/:id', getCategoryById);
router.put('/:id', upload.single('image'), updateCategory);
router.delete('/:id', deleteCategory);

export default router;