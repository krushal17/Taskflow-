import { api } from './api';
import type { Tag } from '../types';

export const tagApi = {
  list: () => api.get<Tag[]>('/tags'),
  create: (name: string, color?: string) => api.post<Tag>('/tags', { name, color }),
  delete: (id: string) => api.delete(`/tags/${id}`),
};
