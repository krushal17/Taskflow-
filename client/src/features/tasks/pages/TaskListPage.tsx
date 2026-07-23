import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { fetchTasks, deleteTask, type TaskFilters } from '../../../lib/taskApi';
import type { Task } from '../../../types';
import { TaskStatus, TaskPriority } from '../../../types';
import { SearchBar } from '../../../components/SearchBar';
import { Pagination } from '../../../components/Pagination';
import { LoadingSpinner } from '../../../components/LoadingSpinner';
import { ErrorState } from '../../../components/ErrorState';
import { EmptyState } from '../../../components/EmptyState';
import { Button } from '../../../components/Button';
import { Badge } from '../../../components/Badge';
import { Card } from '../../../components/Card';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { TaskFilterBar } from '../TaskFilterBar';
import { useToast } from '../../../components/Toast';

const statusBadge: Record<TaskStatus, 'success' | 'warning' | 'info' | 'default'> = {
  [TaskStatus.TODO]: 'default',
  [TaskStatus.IN_PROGRESS]: 'warning',
  [TaskStatus.DONE]: 'success',
};

const priorityBadge: Record<TaskPriority, 'error' | 'warning' | 'info'> = {
  [TaskPriority.LOW]: 'info',
  [TaskPriority.MEDIUM]: 'warning',
  [TaskPriority.HIGH]: 'error',
};

export function TaskListPage() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const { addToast } = useToast();

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const filters: TaskFilters = { page, limit: 10, sortBy: 'createdAt', sortOrder: 'desc' };
      if (search) filters.search = search;
      if (statusFilter) filters.status = statusFilter;
      if (priorityFilter) filters.priority = priorityFilter;
      const result = await fetchTasks(filters);
      setTasks(result.data);
      setTotalPages(result.pagination.totalPages);
      setTotal(result.pagination.total);
    } catch (err: any) {
      setError(err?.error?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, priorityFilter]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleDelete = async (id: string) => {
    const taskToDelete = tasks.find((t) => t.id === id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setDeletingId(id);
    setConfirmDelete(null);
    addToast('Task deleted', 'success');
    try {
      await deleteTask(id);
      loadTasks();
    } catch {
      if (taskToDelete) setTasks((prev) => [...prev, taskToDelete]);
      addToast('Failed to delete task', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading && tasks.length === 0) {
    return <LoadingSpinner size="lg" className="min-h-[50vh]" />;
  }

  if (error && tasks.length === 0) {
    return <ErrorState message={error} onRetry={loadTasks} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-(--color-text)">Tasks</h2>
          <p className="text-sm text-(--color-text-secondary) mt-1">{total} total tasks</p>
        </div>
        <Button onClick={() => navigate('/tasks/new')}>
          New Task
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Search tasks..." />
        </div>
        <TaskFilterBar
          status={statusFilter}
          priority={priorityFilter}
          onStatusChange={setStatusFilter}
          onPriorityChange={setPriorityFilter}
        />
      </div>

      {tasks.length === 0 ? (
        <Card className="p-0">
          <EmptyState
            title="No tasks found"
            description={search || statusFilter || priorityFilter ? 'Try different search or filters' : 'Create your first task to get started'}
            actionLabel={search || statusFilter || priorityFilter ? undefined : 'Create task'}
            onAction={search || statusFilter || priorityFilter ? undefined : () => navigate('/tasks/new')}
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-(--color-border) bg-(--color-bg-secondary)">
                  <th className="text-left px-4 py-3 text-sm font-medium text-(--color-text-secondary)">Title</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-(--color-text-secondary) hidden sm:table-cell">Status</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-(--color-text-secondary) hidden md:table-cell">Priority</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-(--color-text-secondary) hidden lg:table-cell">Due</th>
                  <th className="text-right px-4 py-3 text-sm font-medium text-(--color-text-secondary)">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--color-border)">
                {tasks.map((task) => (
                  <tr
                    key={task.id}
                    className="hover:bg-(--color-bg-secondary) transition-colors cursor-pointer"
                    onClick={() => navigate(`/tasks/${task.id}`)}
                  >
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-(--color-text)">{task.title}</p>
                      {task.description && (
                        <p className="text-xs text-(--color-text-secondary) mt-0.5 line-clamp-1">{task.description}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <Badge variant={statusBadge[task.status]}>{task.status.replace('_', ' ')}</Badge>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <Badge variant={priorityBadge[task.priority]}>{task.priority}</Badge>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="text-sm text-(--color-text-secondary)">
                        {task.dueDate ? format(new Date(task.dueDate), 'MMM d, yyyy') : '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/tasks/${task.id}/edit`)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          loading={deletingId === task.id}
                          onClick={() => setConfirmDelete(task.id)}
                          className="text-(--color-danger) hover:text-(--color-danger)"
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={!!confirmDelete}
        title="Delete task"
        message="Are you sure you want to delete this task? This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        onCancel={() => setConfirmDelete(null)}
        loading={!!deletingId}
      />
    </div>
  );
}
