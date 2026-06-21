import { Router } from 'express';
import * as loginController from './login_controller.js';
import { registerPublic } from '../users/user_controller.js';

const router = Router();

router.post('/login', loginController.login);
router.post('/register', registerPublic);

export default router;
