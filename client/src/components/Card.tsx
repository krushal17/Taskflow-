import clsx from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'section' | 'article';
}

export function Card({ children, className, as: Tag = 'div' }: CardProps) {
  return (
    <Tag className={clsx(
      'rounded-xl border border-(--color-border) bg-(--color-bg) shadow-sm',
      className,
    )}>
      {children}
    </Tag>
  );
}
