import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchTasks } from '../lib/taskApi';

export function CommandPalette({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ id: string; title: string; status: string }[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) { setQuery(''); return; }
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const timer = setTimeout(async () => {
      try {
        const res = await fetchTasks({ search: query, limit: 8 });
        setResults(res.data.map((t) => ({ id: t.id, title: t.title, status: t.status })));
      } catch { setResults([]); }
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => { setSelectedIdx(0); }, [results]);

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx((i) => Math.min(i + 1, results.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx((i) => Math.max(i - 1, 0)); }
    if (e.key === 'Enter' && results[selectedIdx]) {
      navigate(`/tasks/${results[selectedIdx].id}`);
      onClose();
    }
    if (e.key === 'Escape') onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]" onClick={onClose}>
      <div className="w-full max-w-xl bg-(--color-bg) border border-(--color-border) rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 px-4 py-3 border-b border-(--color-border)">
          <svg className="h-5 w-5 text-(--color-text-secondary) shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Search tasks..."
            className="flex-1 bg-transparent text-(--color-text) placeholder:text-(--color-text-secondary) outline-none text-sm"
          />
          <kbd className="text-xs text-(--color-text-secondary) border border-(--color-border) rounded px-1.5 py-0.5">ESC</kbd>
        </div>
        {results.length > 0 && (
          <div className="max-h-64 overflow-y-auto p-2">
            {results.map((r, i) => (
              <button
                key={r.id}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${i === selectedIdx ? 'bg-(--color-primary)/10 text-(--color-primary)' : 'text-(--color-text) hover:bg-(--color-bg-secondary)'}`}
                onClick={() => { navigate(`/tasks/${r.id}`); onClose(); }}
                onMouseEnter={() => setSelectedIdx(i)}
              >
                <span className="font-medium">{r.title}</span>
                <span className="ml-2 text-xs text-(--color-text-secondary)">{r.status.replace('_', ' ')}</span>
              </button>
            ))}
          </div>
        )}
        {query && results.length === 0 && (
          <div className="p-6 text-center text-sm text-(--color-text-secondary)">No tasks found</div>
        )}
      </div>
    </div>
  );
}
