import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import { fetchTask, deleteTask, updateTask, generateRecurring, createTask } from '../../../lib/taskApi';
import type { Task } from '../../../types';
import { LoadingSpinner } from '../../../components/LoadingSpinner';
import { ErrorState } from '../../../components/ErrorState';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { Badge } from '../../../components/Badge';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { CommentSection } from '../../../components/CommentSection';
import { TaskDependencies } from '../../../components/TaskDependencies';
import { ActivityLog } from '../../../components/ActivityLog';
import { InlineEdit } from '../../../components/InlineEdit';
import { useToast } from '../../../components/Toast';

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
  const { addToast, addUndoToast } = useToast();

  const load = () => {
    if (!id) return;
    setLoading(true);
    fetchTask(id)
      .then(({ task }) => setTask(task))
      .catch((err) => setError(err?.error?.message || 'Failed to load task'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      const taskData = task;
      await deleteTask(id);
      addUndoToast('Task deleted', async () => {
        try {
          await createTask({ title: taskData!.title, description: taskData!.description, status: taskData!.status, priority: taskData!.priority });
          addToast('Task restored', 'success');
        } catch { addToast('Failed to restore', 'error'); }
      });
      navigate('/tasks');
    } catch { setError('Failed to delete task'); }
    finally { setDeleting(false); }
  };

  const handleGenerateRecurring = async () => {
    if (!id) return;
    try {
      const { task: newTask } = await generateRecurring(id);
      addToast('Recurring task created', 'success');
      navigate(`/tasks/${newTask.id}`);
    } catch { addToast('Failed to generate recurring task', 'error'); }
  };

  const handleInlineSave = async (field: string, value: string) => {
    if (!id) return;
    setTask((prev) => prev ? { ...prev, [field]: value } : prev);
    await updateTask(id, { [field]: value });
    addToast('Updated', 'success');
  };

  if (loading && !task) {
    return <LoadingSpinner size="lg" className="min-h-[50vh]" />;
  }

  if (error && !task) {
    return <ErrorState message={error} onRetry={load} />;
  }

  if (!task) {
    return <ErrorState message="Task not found" />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate('/tasks')}>&larr; Back</Button>
        <div className="flex gap-2">
          {task.recurring && (
            <Button variant="secondary" size="sm" onClick={handleGenerateRecurring}>
              Generate next
            </Button>
          )}
          <Button variant="secondary" onClick={() => navigate(`/tasks/${task.id}/edit`)}>Edit</Button>
          <Button variant="danger" onClick={() => setShowDeleteConfirm(true)} loading={deleting}>Delete</Button>
        </div>
      </div>

      <Card className="p-6">
        <div className="space-y-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-2xl font-bold text-(--color-text)">
                <InlineEdit
                  value={task.title}
                  onSave={(v) => handleInlineSave('title', v)}
                  className="text-2xl font-bold"
                />
              </h2>
              <div className="flex gap-2 shrink-0">
                <Badge variant={statusBadge[task.status]}>{task.status.replace('_', ' ')}</Badge>
                <Badge variant={priorityBadge[task.priority]}>{task.priority}</Badge>
              </div>
            </div>
            {task.recurring && (
              <span className="inline-flex items-center gap-1 mt-2 text-xs text-(--color-text-secondary) bg-(--color-bg-secondary) px-2 py-0.5 rounded-full">
                Repeats {task.recurring.toLowerCase()}
              </span>
            )}
          </div>

          <div>
            <h3 className="text-sm font-medium text-(--color-text-secondary) mb-1">Description</h3>
            <InlineEdit
              value={task.description || 'No description'}
              onSave={(v) => handleInlineSave('description', v)}
              className="text-(--color-text)"
            />
          </div>

          {task.tags && task.tags.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-(--color-text-secondary) mb-1">Tags</h3>
              <div className="flex gap-1.5">
                {task.tags.map((tt) => (
                  <span key={tt.tagId} className="px-2 py-0.5 rounded-full text-xs font-medium text-white" style={{ backgroundColor: tt.tag.color }}>
                    {tt.tag.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-(--color-border)">
            <div>
              <p className="text-sm text-(--color-text-secondary)">Due date</p>
              <p className="text-(--color-text)">{task.dueDate ? format(new Date(task.dueDate), 'MMMM d, yyyy') : 'No due date'}</p>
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

      <Card className="p-6">
        <TaskDependencies taskId={task.id} />
      </Card>

      <Card className="p-6">
        <ActivityLog taskId={task.id} />
      </Card>

      <Card className="p-6">
        <CommentSection taskId={task.id} />
      </Card>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete task"
        message={`Are you sure you want to delete "${task.title}"?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        loading={deleting}
      />
    </div>
  );
}
