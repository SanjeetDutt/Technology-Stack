import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ToastContext } from './toastContext';
import styles from './Toast.module.less';

interface ToastState {
  message: string;
  icon: string;
  position: 'bottom-right' | 'bottom-left';
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (message: string, options?: { icon?: string; position?: 'bottom-right' | 'bottom-left' }) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      setToast({
        message,
        icon: options?.icon ?? 'info',
        position: options?.position ?? 'bottom-right',
      });
      timerRef.current = window.setTimeout(() => {
        setToast(null);
        timerRef.current = null;
      }, 2200);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`${styles.toast} ${
            toast.position === 'bottom-left' ? styles.bottomLeft : styles.bottomRight
          }`}
        >
          <span className={`material-symbols-outlined ${styles.icon}`} aria-hidden="true">
            {toast.icon}
          </span>
          <span className={styles.message}>{toast.message}</span>
        </div>
      )}
    </ToastContext.Provider>
  );
}
