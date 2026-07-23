import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { TaskStatus, TaskPriority, Recurrence } from '../../types';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Select } from '../../components/Select';
import { TagPicker } from '../../components/TagPicker';

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title too long'),
  description: z.string().max(500).optional(),
  status: z.nativeEnum(TaskStatus).optional(),
  priority: z.nativeEnum(TaskPriority).optional(),
  dueDate: z.string().optional(),
  recurring: z.nativeEnum(Recurrence).optional().nullable(),
});

export type TaskFormData = z.infer<typeof taskSchema>;

interface TaskFormProps {
  defaultValues?: Partial<TaskFormData>;
  onSubmit: (data: TaskFormData) => Promise<void>;
  isSubmitting: boolean;
  submitLabel?: string;
  tagIds?: string[];
  onTagChange?: (ids: string[]) => void;
}

const statusOptions = Object.values(TaskStatus).map((s) => ({
  value: s,
  label: s.replace('_', ' '),
}));

const priorityOptions = Object.values(TaskPriority).map((p) => ({
  value: p,
  label: p,
}));

const recurringOptions = [
  { value: '', label: 'No repeat' },
  ...Object.values(Recurrence).map((r) => ({ value: r, label: r.charAt(0) + r.slice(1).toLowerCase() })),
];

export function TaskForm({ defaultValues, onSubmit, isSubmitting, submitLabel = 'Save', tagIds = [], onTagChange }: TaskFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      dueDate: '',
      recurring: null,
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Title"
        placeholder="What needs to be done?"
        error={errors.title?.message}
        {...register('title')}
      />
      <div className="space-y-1">
        <label className="block text-sm font-medium text-(--color-text) px-1">Description</label>
        <textarea
          {...register('description')}
          rows={4}
          placeholder="Optional description..."
          className="block w-full rounded-lg border border-(--color-border) bg-(--color-bg) px-3 py-2 text-sm text-(--color-text) placeholder:text-(--color-text-secondary) focus:outline-none focus:ring-2 focus:ring-(--color-primary) focus:border-transparent transition-colors"
        />
        {errors.description && (
          <p className="text-sm text-(--color-danger) px-1">{errors.description.message}</p>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Select
          label="Status"
          options={statusOptions}
          error={errors.status?.message}
          {...register('status')}
        />
        <Select
          label="Priority"
          options={priorityOptions}
          error={errors.priority?.message}
          {...register('priority')}
        />
        <Input
          label="Due date"
          type="date"
          error={errors.dueDate?.message}
          {...register('dueDate')}
        />
        <Select
          label="Repeat"
          options={recurringOptions}
          {...register('recurring')}
        />
      </div>
      {onTagChange && <TagPicker selectedTagIds={tagIds} onChange={onTagChange} />}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" loading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
