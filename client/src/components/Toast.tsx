import { useEffect, useState, useCallback, createContext, useContext } from 'react';
import clsx from 'clsx';

type ToastPosition = 'top-right' | 'bottom-right';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  undo?: boolean;
}

interface ToastContextValue {
  addToast: (message: string, type?: Toast['type'], undo?: boolean) => void;
  addUndoToast: (message: string, onUndo: () => void) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

export function ToastProvider({ children, position = 'bottom-right' }: { children: React.ReactNode; position?: ToastPosition }) {
  const [toasts, setToasts] = useState<(Toast & { onUndo?: () => void })[]>([]);

  const addToast = useCallback((message: string, type: Toast['type'] = 'info', undo?: boolean) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, type, undo }]);
  }, []);

  const addUndoToast = useCallback((message: string, onUndo: () => void) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, type: 'info', undo: true, onUndo }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, addUndoToast }}>
      {children}
      <div className={clsx('fixed z-50 flex flex-col gap-2', position === 'top-right' ? 'top-4 right-4' : 'bottom-4 right-4')}>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onRemove }: { toast: Toast & { onUndo?: () => void }; onRemove: (id: string) => void }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onRemove(toast.id), 300);
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  const handleUndo = () => {
    toast.onUndo?.();
    setVisible(false);
    setTimeout(() => onRemove(toast.id), 300);
  };

  return (
    <div
      className={clsx(
        'px-4 py-3 rounded-lg shadow-lg text-sm font-medium transition-all duration-300 max-w-sm flex items-center gap-3',
        visible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0',
        toast.type === 'success' && 'bg-green-600 text-white',
        toast.type === 'error' && 'bg-red-600 text-white',
        toast.type === 'info' && 'bg-(--color-primary) text-white',
      )}
    >
      <span className="flex-1">{toast.message}</span>
      {toast.undo && (
        <button
          onClick={handleUndo}
          className="text-sm font-bold underline hover:no-underline whitespace-nowrap"
        >
          Undo
        </button>
      )}
    </div>
  );
}
