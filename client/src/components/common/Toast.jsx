import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const toastStyles = {
  success: {
    badge: 'bg-emerald-600/12 text-emerald-800 border-emerald-600/25',
    icon: CheckCircle2,
  },
  error: {
    badge: 'bg-red-700/12 text-red-800 border-red-700/25',
    icon: AlertCircle,
  },
  info: {
    badge: 'bg-[#C93A1D]/12 text-[#C93A1D] border-[#C93A1D]/25',
    icon: Info,
  },
};

export const ToastContainer = ({ toasts = [], onRemove }) => {
  if (!toasts.length) return null;

  return (
    <div
      className="fixed z-[110] bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] tablet:bottom-5 right-3 left-3 tablet:left-auto tablet:right-5 flex flex-col gap-3 tablet:max-w-sm pointer-events-none"
      role="region"
      aria-label="Notifications"
    >
      {toasts.map((toast) => {
        const config = toastStyles[toast.type] || toastStyles.success;
        const Icon = config.icon;

        return (
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            className="pointer-events-auto wl-glass-elevated px-4 py-3.5 rounded-[22px] flex items-start gap-3 animate-slide-in"
          >
            <div
              className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 ${config.badge}`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <h4 className="text-xs font-bold text-text-primary tracking-tight">
                {toast.title}
              </h4>
              {toast.message && (
                <p className="text-xs font-medium text-text-secondary mt-0.5 leading-snug break-words">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onRemove(toast.id)}
              aria-label="Dismiss notification"
              className="min-w-[44px] min-h-[44px] -mr-2 -my-1.5 flex items-center justify-center rounded-full text-text-secondary hover:text-text-primary hover:bg-white/60 transition-opacity wl-press cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
