import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirmar',
  onConfirm,
  onCancel,
  destructive = false,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={onCancel} className="relative z-50">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <DialogPanel className="bg-white rounded-[20px] shadow-[0_20px_60px_rgba(15,23,42,0.18)] p-6 max-w-sm w-full animate-float-in">
          <DialogTitle className="text-base font-bold text-[#1A365D] mb-2">{title}</DialogTitle>
          <p className="text-sm text-[#666666] mb-6">{message}</p>
          <div className="flex gap-3 justify-end">
            <button
              onClick={onCancel}
              className="px-4 py-2 rounded-xl border border-[#e2e8f0] text-sm font-medium text-[#666666] hover:border-[#1A365D] hover:text-[#1A365D] transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={onConfirm}
              className={`px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:-translate-y-0.5 ${
                destructive
                  ? 'bg-[#dc2626] shadow-[0_4px_12px_rgba(220,38,38,0.35)] hover:shadow-[0_6px_16px_rgba(220,38,38,0.4)]'
                  : 'bg-[#F37021] shadow-[0_4px_12px_rgba(243,112,33,0.35)] hover:shadow-[0_6px_16px_rgba(243,112,33,0.4)]'
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
