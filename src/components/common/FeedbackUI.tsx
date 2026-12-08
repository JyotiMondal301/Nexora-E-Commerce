import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

export function ToastShelf() {
  const { toasts, dismissToast } = useMarketplace();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="pointer-events-auto flex items-center justify-between gap-3 bg-[#20211F] text-[#F8F7F4] px-4 py-3 border border-[#363834] shadow-md text-sm"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {toast.tone === 'error' ? (
              <AlertCircle className="h-4 w-4 text-[#E07A5F] shrink-0" />
            ) : toast.tone === 'info' ? (
              <Info className="h-4 w-4 text-[#B7C4B9] shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-[#74B38D] shrink-0" />
            )}
            <span className="truncate">{toast.title}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-[#A8A7A0] hover:text-white cursor-pointer p-1"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function StatusTag({
  status,
  label,
}: {
  status: 'positive' | 'warning' | 'danger' | 'neutral';
  label: string;
}) {
  const styles = {
    positive: 'bg-[#EEF4F0] text-[#27513B] border-[#C9DDD0]',
    warning: 'bg-[#FAF3E6] text-[#855814] border-[#E8D5B3]',
    danger: 'bg-[#FBECEC] text-[#8E2A2A] border-[#E9C3C3]',
    neutral: 'bg-[#F2F1EC] text-[#4C4C47] border-[#DCDAD2]',
  }[status];

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-medium border whitespace-nowrap ${styles}`}
    >
      {label}
    </span>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  tone = 'danger',
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  tone?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#20211F]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md bg-white border border-[#DEDBD2] p-6 shadow-lg space-y-4">
        <h2 id="confirm-dialog-title" className="text-lg font-semibold text-[#20211F]">
          {title}
        </h2>
        <p className="text-sm text-[#575650] leading-relaxed">{description}</p>
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium border border-[#DEDBD2] bg-white text-[#20211F] hover:bg-[#F8F7F4] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 text-sm font-medium text-white cursor-pointer ${
              tone === 'danger'
                ? 'bg-[#8E2A2A] hover:bg-[#732020]'
                : 'bg-[#315C46] hover:bg-[#274A38]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
