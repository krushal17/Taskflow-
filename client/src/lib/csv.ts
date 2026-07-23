import type { Task } from '../types';

export function exportTasksToCsv(tasks: Task[]) {
  const headers = ['Title', 'Description', 'Status', 'Priority', 'Due Date', 'Created', 'Updated'];
  const rows = tasks.map((t) => [
    escapeCsv(t.title),
    escapeCsv(t.description || ''),
    t.status,
    t.priority,
    t.dueDate ? new Date(t.dueDate).toLocaleDateString('en-CA') : '',
    new Date(t.createdAt).toLocaleDateString('en-CA'),
    new Date(t.updatedAt).toLocaleDateString('en-CA'),
  ]);

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const bom = '\uFEFF';
  const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tasks-${new Date().toLocaleDateString('en-CA')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function escapeCsv(val: string): string {
  if (val.includes(',') || val.includes('"') || val.includes('\n') || val.includes('\r')) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}
