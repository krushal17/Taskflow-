import { Router } from 'express';
import * as depController from '../controllers/taskDependencyController';
import { authenticate } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { createDependencySchema } from '../validators/dependency';

const router = Router();
router.use(authenticate);
router.get('/:taskId', depController.listForTask);
router.post('/', validate(createDependencySchema), depController.create);
router.delete('/:id', depController.remove);

export default router;
