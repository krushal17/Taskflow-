import { Router } from 'express';
import * as commentController from '../controllers/commentController';
import { authenticate } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { createCommentSchema } from '../validators/comment';

const router = Router();
router.use(authenticate);
router.get('/:taskId', commentController.listForTask);
router.post('/:taskId', validate(createCommentSchema), commentController.create);
router.delete('/:id', commentController.remove);

export default router;
