import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchTask, updateTask } from '../../../lib/taskApi';
import { TaskForm, type TaskFormData } from '../TaskForm';
import { Card } from '../../../components/Card';
import { LoadingSpinner } from '../../../components/LoadingSpinner';
import { ErrorState } from '../../../components/ErrorState';
import { useToast } from '../../../components/Toast';

export function TaskEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [task, setTask] = useState<TaskFormData | null>(null);
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { addToast } = useToast();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchTask(id)
      .then(({ task }) => {
        setTask({
          title: task.title,
          description: task.description || '',
          status: task.status as any,
          priority: task.priority as any,
          dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
          recurring: task.recurring,
        });
        if (task.tags) setTagIds(task.tags.map((t) => t.tagId));
      })
      .catch((err) => setError(err?.error?.message || 'Failed to load task'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (data: TaskFormData) => {
    if (!id) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await updateTask(id, {
        ...data,
        dueDate: data.dueDate || null,
        recurring: data.recurring || undefined,
      });
      addToast('Task updated', 'success');
      navigate(`/tasks/${id}`);
    } catch (err: any) {
      setError(err?.error?.message || 'Failed to update task');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[50vh]" />;
  }

  if (error && !task) {
    return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-(--color-text)">Edit task</h2>
        <p className="text-sm text-(--color-text-secondary) mt-1">Update task details</p>
      </div>
      {error && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-sm text-(--color-danger) border border-red-200 dark:border-red-800">
          {error}
        </div>
      )}
      <Card className="p-6">
        {task && (
          <TaskForm
            defaultValues={task}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            submitLabel="Update task"
            tagIds={tagIds}
            onTagChange={setTagIds}
          />
        )}
      </Card>
    </div>
  );
}
