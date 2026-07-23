import { useState, useEffect } from 'react';
import { tagApi } from '../lib/tagApi';
import type { Tag } from '../types';

interface TagPickerProps {
  selectedTagIds: string[];
  onChange: (tagIds: string[]) => void;
}

export function TagPicker({ selectedTagIds, onChange }: TagPickerProps) {
  const [tags, setTags] = useState<Tag[]>([]);
  const [newName, setNewName] = useState('');

  useEffect(() => { tagApi.list().then(setTags).catch(() => {}); }, []);

  const toggle = (tagId: string) => {
    onChange(
      selectedTagIds.includes(tagId)
        ? selectedTagIds.filter((id) => id !== tagId)
        : [...selectedTagIds, tagId],
    );
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    try {
      const tag = await tagApi.create(newName.trim());
      setTags((prev) => [...prev, tag]);
      onChange([...selectedTagIds, tag.id]);
      setNewName('');
    } catch {}
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-(--color-text)">Tags</label>
      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <button
            key={tag.id}
            type="button"
            onClick={() => toggle(tag.id)}
            className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
              selectedTagIds.includes(tag.id)
                ? 'text-white border-transparent'
                : 'text-(--color-text-secondary) border-(--color-border) hover:border-(--color-text)'
            }`}
            style={selectedTagIds.includes(tag.id) ? { backgroundColor: tag.color } : {}}
          >
            {tag.name}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New tag name..."
          className="flex-1 rounded-lg border border-(--color-border) bg-(--color-bg) px-2.5 py-1.5 text-sm text-(--color-text) placeholder:text-(--color-text-secondary) focus:outline-none focus:ring-2 focus:ring-(--color-primary)"
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleCreate(); } }}
        />
        <button
          type="button"
          onClick={handleCreate}
          disabled={!newName.trim()}
          className="px-3 py-1.5 rounded-lg text-sm font-medium bg-(--color-primary) text-white disabled:opacity-50"
        >
          Add
        </button>
      </div>
    </div>
  );
}
