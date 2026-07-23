import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { api } from '../lib/api';

interface ActivityItem {
  id: string;
  action: string;
  details: string | null;
  userId: string;
  createdAt: string;
  user: { id: string; name: string };
}

interface ActivityLogProps {
  taskId: string;
}

const actionLabels: Record<string, { label: string; icon: string }> = {
  'task.created': { label: 'created', icon: '+' },
  'task.updated': { label: 'updated', icon: '~' },
  'task.deleted': { label: 'deleted', icon: '×' },
  'task.batch': { label: 'batch updated', icon: '∴' },
  'task.recurring': { label: 'generated recurring', icon: '↻' },
};

export function ActivityLog({ taskId }: ActivityLogProps) {
  const [activities, setActivities] = useState<ActivityItem[]>([]);

  useEffect(() => {
    api.get<ActivityItem[]>(`/activities/${taskId}`)
      .then(setActivities)
      .catch(() => {});
  }, [taskId]);

  if (activities.length === 0) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-(--color-text)">Activity</h3>
      <div className="space-y-2 max-h-60 overflow-y-auto">
        {activities.map((a) => {
          const meta = actionLabels[a.action] || { label: a.action, icon: '•' };
          return (
            <div key={a.id} className="flex items-start gap-3 text-sm">
              <span className="w-5 h-5 rounded-full bg-(--color-bg-secondary) flex items-center justify-center text-xs text-(--color-text-secondary) shrink-0 mt-0.5">
                {meta.icon}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-(--color-text-secondary) truncate">
                  <span className="font-medium text-(--color-text)">{a.user.name}</span>
                  {' '}{meta.label}{a.details ? ` — ${a.details}` : ''}
                </p>
                <p className="text-xs text-(--color-text-secondary) mt-0.5">
                  {format(new Date(a.createdAt), 'MMM d, h:mm a')}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
