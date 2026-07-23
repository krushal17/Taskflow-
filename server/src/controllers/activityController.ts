import { Response } from 'express';
import { getActivitiesForTask } from '../services/activityService';
import type { AuthenticatedRequest } from '../middleware/authenticate';

export const listForTask = async (req: AuthenticatedRequest, res: Response) => {
  const taskId = req.params.taskId as string;
  const activities = await getActivitiesForTask(taskId, req.userId!);
  res.json(activities);
};
