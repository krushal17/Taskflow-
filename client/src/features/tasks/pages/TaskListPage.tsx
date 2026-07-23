import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { fetchTasks, deleteTask, updateTask, reorderTasks } from '../../../lib/taskApi';
import type { Task } from '../../../types';
import { TaskStatus, TaskPriority } from '../../../types';
import { SearchBar } from '../../../components/SearchBar';
import { Pagination } from '../../../components/Pagination';
import { LoadingSpinner } from '../../../components/LoadingSpinner';
import { EmptyState } from '../../../components/EmptyState';
import { Button } from '../../../components/Button';
import { Badge } from '../../../components/Badge';
import { Card } from '../../../components/Card';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { TaskFilterBar } from '../TaskFilterBar';
import { KanbanBoard } from '../../../components/KanbanBoard';
import { BulkActions } from '../../../components/BulkActions';
import { useToast } from '../../../components/Toast';
import { useKeyboardShortcuts } from '../../../hooks/useKeyboardShortcuts';
import { useSavedFilters } from '../../../hooks/useSavedFilters';
import { useAppSelector, useAppDispatch } from '../../../app/hooks';
import { toggleBoardView } from '../../ui/uiSlice';
import { exportTasksToCsv } from '../../../lib/csv';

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
  const dispatch = useAppDispatch();
  const boardView = useAppSelector((s) => s.ui.boardView);
  const { addToast } = useToast();
  const { presets, savePreset, deletePreset } = useSavedFilters();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [presetName, setPresetName] = useState('');
  const lastClickedRef = useRef<string | null>(null);
  const [showSavePreset, setShowSavePreset] = useState(false);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const filters: any = { page, limit: 10, sortBy: 'createdAt', sortOrder: 'desc' };
      if (search) filters.search = search;
      if (statusFilter) filters.status = statusFilter;
      if (priorityFilter) filters.priority = priorityFilter;
      const result = await fetchTasks(filters);
      setTasks(result.data);
      setTotalPages(result.pagination.totalPages);
      setTotal(result.pagination.total);
    } catch (err: any) {
      console.error('Failed to load tasks', err);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, priorityFilter]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  useEffect(() => {
    const handler = () => loadTasks();
    window.addEventListener('task-created', handler);
    return () => window.removeEventListener('task-created', handler);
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

  const handleKanbanStatusChange = async (taskId: string, status: TaskStatus) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
    try {
      await updateTask(taskId, { status });
    } catch {
      loadTasks();
    }
  };

  const toggleSelect = (id: string, shiftKey?: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (shiftKey && lastClickedRef.current) {
        const startIdx = tasks.findIndex((t) => t.id === lastClickedRef.current);
        const endIdx = tasks.findIndex((t) => t.id === id);
        if (startIdx !== -1 && endIdx !== -1) {
          const [from, to] = startIdx < endIdx ? [startIdx, endIdx] : [endIdx, startIdx];
          for (let i = from; i <= to; i++) next.add(tasks[i].id);
          return next;
        }
      }
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
    lastClickedRef.current = id;
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === tasks.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(tasks.map((t) => t.id)));
  };

  const handleBulkDone = () => {
    setSelectedIds(new Set());
    loadTasks();
  };

  useKeyboardShortcuts([
    { key: '/', ctrl: true, handler: () => document.querySelector<HTMLInputElement>('input[placeholder*="Search"]')?.focus() },
  ]);

  const completed = tasks.filter((t) => t.status === TaskStatus.DONE).length;

  const handleRowDrop = async (fromIdx: number, toIdx: number) => {
    const updated = [...tasks];
    const [moved] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, moved);
    setTasks(updated);
    setDragOverIdx(null);
    try {
      await reorderTasks(updated.map((t, i) => ({ id: t.id, sortOrder: i })));
    } catch { loadTasks(); }
  };

  const applyPreset = (filters: { search: string; status: string; priority: string }) => {
    setSearch(filters.search);
    setStatusFilter(filters.status);
    setPriorityFilter(filters.priority);
    setPage(1);
  };

  if (loading && tasks.length === 0) {
    return <LoadingSpinner size="lg" className="min-h-[50vh]" />;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-(--color-text)">Tasks</h2>
            <p className="text-sm text-(--color-text-secondary) mt-1">{total} total tasks</p>
          </div>
          {total > 0 && (
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-24 h-1.5 rounded-full bg-(--color-border) overflow-hidden">
                <div
                  className="h-full rounded-full bg-(--color-success) transition-all duration-500"
                  style={{ width: `${(completed / total) * 100}%` }}
                />
              </div>
              <span className="text-xs text-(--color-text-secondary)">{completed}/{total}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => dispatch(toggleBoardView())}
            title={boardView ? 'Table view' : 'Board view'}
          >
            {boardView ? (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
            ) : (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" /></svg>
            )}
            <span className="hidden sm:inline">{boardView ? 'Table' : 'Board'}</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={() => exportTasksToCsv(tasks)} title="Export CSV">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          </Button>
          <Button onClick={() => navigate('/tasks/new')}>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            New Task
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Search tasks... (Ctrl+/)" />
        </div>
        <TaskFilterBar
          status={statusFilter}
          priority={priorityFilter}
          onStatusChange={setStatusFilter}
          onPriorityChange={setPriorityFilter}
        />
        <div className="relative">
          <Button variant="ghost" size="sm" onClick={() => setShowSavePreset(!showSavePreset)}>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
            Saved
          </Button>
          {showSavePreset && (
            <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-(--color-border) bg-(--color-bg) shadow-xl z-10 p-3 space-y-2">
              <div className="flex gap-2">
                <input
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                  placeholder="Preset name..."
                  className="flex-1 rounded-lg border border-(--color-border) bg-(--color-bg) px-2 py-1 text-sm text-(--color-text) focus:outline-none focus:ring-2 focus:ring-(--color-primary)"
                />
                <Button size="sm" onClick={() => { if (presetName) { savePreset(presetName, { search, status: statusFilter, priority: priorityFilter }); setPresetName(''); addToast('Filter saved', 'success'); } }}>
                  Save
                </Button>
              </div>
              {Object.keys(presets).length > 0 && (
                <div className="space-y-1 pt-2 border-t border-(--color-border)">
                  {Object.entries(presets).map(([name, filters]) => (
                    <div key={name} className="flex items-center justify-between gap-2">
                      <button
                        className="text-sm text-(--color-text) hover:text-(--color-primary) transition-colors"
                        onClick={() => { applyPreset(filters); setShowSavePreset(false); }}
                      >
                        {name}
                      </button>
                      <button
                        className="text-xs text-(--color-text-secondary) hover:text-(--color-danger)"
                        onClick={() => deletePreset(name)}
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <BulkActions
        selectedIds={Array.from(selectedIds)}
        onClear={() => setSelectedIds(new Set())}
        onDone={handleBulkDone}
      />

      {boardView ? (
        <KanbanBoard tasks={tasks} onStatusChange={handleKanbanStatusChange} />
      ) : (
        <>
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
                      <th className="w-10 px-2 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.size === tasks.length && tasks.length > 0}
                          onChange={toggleSelectAll}
                          className="rounded border-(--color-border) text-(--color-primary) focus:ring-(--color-primary)"
                        />
                      </th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-(--color-text-secondary)">Title</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-(--color-text-secondary) hidden sm:table-cell">Status</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-(--color-text-secondary) hidden md:table-cell">Priority</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-(--color-text-secondary) hidden lg:table-cell">Due</th>
                      <th className="text-right px-4 py-3 text-sm font-medium text-(--color-text-secondary)">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-(--color-border)">
                {tasks.map((task, idx) => (
                    <tr
                      key={task.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', String(idx));
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => { e.preventDefault(); setDragOverIdx(idx); }}
                      onDragLeave={() => setDragOverIdx(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        const from = parseInt(e.dataTransfer.getData('text/plain'));
                        if (!isNaN(from) && from !== idx) handleRowDrop(from, idx);
                      }}
                      className={`transition-all duration-150 cursor-default ${
                        dragOverIdx === idx ? 'border-t-2 border-(--color-primary)' : ''
                      } ${selectedIds.has(task.id) ? 'bg-(--color-primary)/5' : 'hover:bg-(--color-bg-secondary)'}`}
                    >
                      <td className="px-2 py-3 w-10" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedIds.has(task.id)}
                          onChange={(e) => toggleSelect(task.id, e.nativeEvent instanceof MouseEvent && (e.nativeEvent as MouseEvent).shiftKey)}
                          className="rounded border-(--color-border) text-(--color-primary) focus:ring-(--color-primary)"
                        />
                      </td>
                      <td
                        className="px-4 py-3 cursor-pointer group relative"
                        onClick={() => navigate(`/tasks/${task.id}`)}
                      >
                        <p className="text-sm font-medium text-(--color-text)">{task.title}</p>
                        {task.description && (
                          <p className="text-xs text-(--color-text-secondary) mt-0.5 line-clamp-1">{task.description}</p>
                        )}
                        <div className="absolute left-4 top-full mt-1 z-30 hidden group-hover:block">
                          <div className="bg-(--color-bg) border border-(--color-border) rounded-lg shadow-xl p-3 w-64 pointer-events-none">
                            <p className="text-sm font-medium text-(--color-text) mb-1">{task.title}</p>
                            {task.description && <p className="text-xs text-(--color-text-secondary) mb-2 line-clamp-3">{task.description}</p>}
                            <div className="flex gap-2 text-xs text-(--color-text-secondary)">
                              <span>Due: {task.dueDate ? format(new Date(task.dueDate), 'MMM d') : '—'}</span>
                              <span>Created: {format(new Date(task.createdAt), 'MMM d')}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell cursor-pointer" onClick={() => navigate(`/tasks/${task.id}`)}>
                        <Badge variant={statusBadge[task.status]}>{task.status.replace('_', ' ')}</Badge>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell cursor-pointer" onClick={() => navigate(`/tasks/${task.id}`)}>
                        <Badge variant={priorityBadge[task.priority]}>{task.priority}</Badge>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell cursor-pointer" onClick={() => navigate(`/tasks/${task.id}`)}>
                        <span className="text-sm text-(--color-text-secondary)">
                          {task.dueDate ? format(new Date(task.dueDate), 'MMM d, yyyy') : '-'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="sm" onClick={() => navigate(`/tasks/${task.id}/edit`)}>Edit</Button>
                          <Button variant="ghost" size="sm" loading={deletingId === task.id} onClick={() => setConfirmDelete(task.id)} className="text-(--color-danger) hover:text-(--color-danger)">Delete</Button>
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
        </>
      )}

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
