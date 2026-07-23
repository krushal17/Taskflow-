import { Response, NextFunction } from 'express';
import { taskService } from '../services/taskService';
import { asyncHandler } from '../utils/asyncHandler';
import type { AuthRequest } from '../middleware/authenticate';

export const list = asyncHandler(async (req: AuthRequest, res: Response, _next: NextFunction) => {
  const query = req.query as any;
  const page = query.page as string | undefined;
  const limit = query.limit as string | undefined;
  const status = query.status as string | undefined;
  const priority = query.priority as string | undefined;
  const search = query.search as string | undefined;
  const sortBy = query.sortBy as string | undefined;
  const sortOrder = query.sortOrder as 'asc' | 'desc' | undefined;

  const result = await taskService.list({
    userId: req.userId!,
    page: page ? parseInt(page, 10) : undefined,
    limit: limit ? parseInt(limit, 10) : undefined,
    status,
    priority,
    search,
    sortBy,
    sortOrder,
  });

  res.status(200).json(result);
});

export const get = asyncHandler(async (req: AuthRequest, res: Response, _next: NextFunction) => {
  const taskId = req.params.id as string;
  const result = await taskService.get(taskId, req.userId!);
  res.status(200).json(result);
});

export const create = asyncHandler(async (req: AuthRequest, res: Response, _next: NextFunction) => {
  const result = await taskService.create({ ...req.body, userId: req.userId! });
  res.status(201).json(result);
});

export const update = asyncHandler(async (req: AuthRequest, res: Response, _next: NextFunction) => {
  const taskId = req.params.id as string;
  const result = await taskService.update(taskId, req.userId!, req.body);
  res.status(200).json(result);
});

export const remove = asyncHandler(async (req: AuthRequest, res: Response, _next: NextFunction) => {
  const taskId = req.params.id as string;
  await taskService.delete(taskId, req.userId!);
  res.status(204).send();
});
