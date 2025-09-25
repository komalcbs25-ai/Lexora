
import express from 'express';
import multer from 'multer';
import { 
  createSubCategory, 
  getSubCategories, 
  getSubCategoryById, 
  updateSubCategory, 
  deleteSubCategory 
} from '../Controllers/subCategoryController.js';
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

// Subcategory routes
router.post('/', upload.single('image'), createSubCategory);
router.get('/', getSubCategories);
router.get('/:id', getSubCategoryById);
router.put('/:id', upload.single('image'), updateSubCategory);
router.delete('/:id', deleteSubCategory);

export default router;

