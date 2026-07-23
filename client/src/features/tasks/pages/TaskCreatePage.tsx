import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTask } from '../../../lib/taskApi';
import { TaskForm, type TaskFormData } from '../TaskForm';
import { Card } from '../../../components/Card';
import { ErrorState } from '../../../components/ErrorState';
import { useToast } from '../../../components/Toast';

export function TaskCreatePage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tagIds, setTagIds] = useState<string[]>([]);
  const { addToast } = useToast();

  const handleSubmit = async (data: TaskFormData) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const { task } = await createTask({
        ...data,
        dueDate: data.dueDate || null,
        recurring: data.recurring || undefined,
      });
      addToast('Task created', 'success');
      navigate(`/tasks/${task.id}`);
    } catch (err: any) {
      setError(err?.error?.message || 'Failed to create task');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (error) {
    return <ErrorState message={error} onRetry={() => setError(null)} />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-(--color-text)">Create task</h2>
        <p className="text-sm text-(--color-text-secondary) mt-1">Add a new task to your list</p>
      </div>
      <Card className="p-6">
        <TaskForm onSubmit={handleSubmit} isSubmitting={isSubmitting} submitLabel="Create task" tagIds={tagIds} onTagChange={setTagIds} />
      </Card>
    </div>
  );
}
