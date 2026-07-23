import { Response } from 'express';
import { taskService } from '../services/taskService';
import type { AuthenticatedRequest } from '../middleware/authenticate';

export const list = async (req: AuthenticatedRequest, res: Response) => {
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
};

export const get = async (req: AuthenticatedRequest, res: Response) => {
  const taskId = req.params.id as string;
  const result = await taskService.get(taskId, req.userId!);
  res.status(200).json(result);
};

export const create = async (req: AuthenticatedRequest, res: Response) => {
  const result = await taskService.create({ ...req.body, userId: req.userId! });
  res.status(201).json(result);
};

export const update = async (req: AuthenticatedRequest, res: Response) => {
  const taskId = req.params.id as string;
  const result = await taskService.update(taskId, req.userId!, req.body);
  res.status(200).json(result);
};

export const remove = async (req: AuthenticatedRequest, res: Response) => {
  const taskId = req.params.id as string;
  await taskService.delete(taskId, req.userId!);
  res.status(204).send();
};

export const batchUpdate = async (req: AuthenticatedRequest, res: Response) => {
  const { ids, status } = req.body as { ids: string[]; status?: string };
  if (!Array.isArray(ids) || ids.length === 0) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'ids must be a non-empty array' } });
    return;
  }
  const result = await taskService.batchUpdate(ids, req.userId!, status);
  res.status(200).json(result);
};

export const batchDelete = async (req: AuthenticatedRequest, res: Response) => {
  const { ids } = req.body as { ids: string[] };
  if (!Array.isArray(ids) || ids.length === 0) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'ids must be a non-empty array' } });
    return;
  }
  await taskService.batchDelete(ids, req.userId!);
  res.status(204).send();
};

export const reorder = async (req: AuthenticatedRequest, res: Response) => {
  const { orders } = req.body as { orders: { id: string; sortOrder: number }[] };
  if (!Array.isArray(orders)) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'orders must be an array' } });
    return;
  }
  await taskService.reorder(orders, req.userId!);
  res.status(200).json({ success: true });
};

export const generateRecurring = async (req: AuthenticatedRequest, res: Response) => {
  const taskId = req.params.id as string;
  const task = await taskService.generateNextRecurring(taskId, req.userId!);
  res.status(201).json(task);
};
