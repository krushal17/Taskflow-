import { api } from './api';
import type { Task, PaginatedResponse } from '../types';

export interface TaskFilters {
  page?: number;
  limit?: number;
  status?: string;
  priority?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export async function fetchTasks(filters: TaskFilters = {}): Promise<PaginatedResponse<Task>> {
  const params = new URLSearchParams();
  if (filters.page) params.set('page', String(filters.page));
  if (filters.limit) params.set('limit', String(filters.limit));
  if (filters.status) params.set('status', filters.status);
  if (filters.priority) params.set('priority', filters.priority);
  if (filters.search) params.set('search', filters.search);
  if (filters.sortBy) params.set('sortBy', filters.sortBy);
  if (filters.sortOrder) params.set('sortOrder', filters.sortOrder);
  const qs = params.toString();
  return api.get<PaginatedResponse<Task>>(`/tasks${qs ? `?${qs}` : ''}`);
}

export async function fetchTask(id: string): Promise<{ task: Task }> {
  return api.get<{ task: Task }>(`/tasks/${id}`);
}

export async function createTask(data: Partial<Task>): Promise<{ task: Task }> {
  return api.post<{ task: Task }>('/tasks', data);
}

export async function updateTask(id: string, data: Partial<Task>): Promise<{ task: Task }> {
  return api.put<{ task: Task }>(`/tasks/${id}`, data);
}

export async function deleteTask(id: string): Promise<void> {
  return api.delete<void>(`/tasks/${id}`);
}

export async function batchUpdateStatus(ids: string[], status: string) {
  return api.post('/tasks/batch/status', { ids, status });
}

export async function batchDeleteTasks(ids: string[]) {
  return api.post('/tasks/batch/delete', { ids });
}

export async function reorderTasks(orders: { id: string; sortOrder: number }[]) {
  return api.put('/tasks/reorder', { orders });
}

export async function generateRecurring(id: string) {
  return api.post<{ task: Task }>(`/tasks/${id}/recurring`);
}
