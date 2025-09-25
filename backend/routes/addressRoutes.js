import express from 'express';
import { 
  createAddress, 
  getUserAddresses, 
  getAddressById, 
  updateAddress, 
  setDefaultAddress, 
  deleteAddress,
  getDefaultAddress
} from '../controllers/addressController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Protect all routes with authentication
router.use(authenticateToken);

// Address routes
router.post('/', createAddress);
router.get('/', getUserAddresses);
router.get('/default', getDefaultAddress);
router.get('/:id', getAddressById);
router.put('/:id', updateAddress);
router.patch('/:id/default', setDefaultAddress);
router.delete('/:id', deleteAddress);

export default router;