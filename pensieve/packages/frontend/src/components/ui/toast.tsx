import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { cn } from '@/utils/cn';
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  InformationCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/solid';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue>({
  addToast: () => {},
  removeToast: () => {},
});

let globalAddToast: ToastContextValue['addToast'] = () => {};

export function useToast() {
  const context = useContext(ToastContext);
  return context;
}

export function toast(type: ToastType, message: string) {
  globalAddToast({ type, message });
}

const TOAST_ICONS: Record<ToastType, typeof CheckCircleIcon> = {
  success: CheckCircleIcon,
  error: ExclamationCircleIcon,
  info: InformationCircleIcon,
  warning: ExclamationCircleIcon,
};

const TOAST_STYLES: Record<ToastType, string> = {
  success: 'border-accent-green/30 bg-accent-green/10 text-accent-green',
  error: 'border-accent-red/30 bg-accent-red/10 text-accent-red',
  info: 'border-brand/30 bg-brand/10 text-brand',
  warning: 'border-accent-orange/30 bg-accent-orange/10 text-accent-orange',
};

function ToastItem({
  toast: t,
  onRemove,
}: {
  toast: Toast;
  onRemove: (id: string) => void;
}) {
  const [isExiting, setIsExiting] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      setIsExiting(true);
      setTimeout(() => onRemove(t.id), 300);
    }, 3000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [t.id, onRemove]);

  const Icon = TOAST_ICONS[t.type];

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-sm',
        'min-w-[300px] max-w-[420px]',
        'bg-surface-card/95 dark:bg-surface-card-dark/95',
        'border-border dark:border-border-dark',
        isExiting ? 'animate-slide-out' : 'animate-slide-in',
      )}
      style={{
        animation: isExiting
          ? 'slideOut 0.3s ease-out forwards'
          : 'slideIn 0.3s ease-out forwards',
      }}
    >
      <Icon className={cn('h-5 w-5 flex-shrink-0', TOAST_STYLES[t.type])} />
      <span className="flex-1 text-sm text-text-primary dark:text-text-primary-dark">
        {t.message}
      </span>
      <button
        onClick={() => {
          setIsExiting(true);
          setTimeout(() => onRemove(t.id), 300);
        }}
        className="flex-shrink-0 text-text-tertiary hover:text-text-primary dark:text-text-tertiary-dark dark:hover:text-text-primary-dark"
      >
        <XMarkIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

let toastCounter = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = `toast-${++toastCounter}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    globalAddToast = addToast;
  }, [addToast]);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <div className="fixed right-4 top-4 z-[9999] flex flex-col gap-2">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
