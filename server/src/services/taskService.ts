import { prisma } from '../lib/prisma';
import { AppError } from '../utils/AppError';
import { logActivity } from './activityService';
import { Prisma } from '../generated/prisma/client';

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
  if (status) where.status = status as any;
  if (priority) where.priority = priority as any;

  if (search) {
    const conditions: Prisma.Sql[] = [
      Prisma.sql`"userId" = ${userId}::text`,
      Prisma.sql`to_tsvector('english', coalesce("title", '') || ' ' || coalesce("description", '')) @@ plainto_tsquery('english', ${search})`,
    ];
    if (status) conditions.push(Prisma.sql`"status" = ${status}::text`);
    if (priority) conditions.push(Prisma.sql`"priority" = ${priority}::text`);
    const where = Prisma.join(conditions, ' AND ');

    const [data, total] = await Promise.all([
      prisma.$queryRaw<any[]>`
        SELECT * FROM "Task"
        WHERE ${where}
        ORDER BY ts_rank(to_tsvector('english', coalesce("title", '') || ' ' || coalesce("description", '')), plainto_tsquery('english', ${search})) DESC
        LIMIT ${limit} OFFSET ${(page - 1) * limit}
      `,
      prisma.$queryRaw<any[]>`
        SELECT COUNT(*) as count FROM "Task"
        WHERE ${where}
      `,
    ]);

    const totalCount = Number(total[0]?.count || 0);
    const allowedSortFields = ['createdAt', 'updatedAt', 'title', 'dueDate', 'status', 'priority'];
    const orderField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    data.sort((a: any, b: any) => {
      const av = a[orderField], bv = b[orderField];
      if (!av && !bv) return 0;
      if (!av) return 1;
      if (!bv) return -1;
      return sortOrder === 'desc' ? (av < bv ? 1 : -1) : (av > bv ? 1 : -1);
    });

    return {
      data: data.map(parseTaskDates),
      pagination: {
        page, limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        hasNext: page < Math.ceil(totalCount / limit),
        hasPrev: page > 1,
      },
    };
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
      page, limit, total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

async function getTask(taskId: string, userId: string) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { tags: { include: { tag: true } } },
  });
  if (!task) throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');
  if (task.userId !== userId) throw new AppError(403, 'Forbidden', 'FORBIDDEN');
  return { task };
}

async function createTask(data: { title: string; description?: string; status?: string; priority?: string; dueDate?: string | null; recurring?: string; userId: string }) {
  const task = await prisma.task.create({
    data: {
      title: data.title,
      description: data.description || null,
      status: (data.status as any) || 'TODO',
      priority: (data.priority as any) || 'MEDIUM',
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      recurring: data.recurring as any || undefined,
      userId: data.userId,
    },
  });
  await logActivity(task.id, data.userId, 'task.created', `Created task "${task.title}"`);
  return { task };
}

async function updateTask(taskId: string, userId: string, data: { title?: string; description?: string | null; status?: string; priority?: string; dueDate?: string | null; recurring?: string | null }) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');
  if (existing.userId !== userId) throw new AppError(403, 'Forbidden', 'FORBIDDEN');

  const changed: string[] = [];
  if (data.title !== undefined && data.title !== existing.title) changed.push(`title to "${data.title}"`);
  if (data.status !== undefined && data.status !== existing.status) changed.push(`status to ${data.status}`);
  if (data.priority !== undefined && data.priority !== existing.priority) changed.push(`priority to ${data.priority}`);

  const updateData: any = {};
  if (data.title !== undefined) updateData.title = data.title;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.priority !== undefined) updateData.priority = data.priority;
  if (data.dueDate !== undefined) updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
  if (data.recurring !== undefined) updateData.recurring = data.recurring;

  const task = await prisma.task.update({ where: { id: taskId }, data: updateData });

  if (changed.length > 0) {
    await logActivity(taskId, userId, 'task.updated', `Changed ${changed.join(', ')}`);
  }
  return { task };
}

async function deleteTask(taskId: string, userId: string) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');
  if (existing.userId !== userId) throw new AppError(403, 'Forbidden', 'FORBIDDEN');
  await logActivity(taskId, userId, 'task.deleted', `Deleted task "${existing.title}"`);
  await prisma.task.delete({ where: { id: taskId } });
}

async function batchUpdateTasks(ids: string[], userId: string, status?: string) {
  const tasks = await prisma.task.findMany({ where: { id: { in: ids }, userId } });
  if (tasks.length !== ids.length) throw new AppError(403, 'Some tasks not found', 'FORBIDDEN');
  const data: any = {};
  if (status) data.status = status;
  await prisma.task.updateMany({ where: { id: { in: ids } }, data });
  for (const t of tasks) {
    await logActivity(t.id, userId, 'task.batch', status ? `Status changed to ${status}` : 'Batch updated');
  }
  return { count: ids.length };
}

async function batchDeleteTasks(ids: string[], userId: string) {
  const tasks = await prisma.task.findMany({ where: { id: { in: ids }, userId } });
  if (tasks.length !== ids.length) throw new AppError(403, 'Some tasks not found', 'FORBIDDEN');
  await prisma.task.deleteMany({ where: { id: { in: ids } } });
}

async function reorderTasks(orders: { id: string; sortOrder: number }[], userId: string) {
  const ids = orders.map((o) => o.id);
  const tasks = await prisma.task.findMany({ where: { id: { in: ids }, userId } });
  if (tasks.length !== ids.length) throw new AppError(403, 'Some tasks not found', 'FORBIDDEN');
  await Promise.all(orders.map((o) => prisma.task.update({ where: { id: o.id }, data: { sortOrder: o.sortOrder } })));
}

const RECUR_OFFSETS: Record<string, (d: Date) => Date> = {
  DAILY: (d) => { const n = new Date(d); n.setDate(n.getDate() + 1); return n; },
  WEEKLY: (d) => { const n = new Date(d); n.setDate(n.getDate() + 7); return n; },
  MONTHLY: (d) => { const n = new Date(d); n.setMonth(n.getMonth() + 1); return n; },
};

async function generateNextRecurring(taskId: string, userId: string) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task || task.userId !== userId) throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');
  if (!task.recurring) throw new AppError(400, 'Task is not recurring', 'NOT_RECURRING');
  const nextDue = RECUR_OFFSETS[task.recurring](task.recurringNext || task.dueDate || new Date());
  const newTask = await prisma.task.create({
    data: {
      title: task.title, description: task.description, priority: task.priority,
      recurring: task.recurring, recurringNext: nextDue, sortOrder: task.sortOrder, userId: task.userId,
    },
  });
  await logActivity(newTask.id, userId, 'task.recurring', `Recurring task created from "${task.title}"`);
  return { task: newTask };
}

function parseTaskDates(row: any) {
  return {
    ...row,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
    dueDate: row.dueDate ? new Date(row.dueDate) : null,
    recurringNext: row.recurringNext ? new Date(row.recurringNext) : null,
  };
}

export const taskService = {
  list: listTasks,
  get: getTask,
  create: createTask,
  update: updateTask,
  delete: deleteTask,
  batchUpdate: batchUpdateTasks,
  batchDelete: batchDeleteTasks,
  reorder: reorderTasks,
  generateNextRecurring,
};
