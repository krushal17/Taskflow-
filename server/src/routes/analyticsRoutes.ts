import { Router } from 'express';
import * as analyticsController from '../controllers/analyticsController';
import { authenticate } from '../middleware/authenticate';

const router = Router();
router.use(authenticate);
router.get('/overview', analyticsController.overview);
router.get('/upcoming', analyticsController.upcomingDue);

export default router;
