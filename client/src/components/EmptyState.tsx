import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  variant?: 'empty' | 'search';
}

export function EmptyState({ title, description, actionLabel, onAction, variant = 'empty' }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 animate-in fade-in duration-300">
      <div className="mb-6 text-(--color-border)">
        {variant === 'search' ? (
          <svg className="h-20 w-20" viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="1">
            <circle cx="34" cy="34" r="14" stroke="currentColor" />
            <path d="M44 44l10 10" strokeLinecap="round" />
            <path d="M20 64h40" strokeLinecap="round" opacity="0.3" />
            <path d="M24 58h32" strokeLinecap="round" opacity="0.2" />
          </svg>
        ) : (
          <svg className="h-20 w-20" viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="1">
            <rect x="18" y="12" width="44" height="56" rx="6" stroke="currentColor" />
            <path d="M18 28h44" stroke="currentColor" />
            <path d="M30 40h20" strokeLinecap="round" opacity="0.4" />
            <path d="M30 48h14" strokeLinecap="round" opacity="0.3" />
            <path d="M30 56h8" strokeLinecap="round" opacity="0.2" />
            <circle cx="58" cy="18" r="6" fill="var(--color-primary)" stroke="none" />
            <path d="M56 18h4M58 16v4" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        )}
      </div>
      <h3 className="text-lg font-semibold text-(--color-text) mb-1">{title}</h3>
      {description && (
        <p className="text-(--color-text-secondary) text-sm mb-6 text-center max-w-sm">{description}</p>
      )}
      {actionLabel && onAction && (
        <Button onClick={onAction}>{actionLabel}</Button>
      )}
    </div>
  );
}
