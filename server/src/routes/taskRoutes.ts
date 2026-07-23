import { Router } from 'express';
import * as taskController from '../controllers/taskController';
import { authenticate } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { createTaskSchema, updateTaskSchema } from '../validators/task';
import { batchStatusSchema, batchDeleteSchema, reorderSchema } from '../validators/taskBatch';

const router = Router();

router.use(authenticate);

router.get('/', taskController.list);
router.post('/', validate(createTaskSchema), taskController.create);
router.get('/:id', taskController.get);
router.put('/:id', validate(updateTaskSchema), taskController.update);
router.delete('/:id', taskController.remove);
router.post('/batch/status', validate(batchStatusSchema), taskController.batchUpdate);
router.post('/batch/delete', validate(batchDeleteSchema), taskController.batchDelete);
router.put('/reorder', validate(reorderSchema), taskController.reorder);
router.post('/:id/recurring', taskController.generateRecurring);

export default router;
