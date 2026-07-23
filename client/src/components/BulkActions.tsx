import { useState } from 'react';
import { Button } from './Button';
import { Select } from './Select';
import { TaskStatus } from '../types';
import { api } from '../lib/api';
import { useToast } from './Toast';

interface BulkActionsProps {
  selectedIds: string[];
  onClear: () => void;
  onDone: () => void;
}

export function BulkActions({ selectedIds, onClear, onDone }: BulkActionsProps) {
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  if (selectedIds.length === 0) return null;

  const handleUpdateStatus = async () => {
    if (!status) return;
    setLoading(true);
    try {
      await api.post('/tasks/batch/status', { ids: selectedIds, status });
      addToast(`Updated ${selectedIds.length} tasks`, 'success');
      onDone();
    } catch {
      addToast('Failed to update tasks', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await api.post('/tasks/batch/delete', { ids: selectedIds });
      addToast(`Deleted ${selectedIds.length} tasks`, 'success');
      onDone();
    } catch {
      addToast('Failed to delete tasks', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-(--color-primary)/10 border border-(--color-primary)/20 animate-in slide-in-from-top-2 duration-200">
      <span className="text-sm font-medium text-(--color-text) whitespace-nowrap">
        {selectedIds.length} selected
      </span>
      <div className="flex items-center gap-2 flex-1">
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={[
            { value: TaskStatus.TODO, label: 'To Do' },
            { value: TaskStatus.IN_PROGRESS, label: 'In Progress' },
            { value: TaskStatus.DONE, label: 'Done' },
          ]}
          placeholder="Set status"
          className="w-36"
        />
        <Button variant="primary" size="sm" onClick={handleUpdateStatus} loading={loading} disabled={!status}>
          Update
        </Button>
      </div>
      <Button variant="danger" size="sm" onClick={handleDelete} loading={loading}>
        Delete
      </Button>
      <Button variant="ghost" size="sm" onClick={onClear}>
        Clear
      </Button>
    </div>
  );
}
