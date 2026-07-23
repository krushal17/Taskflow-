import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/AppError';
import type { AuthenticatedRequest } from '../middleware/authenticate';

export const listForTask = async (req: AuthenticatedRequest, res: Response) => {
  const taskId = req.params.taskId as string;
  const comments = await prisma.comment.findMany({
    where: { taskId, task: { userId: req.userId! } },
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: 'asc' },
  });
  res.json(comments);
};

export const create = async (req: AuthenticatedRequest, res: Response) => {
  const taskId = req.params.taskId as string;
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task || task.userId !== req.userId!) throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');
  const comment = await prisma.comment.create({
    data: { content: req.body.content, taskId, userId: req.userId! },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
  res.status(201).json(comment);
};

export const remove = async (req: AuthenticatedRequest, res: Response) => {
  const comment = await prisma.comment.findUnique({ where: { id: req.params.id as string } });
  if (!comment || comment.userId !== req.userId!) throw new AppError(403, 'Forbidden', 'FORBIDDEN');
  await prisma.comment.delete({ where: { id: req.params.id as string } });
  res.status(204).send();
};
