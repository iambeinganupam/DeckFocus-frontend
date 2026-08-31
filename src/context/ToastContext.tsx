'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X, AlertTriangle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  toast: (message: string, type?: ToastType) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
  warning: (message: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, message, type }]);

      setTimeout(() => {
        removeToast(id);
      }, 4000);
    },
    [removeToast]
  );

  const success = useCallback(
    (message: string) => addToast(message, 'success'),
    [addToast]
  );
  const error = useCallback(
    (message: string) => addToast(message, 'error'),
    [addToast]
  );
  const info = useCallback(
    (message: string) => addToast(message, 'info'),
    [addToast]
  );
  const warning = useCallback(
    (message: string) => addToast(message, 'warning'),
    [addToast]
  );

  return (
    <ToastContext.Provider value={{ toast: addToast, success, error, info, warning }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none max-w-md w-full px-4">
        <AnimatePresence>
          {toasts.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto flex items-center justify-between p-4 rounded-xl shadow-lg border backdrop-blur-md ${
                item.type === 'success'
                  ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-100 shadow-emerald-950/40'
                  : item.type === 'error'
                  ? 'bg-rose-950/90 border-rose-500/30 text-rose-100 shadow-rose-950/40'
                  : item.type === 'warning'
                  ? 'bg-amber-950/90 border-amber-500/30 text-amber-100 shadow-amber-950/40'
                  : 'bg-slate-900/90 border-slate-700 text-slate-100 shadow-slate-950/40'
              }`}
            >
              <div className="flex items-center gap-3">
                {item.type === 'success' && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                )}
                {item.type === 'error' && (
                  <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                )}
                {item.type === 'warning' && (
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                )}
                {item.type === 'info' && (
                  <Info className="w-5 h-5 text-blue-400 shrink-0" />
                )}
                <span className="text-sm font-medium leading-relaxed">{item.message}</span>
              </div>
              <button
                onClick={() => removeToast(item.id)}
                className="ml-3 text-slate-400 hover:text-white transition p-1 rounded-md"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
