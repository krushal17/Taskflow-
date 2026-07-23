import { api } from './api';
import type { TaskDependency } from '../types';

export const dependencyApi = {
  listForTask: (taskId: string) => api.get<TaskDependency[]>(`/dependencies/${taskId}`),
  create: (taskId: string, dependsOnId: string) => api.post<TaskDependency>('/dependencies', { taskId, dependsOnId }),
  delete: (id: string) => api.delete(`/dependencies/${id}`),
};
