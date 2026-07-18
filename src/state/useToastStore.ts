import { create } from 'zustand';

export interface ToastItem {
  id: number;
  message: string;
}

interface ToastStore {
  toasts: ToastItem[];
  addToast: (message: string) => void;
  removeToast: (id: number) => void;
}

let nextId = 1;

/** Transient toast notifications (auto-dismissed by the Toast component). */
export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  addToast: (message) =>
    set((s) => ({ toasts: [...s.toasts, { id: nextId++, message }] })),
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const selectToasts = (s: ToastStore): ToastItem[] => s.toasts;
