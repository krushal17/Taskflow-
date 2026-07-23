import { api } from './api';
import type { AnalyticsOverview, Task } from '../types';

export const analyticsApi = {
  overview: () => api.get<AnalyticsOverview>('/analytics/overview'),
  upcomingDue: () => api.get<Task[]>('/analytics/upcoming'),
};
