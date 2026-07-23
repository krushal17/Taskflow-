import { api } from './api';
import type { Comment } from '../types';

export const commentApi = {
  listForTask: (taskId: string) => api.get<Comment[]>(`/comments/${taskId}`),
  create: (taskId: string, content: string) => api.post<Comment>(`/comments/${taskId}`, { content }),
  delete: (id: string) => api.delete(`/comments/${id}`),
};
