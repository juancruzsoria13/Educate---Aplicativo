import express from 'express';
import * as userController from './user_controller.js';
import { authenticate, authorize } from '../auth/auth_middleware.js';

const router = express.Router();

// Todas las rutas de usuarios requieren autenticación
router.use(authenticate);

// Rutas de usuarios
router.post('/', authorize('admin', 'teacher'), userController.createUser);  // admin y teacher pueden crear
router.get('/', authorize('admin', 'teacher'), userController.getAllUsers);
router.get('/:id', userController.getUserById);
router.put('/:id', userController.updateUser);
router.delete('/:id', authorize('admin', 'teacher'), userController.deleteUser); // restricciones en el controlador

export default router;