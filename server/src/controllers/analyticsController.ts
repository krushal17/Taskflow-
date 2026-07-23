import { Response } from 'express';
import { prisma } from '../lib/prisma';
import type { AuthenticatedRequest } from '../middleware/authenticate';

export const overview = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;

  const [statusDist, priorityDist, total, completed, overdue] = await Promise.all([
    prisma.task.groupBy({ by: ['status'], where: { userId }, _count: true }),
    prisma.task.groupBy({ by: ['priority'], where: { userId }, _count: true }),
    prisma.task.count({ where: { userId } }),
    prisma.task.count({ where: { userId, status: 'DONE' } }),
    prisma.task.count({ where: { userId, status: { not: 'DONE' }, dueDate: { lt: new Date() } } }),
  ]);

  const trend = await prisma.task.findMany({
    where: { userId },
    select: { createdAt: true },
    orderBy: { createdAt: 'asc' },
  });

  const dailyCounts: Record<string, number> = {};
  for (const t of trend) {
    const day = t.createdAt.toISOString().split('T')[0];
    dailyCounts[day] = (dailyCounts[day] || 0) + 1;
  }

  res.json({
    total,
    completed,
    completedRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    overdue,
    statusDistribution: statusDist.map((s) => ({ status: s.status, count: s._count })),
    priorityDistribution: priorityDist.map((p) => ({ priority: p.priority, count: p._count })),
    dailyTrend: Object.entries(dailyCounts).map(([date, count]) => ({ date, count })),
  });
};

export const upcomingDue = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const now = new Date();
  const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const tasks = await prisma.task.findMany({
    where: { userId, status: { not: 'DONE' }, dueDate: { gte: now, lte: weekLater } },
    orderBy: { dueDate: 'asc' },
    take: 20,
  });
  res.json(tasks);
};
