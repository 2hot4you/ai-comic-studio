import { create } from 'zustand';

export type ToastVariant = 'default' | 'success' | 'error' | 'warning';

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  duration: number;
}

interface ToastState {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

let toastCounter = 0;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  addToast: (toast) => {
    const id = `toast-${++toastCounter}-${Date.now()}`;
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id }],
    }));
    // Auto-remove after duration
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, toast.duration);
  },
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
  clearToasts: () => set({ toasts: [] }),
}));

// Convenience functions
export function toast(title: string, description?: string) {
  useToastStore.getState().addToast({ title, description, variant: 'default', duration: 3000 });
}

export function toastSuccess(title: string, description?: string) {
  useToastStore.getState().addToast({ title, description, variant: 'success', duration: 3000 });
}

export function toastError(title: string, description?: string) {
  useToastStore.getState().addToast({ title, description, variant: 'error', duration: 5000 });
}

export function toastWarning(title: string, description?: string) {
  useToastStore.getState().addToast({ title, description, variant: 'warning', duration: 4000 });
}
