import { prisma } from '../lib/prisma';

export async function logActivity(taskId: string, userId: string, action: string, details?: string) {
  return prisma.activity.create({ data: { taskId, userId, action, details } });
}

export async function getActivitiesForTask(taskId: string, userId: string) {
  return prisma.activity.findMany({
    where: { taskId, task: { userId } },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
}
