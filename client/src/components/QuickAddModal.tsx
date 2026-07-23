import { useState } from 'react';
import { Modal } from './Modal';
import { Input } from './Input';
import { Select } from './Select';
import { Button } from './Button';
import { TaskPriority } from '../types';
import { createTask } from '../lib/taskApi';
import { useToast } from './Toast';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function QuickAddModal({ isOpen, onClose, onCreated }: QuickAddModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState(TaskPriority.MEDIUM);
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      await createTask({
        title: title.trim(),
        description: description.trim() || null,
        priority,
      });
      addToast('Task created', 'success');
      setTitle('');
      setDescription('');
      setPriority(TaskPriority.MEDIUM);
      onCreated();
      onClose();
    } catch {
      addToast('Failed to create task', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Quick add task" size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Title"
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
        />
        <div className="space-y-1">
          <label className="block text-sm font-medium text-(--color-text)">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder="Optional..."
            className="block w-full rounded-lg border border-(--color-border) bg-(--color-bg) px-3 py-2 text-sm text-(--color-text) placeholder:text-(--color-text-secondary) focus:outline-none focus:ring-2 focus:ring-(--color-primary) focus:border-transparent transition-colors"
          />
        </div>
        <Select
          label="Priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value as TaskPriority)}
          options={[
            { value: TaskPriority.LOW, label: 'Low' },
            { value: TaskPriority.MEDIUM, label: 'Medium' },
            { value: TaskPriority.HIGH, label: 'High' },
          ]}
        />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading} disabled={!title.trim()}>Create</Button>
        </div>
      </form>
    </Modal>
  );
}
