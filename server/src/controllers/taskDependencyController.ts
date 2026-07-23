import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/AppError';
import type { AuthenticatedRequest } from '../middleware/authenticate';

export const listForTask = async (req: AuthenticatedRequest, res: Response) => {
  const taskId = req.params.taskId as string;
  const deps = await prisma.taskDependency.findMany({
    where: { taskId, task: { userId: req.userId! } },
    include: { dependsOn: { select: { id: true, title: true, status: true } } },
  });
  res.json(deps);
};

export const create = async (req: AuthenticatedRequest, res: Response) => {
  const { taskId, dependsOnId } = req.body;
  const [task, depTask] = await Promise.all([
    prisma.task.findUnique({ where: { id: taskId } }),
    prisma.task.findUnique({ where: { id: dependsOnId } }),
  ]);
  if (!task || task.userId !== req.userId!) throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');
  if (!depTask || depTask.userId !== req.userId!) throw new AppError(404, 'Dependency task not found', 'TASK_NOT_FOUND');
  if (taskId === dependsOnId) throw new AppError(400, 'Task cannot depend on itself', 'VALIDATION_ERROR');
  const dep = await prisma.taskDependency.create({ data: { taskId, dependsOnId } });
  res.status(201).json(dep);
};

export const remove = async (req: AuthenticatedRequest, res: Response) => {
  const depId = req.params.id as string;
  const dep = await prisma.taskDependency.findUnique({ where: { id: depId } });
  if (!dep) throw new AppError(404, 'Dependency not found', 'NOT_FOUND');
  const task = await prisma.task.findUnique({ where: { id: dep.taskId } });
  if (!task || task.userId !== req.userId!) throw new AppError(403, 'Forbidden', 'FORBIDDEN');
  await prisma.taskDependency.delete({ where: { id: depId } });
  res.status(204).send();
};
