import { useEffect } from 'react';
import type { ToastItem } from '@state';
import { useToastStore, selectToasts } from '@state';

const DISMISS_MS = 3000;

/** Stacked, auto-dismissing toast notifications (bottom-center). */
export function Toast() {
  const toasts = useToastStore(selectToasts);
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[7] flex -translate-x-1/2 flex-col items-center gap-2">
      {toasts.map((toast) => (
        <ToastRow key={toast.id} toast={toast} />
      ))}
    </div>
  );
}

function ToastRow({ toast }: { toast: ToastItem }) {
  const removeToast = useToastStore((s) => s.removeToast);

  useEffect(() => {
    const timer = window.setTimeout(() => removeToast(toast.id), DISMISS_MS);
    return () => clearTimeout(timer);
  }, [toast.id, removeToast]);

  return (
    <div className="toast rounded-full bg-black/80 px-4 py-2 text-sm font-medium text-white shadow-lg backdrop-blur">
      {toast.message}
    </div>
  );
}
