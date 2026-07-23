import { prisma } from '../lib/prisma';
import { AppError } from '../utils/AppError';
import type { Prisma } from '../generated/prisma/client';

interface TaskQueryParams {
  userId: string;
  page?: number;
  limit?: number;
  status?: string;
  priority?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

async function listTasks(params: TaskQueryParams) {
  const { userId, page = 1, limit = 10, status, priority, search, sortBy = 'createdAt', sortOrder = 'desc' } = params;

  const where: Prisma.TaskWhereInput = { userId };

  if (status) {
    where.status = status as any;
  }

  if (priority) {
    where.priority = priority as any;
  }

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  const allowedSortFields = ['createdAt', 'updatedAt', 'title', 'dueDate', 'status', 'priority'];
  const orderField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';

  const [data, total] = await Promise.all([
    prisma.task.findMany({
      where,
      orderBy: { [orderField]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.task.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

async function getTask(taskId: string, userId: string) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');
  }
  if (task.userId !== userId) {
    throw new AppError(403, 'Not authorized to access this task', 'FORBIDDEN');
  }
  return { task };
}

async function createTask(data: {
  title: string;
  description?: string;
  status?: string;
  priority?: string;
  dueDate?: string | null;
  userId: string;
}) {
  const task = await prisma.task.create({
    data: {
      title: data.title,
      description: data.description || null,
      status: (data.status as any) || 'TODO',
      priority: (data.priority as any) || 'MEDIUM',
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      userId: data.userId,
    },
  });

  return { task };
}

async function updateTask(
  taskId: string,
  userId: string,
  data: {
    title?: string;
    description?: string | null;
    status?: string;
    priority?: string;
    dueDate?: string | null;
  },
) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) {
    throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');
  }
  if (existing.userId !== userId) {
    throw new AppError(403, 'Not authorized to update this task', 'FORBIDDEN');
  }

  const updateData: any = {};
  if (data.title !== undefined) updateData.title = data.title;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.priority !== undefined) updateData.priority = data.priority;
  if (data.dueDate !== undefined) updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;

  const task = await prisma.task.update({
    where: { id: taskId },
    data: updateData,
  });

  return { task };
}

async function deleteTask(taskId: string, userId: string) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) {
    throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');
  }
  if (existing.userId !== userId) {
    throw new AppError(403, 'Not authorized to delete this task', 'FORBIDDEN');
  }

  await prisma.task.delete({ where: { id: taskId } });
}

export const taskService = {
  list: listTasks,
  get: getTask,
  create: createTask,
  update: updateTask,
  delete: deleteTask,
};
