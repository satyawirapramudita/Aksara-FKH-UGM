'use client';

import { CheckCircle2, AlertCircle, Loader2, Trash2 } from 'lucide-react';

/**
 * Figma-matched Loading Pop-up Modal (M_Modal / D_Modal / A_Modal / DA_Modal).
 */
export function LoadingModal({ open, label = 'Menyimpan perubahan...' }: { open: boolean; label?: string }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="status" aria-live="polite">
      <div className="modal text-center py-8 space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-forest-100 text-forest-800 grid place-items-center mx-auto">
          <Loader2 size={28} className="animate-spin" />
        </div>
        <div className="font-extrabold text-base text-forest-900">{label}</div>
        <p className="text-xs text-muted">Mohon tunggu sebentar, data sedang diproses dengan aman.</p>
      </div>
    </div>
  );
}

/**
 * Figma-matched Success Pop-up Modal.
 */
export function SuccessModal({
  open,
  title = 'Berhasil Disimpan',
  message,
  onClose,
}: {
  open: boolean;
  title?: string;
  message?: string;
  onClose?: () => void;
}) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal text-center py-8 space-y-4">
        <div className="w-14 h-14 rounded-full bg-forest-100 text-forest-800 grid place-items-center mx-auto">
          <CheckCircle2 size={30} />
        </div>
        <div className="font-extrabold text-lg text-forest-900">{title}</div>
        {message && <p className="text-sm text-muted">{message}</p>}
        {onClose && (
          <button type="button" onClick={onClose} className="btn btn-primary w-full mt-2">
            Lanjutkan
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Figma-matched Error Pop-up Modal with "Kembali" action.
 */
export function ErrorModal({
  open,
  title = 'Proses Gagal',
  message,
  onClose,
}: {
  open: boolean;
  title?: string;
  message: string;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="alertdialog" aria-modal="true">
      <div className="modal text-center py-7 space-y-4">
        <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 grid place-items-center mx-auto">
          <AlertCircle size={30} />
        </div>
        <div className="font-extrabold text-lg text-ink">{title}</div>
        <p className="text-sm text-muted">{message}</p>
        <button type="button" onClick={onClose} className="btn btn-outline w-full">
          Kembali
        </button>
      </div>
    </div>
  );
}

/**
 * Figma-matched Confirmation Modal (Delete photo, Delete cattle, Suspend account, etc.).
 */
export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Ya, Lanjutkan',
  danger = false,
  busy = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal space-y-4">
        <div className="flex items-start gap-3">
          {danger && (
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 grid place-items-center shrink-0">
              <Trash2 size={18} />
            </div>
          )}
          <div>
            <h3 className={`font-extrabold text-lg ${danger ? 'text-red-700' : 'text-forest-900'}`}>{title}</h3>
            <p className="text-sm text-muted mt-1.5 leading-relaxed">{description}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button type="button" onClick={onCancel} disabled={busy} className="btn btn-outline w-full">
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`btn w-full ${danger ? 'bg-red-700 text-white hover:bg-red-800' : 'btn-primary'}`}
          >
            {busy ? 'Memproses...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
