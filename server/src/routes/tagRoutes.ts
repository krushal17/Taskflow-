import { Router } from 'express';
import * as tagController from '../controllers/tagController';
import { authenticate } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { createTagSchema } from '../validators/tag';

const router = Router();
router.use(authenticate);
router.get('/', tagController.list);
router.post('/', validate(createTagSchema), tagController.create);
router.delete('/:id', tagController.remove);

export default router;
