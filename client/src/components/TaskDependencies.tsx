import { useState, useEffect, useCallback } from 'react';
import { dependencyApi } from '../lib/dependencyApi';
import { fetchTasks } from '../lib/taskApi';
import type { TaskDependency, Task } from '../types';
import { Button } from './Button';
import { useToast } from './Toast';
import { useDebounce } from '../hooks/useDebounce';

interface TaskDependenciesProps {
  taskId: string;
}

export function TaskDependencies({ taskId }: TaskDependenciesProps) {
  const [deps, setDeps] = useState<TaskDependency[]>([]);
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<Task[]>([]);
  const debouncedSearch = useDebounce(search, 300);
  const { addToast } = useToast();

  const load = useCallback(() => {
    dependencyApi.listForTask(taskId).then(setDeps).catch(() => {});
  }, [taskId]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!debouncedSearch.trim()) { setSearchResults([]); return; }
    fetchTasks({ search: debouncedSearch, limit: 8 }).then((r) => setSearchResults(r.data)).catch(() => {});
  }, [debouncedSearch]);

  const addDep = async (dependsOnId: string) => {
    try {
      await dependencyApi.create(taskId, dependsOnId);
      addToast('Dependency added', 'success');
      setSearch('');
      setSearchResults([]);
      load();
    } catch {
      addToast('Failed to add dependency', 'error');
    }
  };

  const removeDep = async (id: string) => {
    try {
      await dependencyApi.delete(id);
      load();
    } catch {
      addToast('Failed to remove dependency', 'error');
    }
  };

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-(--color-text)">Dependencies ({deps.length})</h3>
      <div className="relative">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tasks to add dependency..."
          className="w-full rounded-lg border border-(--color-border) bg-(--color-bg) px-3 py-2 text-sm text-(--color-text) placeholder:text-(--color-text-secondary) focus:outline-none focus:ring-2 focus:ring-(--color-primary)"
        />
        {searchResults.length > 0 && (
          <div className="absolute top-full mt-1 w-full rounded-lg border border-(--color-border) bg-(--color-bg) shadow-lg z-10 max-h-40 overflow-y-auto">
            {searchResults.filter((t) => t.id !== taskId && !deps.some((d) => d.dependsOnId === t.id)).map((t) => (
              <button
                key={t.id}
                className="w-full text-left px-3 py-2 text-sm text-(--color-text) hover:bg-(--color-bg-secondary) transition-colors"
                onClick={() => addDep(t.id)}
              >
                {t.title}
              </button>
            ))}
          </div>
        )}
      </div>
      {deps.map((d) => (
        <div key={d.id} className="flex items-center justify-between px-3 py-2 rounded-lg border border-(--color-border) bg-(--color-bg)">
          <div className="flex items-center gap-2">
            <svg className="h-4 w-4 text-(--color-text-secondary)" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            <span className="text-sm text-(--color-text)">{d.dependsOn.title}</span>
            <span className="text-xs text-(--color-text-secondary)">{d.dependsOn.status.replace('_', ' ')}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => removeDep(d.id)} className="text-(--color-danger)">Remove</Button>
        </div>
      ))}
    </div>
  );
}
