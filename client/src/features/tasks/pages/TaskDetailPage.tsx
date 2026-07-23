import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import { fetchTask, deleteTask } from '../../../lib/taskApi';
import type { Task } from '../../../types';
import { LoadingSpinner } from '../../../components/LoadingSpinner';
import { ErrorState } from '../../../components/ErrorState';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { Badge } from '../../../components/Badge';
import { ConfirmDialog } from '../../../components/ConfirmDialog';

const statusBadge: Record<string, 'success' | 'warning' | 'info' | 'default'> = {
  TODO: 'default',
  IN_PROGRESS: 'warning',
  DONE: 'success',
};

const priorityBadge: Record<string, 'error' | 'warning' | 'info'> = {
  LOW: 'info',
  MEDIUM: 'warning',
  HIGH: 'error',
};

export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchTask(id)
      .then(({ task }) => setTask(task))
      .catch((err) => setError(err?.error?.message || 'Failed to load task'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await deleteTask(id);
      addToast('Task deleted', 'success');
      navigate('/tasks');
    } catch {
      setError('Failed to delete task');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[50vh]" />;
  }

  if (error && !task) {
    return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  }

  if (!task) {
    return <ErrorState message="Task not found" />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate('/tasks')}>
          &larr; Back
        </Button>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => navigate(`/tasks/${task.id}/edit`)}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => setShowDeleteConfirm(true)}>
            Delete
          </Button>
        </div>
      </div>

      <Card className="p-6">
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-(--color-text)">{task.title}</h2>
            <div className="flex gap-2 mt-2">
              <Badge variant={statusBadge[task.status]}>{task.status.replace('_', ' ')}</Badge>
              <Badge variant={priorityBadge[task.priority]}>{task.priority}</Badge>
            </div>
          </div>

          {task.description && (
            <div>
              <h3 className="text-sm font-medium text-(--color-text-secondary) mb-1">Description</h3>
              <p className="text-(--color-text) whitespace-pre-wrap">{task.description}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-(--color-border)">
            <div>
              <p className="text-sm text-(--color-text-secondary)">Due date</p>
              <p className="text-(--color-text)">
                {task.dueDate ? format(new Date(task.dueDate), 'MMMM d, yyyy') : 'No due date'}
              </p>
            </div>
            <div>
              <p className="text-sm text-(--color-text-secondary)">Created</p>
              <p className="text-(--color-text)">{format(new Date(task.createdAt), 'MMM d, yyyy h:mm a')}</p>
            </div>
            <div>
              <p className="text-sm text-(--color-text-secondary)">Updated</p>
              <p className="text-(--color-text)">{format(new Date(task.updatedAt), 'MMM d, yyyy h:mm a')}</p>
            </div>
          </div>
        </div>
      </Card>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete task"
        message={`Are you sure you want to delete "${task.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        loading={deleting}
      />
    </div>
  );
}
