import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import type { Task } from '../types';
import { TaskStatus, TaskPriority } from '../types';
import clsx from 'clsx';

interface KanbanBoardProps {
  tasks: Task[];
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

const columns = [
  { key: TaskStatus.TODO, label: 'To Do', color: 'border-t-blue-500' },
  { key: TaskStatus.IN_PROGRESS, label: 'In Progress', color: 'border-t-amber-500' },
  { key: TaskStatus.DONE, label: 'Done', color: 'border-t-emerald-500' },
];

const priorityDot: Record<TaskPriority, string> = {
  [TaskPriority.LOW]: 'bg-slate-400',
  [TaskPriority.MEDIUM]: 'bg-amber-400',
  [TaskPriority.HIGH]: 'bg-red-500',
};

function KanbanCard({ task }: { task: Task }) {
  const navigate = useNavigate();

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('taskId', task.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onClick={() => navigate(`/tasks/${task.id}`)}
      className={clsx(
        'p-3 rounded-lg border border-(--color-border) bg-(--color-bg) cursor-grab active:cursor-grabbing transition-all duration-150',
        'hover:border-(--color-primary) hover:shadow-sm active:opacity-50 active:scale-95',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-(--color-text) line-clamp-2">{task.title}</p>
        <span className={clsx('w-2 h-2 rounded-full shrink-0 mt-1.5', priorityDot[task.priority])} />
      </div>
      <div className="flex items-center gap-2 mt-2">
        {task.dueDate && (
          <span className="text-xs text-(--color-text-secondary)">
            {format(new Date(task.dueDate), 'MMM d')}
          </span>
        )}
        {task.description && (
          <span className="text-xs text-(--color-text-secondary) truncate max-w-[120px]">
            {task.description}
          </span>
        )}
      </div>
    </div>
  );
}

export function KanbanBoard({ tasks, onStatusChange }: KanbanBoardProps) {
  const [dragOverCol, setDragOverCol] = useState<string | null>(null);

  const grouped = {
    [TaskStatus.TODO]: tasks.filter((t) => t.status === TaskStatus.TODO),
    [TaskStatus.IN_PROGRESS]: tasks.filter((t) => t.status === TaskStatus.IN_PROGRESS),
    [TaskStatus.DONE]: tasks.filter((t) => t.status === TaskStatus.DONE),
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {columns.map((col) => (
        <div
          key={col.key}
          className={clsx(
            'rounded-xl border border-(--color-border) bg-(--color-bg-secondary)/50 min-h-[300px] flex flex-col transition-all duration-200',
            'border-t-2',
            col.color,
            dragOverCol === col.key && 'ring-2 ring-(--color-primary) bg-(--color-primary)/5',
          )}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            setDragOverCol(col.key);
          }}
          onDragLeave={() => setDragOverCol(null)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOverCol(null);
            const id = e.dataTransfer.getData('taskId');
            if (id) onStatusChange(id, col.key);
          }}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-(--color-border)">
            <h3 className="text-sm font-semibold text-(--color-text)">{col.label}</h3>
            <span className="text-xs text-(--color-text-secondary) bg-(--color-bg) px-2 py-0.5 rounded-full">
              {grouped[col.key].length}
            </span>
          </div>
          <div className="flex-1 p-3 space-y-2 overflow-y-auto max-h-[60vh]">
            {grouped[col.key].length === 0 ? (
              <div className="flex items-center justify-center h-24 text-sm text-(--color-text-secondary)">
                No tasks
              </div>
            ) : (
              grouped[col.key].map((task) => <KanbanCard key={task.id} task={task} />)
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
