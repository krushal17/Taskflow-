import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { commentApi } from '../lib/commentApi';
import type { Comment } from '../types';
import { Button } from './Button';
import { useToast } from './Toast';

interface CommentSectionProps {
  taskId: string;
}

export function CommentSection({ taskId }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    commentApi.listForTask(taskId).then(setComments).catch(() => {});
  }, [taskId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    try {
      const comment = await commentApi.create(taskId, content.trim());
      setComments((prev) => [...prev, comment]);
      setContent('');
    } catch {
      addToast('Failed to add comment', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-(--color-text)">Comments ({comments.length})</h3>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Add a comment..."
          className="flex-1 rounded-lg border border-(--color-border) bg-(--color-bg) px-3 py-2 text-sm text-(--color-text) placeholder:text-(--color-text-secondary) focus:outline-none focus:ring-2 focus:ring-(--color-primary)"
        />
        <Button type="submit" size="sm" loading={loading} disabled={!content.trim()}>Send</Button>
      </form>
      <div className="space-y-3 max-h-60 overflow-y-auto">
        {comments.length === 0 && (
          <p className="text-sm text-(--color-text-secondary)">No comments yet</p>
        )}
        {comments.map((c) => (
          <div key={c.id} className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-(--color-primary)/10 flex items-center justify-center text-xs font-medium text-(--color-primary) shrink-0">
              {c.user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-(--color-text)">{c.user.name}</span>
                <span className="text-xs text-(--color-text-secondary)">{format(new Date(c.createdAt), 'MMM d, h:mm a')}</span>
              </div>
              <p className="text-sm text-(--color-text) mt-0.5">{c.content}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
