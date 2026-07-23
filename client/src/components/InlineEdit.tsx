import { useState, useRef, useEffect } from 'react';

interface InlineEditProps {
  value: string;
  onSave: (value: string) => Promise<void>;
  className?: string;
}

export function InlineEdit({ value, onSave, className = '' }: InlineEditProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      setDraft(value);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [editing, value]);

  const handleSave = async () => {
    if (draft !== value) {
      setSaving(true);
      try {
        await onSave(draft.trim());
      } catch {}
      setSaving(false);
    }
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={handleSave}
        onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setEditing(false); }}
        className={`bg-transparent border-b-2 border-(--color-primary) outline-none text-inherit font-inherit ${className}`}
        disabled={saving}
      />
    );
  }

  return (
    <span
      onClick={() => setEditing(true)}
      className={`cursor-pointer hover:bg-(--color-bg-secondary) rounded px-0.5 -mx-0.5 transition-colors ${className}`}
      title="Click to edit"
    >
      {value}
    </span>
  );
}
