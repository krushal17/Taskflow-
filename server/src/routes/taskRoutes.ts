import { Router } from 'express';
import * as taskController from '../controllers/taskController';
import { authenticate } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { createTaskSchema, updateTaskSchema } from '../validators/task';

const router = Router();

router.use(authenticate);

router.get('/', taskController.list);
router.post('/', validate(createTaskSchema), taskController.create);
router.get('/:id', taskController.get);
router.put('/:id', validate(updateTaskSchema), taskController.update);
router.delete('/:id', taskController.remove);

export default router;
