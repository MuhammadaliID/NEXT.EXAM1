'use client';

import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import useToastStore from '@/features/toast/toastStore';

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export default function Toasts() {
  const toasts = useToastStore((state) => state.toasts);
  const remove = useToastStore((state) => state.remove);

  if (toasts.length === 0) return null;

  return (
    <div className="toasts">
      {toasts.map((item) => {
        const Icon = ICONS[item.type] || Info;
        return (
          <div key={item.id} className={`toast toast--${item.type}`} role="alert">
            <Icon size={18} className="toast__icon" />
            <span className="toast__message">{item.message}</span>
            <button
              type="button"
              className="toast__close"
              onClick={() => remove(item.id)}
              aria-label="Закрыть уведомление"
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
