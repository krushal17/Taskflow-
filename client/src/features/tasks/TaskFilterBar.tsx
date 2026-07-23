import { TaskStatus, TaskPriority } from '../../types';
import { Select } from '../../components/Select';

interface TaskFilterBarProps {
  status: string;
  priority: string;
  onStatusChange: (status: string) => void;
  onPriorityChange: (priority: string) => void;
}

const statusOptions = Object.values(TaskStatus).map((s) => ({
  value: s,
  label: s.replace('_', ' '),
}));

const priorityOptions = Object.values(TaskPriority).map((p) => ({
  value: p,
  label: p,
}));

export function TaskFilterBar({ status, priority, onStatusChange, onPriorityChange }: TaskFilterBarProps) {
  return (
    <div className="flex gap-3">
      <Select
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        options={statusOptions}
        placeholder="All statuses"
        className="w-40"
      />
      <Select
        value={priority}
        onChange={(e) => onPriorityChange(e.target.value)}
        options={priorityOptions}
        placeholder="All priorities"
        className="w-40"
      />
    </div>
  );
}
