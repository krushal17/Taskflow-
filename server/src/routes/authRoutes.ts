import { Router } from 'express';
import * as authController from '../controllers/authController';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/authenticate';
import { rateLimiter } from '../middleware/rateLimiter';
import { registerSchema, loginSchema } from '../validators/auth';

const router = Router();

router.post('/register', rateLimiter, validate(registerSchema), authController.register);
router.post('/login', rateLimiter, validate(loginSchema), authController.login);
router.post('/refresh', rateLimiter, authController.refresh);
router.post('/logout', authController.logout);
router.get('/me', authenticate, authController.getMe);

export default router;
