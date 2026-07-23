import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { analyticsApi } from '../../lib/analyticsApi';
import type { AnalyticsOverview, Task } from '../../types';
import { Card } from '../../components/Card';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorState } from '../../components/ErrorState';
import { Badge } from '../../components/Badge';
import { TaskPriority } from '../../types';

export function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsOverview | null>(null);
  const [upcoming, setUpcoming] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([analyticsApi.overview(), analyticsApi.upcomingDue()])
      .then(([overview, upcomingTasks]) => { setData(overview); setUpcoming(upcomingTasks); })
      .catch(() => setError('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" className="min-h-[50vh]" />;
  if (error) return <ErrorState message={error} />;
  if (!data) return null;

  const maxCount = Math.max(...data.statusDistribution.map((s) => s.count), 1);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <h2 className="text-2xl font-bold text-(--color-text)">Dashboard</h2>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total tasks', value: data.total, color: 'text-blue-500' },
          { label: 'Completed', value: data.completed, color: 'text-emerald-500' },
          { label: 'Completion rate', value: `${data.completedRate}%`, color: 'text-amber-500' },
          { label: 'Overdue', value: data.overdue, color: 'text-red-500' },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <p className="text-xs font-medium text-(--color-text-secondary) uppercase tracking-wider">{stat.label}</p>
            <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-4">
          <h3 className="text-sm font-semibold text-(--color-text) mb-3">Status distribution</h3>
          <div className="space-y-2">
            {data.statusDistribution.map((s) => (
              <div key={s.status}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-(--color-text)">{s.status.replace('_', ' ')}</span>
                  <span className="text-(--color-text-secondary)">{s.count}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-(--color-bg-secondary) overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${(s.count / maxCount) * 100}%`, backgroundColor: s.status === 'TODO' ? '#3b82f6' : s.status === 'IN_PROGRESS' ? '#f59e0b' : '#22c55e' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-semibold text-(--color-text) mb-3">Priority distribution</h3>
          <div className="space-y-2">
            {data.priorityDistribution.map((p) => (
              <div key={p.priority}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-(--color-text)">{p.priority}</span>
                  <span className="text-(--color-text-secondary)">{p.count}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-(--color-bg-secondary) overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${(p.count / Math.max(...data.priorityDistribution.map((x) => x.count), 1)) * 100}%`, backgroundColor: p.priority === 'HIGH' ? '#ef4444' : p.priority === 'MEDIUM' ? '#f59e0b' : '#94a3b8' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-4">
        <h3 className="text-sm font-semibold text-(--color-text) mb-3">Daily trend</h3>
        <div className="flex items-end gap-1 h-24 overflow-x-auto pb-1">
          {data.dailyTrend.length === 0 && <p className="text-sm text-(--color-text-secondary)">No data yet</p>}
          {data.dailyTrend.map((d) => (
            <div key={d.date} className="flex flex-col items-center gap-1 min-w-[28px]">
              <div
                className="w-6 rounded bg-(--color-primary) transition-all duration-300 hover:opacity-80"
                style={{ height: `${Math.max((d.count / Math.max(...data.dailyTrend.map((x) => x.count), 1)) * 80, 4)}px` }}
              />
              <span className="text-[10px] text-(--color-text-secondary)">{d.date.slice(5)}</span>
            </div>
          ))}
        </div>
      </Card>

      {upcoming.length > 0 && (
        <Card className="p-4">
          <h3 className="text-sm font-semibold text-(--color-text) mb-3">Due this week</h3>
          <div className="space-y-2">
            {upcoming.map((t) => (
              <button
                key={t.id}
                onClick={() => navigate(`/tasks/${t.id}`)}
                className="w-full text-left flex items-center justify-between px-3 py-2 rounded-lg hover:bg-(--color-bg-secondary) transition-colors"
              >
                <span className="text-sm text-(--color-text)">{t.title}</span>
                <div className="flex items-center gap-2">
                  <Badge variant={t.priority === TaskPriority.HIGH ? 'error' : t.priority === TaskPriority.MEDIUM ? 'warning' : 'info'}>{t.priority}</Badge>
                  <span className="text-xs text-(--color-text-secondary)">{t.dueDate ? format(new Date(t.dueDate), 'MMM d') : ''}</span>
                </div>
              </button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
