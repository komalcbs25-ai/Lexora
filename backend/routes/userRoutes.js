import express from 'express';
import { getUsers, deleteUser, updateUser, updateUserRole } from '../controllers/userController.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Protect all routes with authentication and admin middleware
router.use(authenticateToken, isAdmin);

// User management routes
router.get('/', getUsers);
router.delete('/:id', deleteUser);
router.put('/:id', updateUser);
router.patch('/:id/role', updateUserRole);

export default router;
