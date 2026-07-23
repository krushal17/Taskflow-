import { useDebounce } from '../hooks/useDebounce';
import { useEffect, useState, useRef } from 'react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChange, placeholder = 'Search...' }: SearchBarProps) {
  const [localValue, setLocalValue] = useState(value);
  const [focused, setFocused] = useState(false);
  const debouncedValue = useDebounce(localValue, 300);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    onChange(debouncedValue);
  }, [debouncedValue, onChange]);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  return (
    <div className="relative" onClick={() => inputRef.current?.focus()}>
      <svg
        className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--color-text-secondary)"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        ref={inputRef}
        type="text"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        className="block w-full rounded-lg border border-(--color-border) bg-(--color-bg) pl-10 pr-20 py-2 text-sm text-(--color-text) placeholder:text-(--color-text-secondary) focus:outline-none focus:ring-2 focus:ring-(--color-primary) focus:border-transparent transition-all duration-200"
      />
      <kbd className={`absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-(--color-text-secondary) border border-(--color-border) rounded px-1.5 py-0.5 transition-opacity duration-200 ${focused || localValue ? 'opacity-0' : 'opacity-100'}`}>
        Ctrl+/
      </kbd>
      {localValue && (
        <button
          onClick={(e) => { e.stopPropagation(); setLocalValue(''); }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-(--color-text-secondary) hover:text-(--color-text) transition-colors"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      )}
    </div>
  );
}
