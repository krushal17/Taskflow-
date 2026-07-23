import { Router } from 'express';
import * as activityController from '../controllers/activityController';
import { authenticate } from '../middleware/authenticate';

const router = Router();
router.use(authenticate);
router.get('/:taskId', activityController.listForTask);

export default router;
