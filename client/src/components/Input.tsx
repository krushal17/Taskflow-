import { forwardRef } from 'react';
import clsx from 'clsx';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="space-y-1">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-(--color-text) px-1">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx(
            'block w-full rounded-lg border px-3 py-2 text-sm transition-colors',
            'bg-(--color-bg) text-(--color-text)',
            'focus:outline-none focus:ring-2 focus:ring-(--color-primary) focus:border-transparent',
            error
              ? 'border-(--color-danger)'
              : 'border-(--color-border)',
            className,
          )}
          {...props}
        />
        {error && (
          <p className="text-sm text-(--color-danger) px-1">{error}</p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';
