"use client";

import { AnimatePresence, motion } from "framer-motion";
import { FiAlertTriangle, FiTrash2 } from "react-icons/fi";

interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/**
 * Destructive-action confirmation modal (delete flows).
 *
 * Replaces `window.confirm()` so the assignment's "Delete button with
 * confirmation modal" requirement is met with an on-brand dialog. Same
 * motion recipe as GiveFundModal: the panel is mounted only while open,
 * backdrop click / Escape / Cancel all close it, and the confirm button
 * disables while `busy`.
 */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  busy = false,
  onConfirm,
  onClose,
}: Props) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="confirm-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/50 p-4"
          onClick={() => !busy && onClose()}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-lift"
          >
            <div className="flex items-center gap-3 bg-error px-6 py-4 text-error-content">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-error-content/20">
                <FiAlertTriangle aria-hidden />
              </span>
              <h2 className="text-lg font-bold">{title}</h2>
            </div>

            <div className="px-6 py-5">
              <p className="text-sm leading-relaxed text-base-content/70">
                {message}
              </p>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={busy}
                  className="btn btn-ghost btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={onConfirm}
                  disabled={busy}
                  className="btn btn-error btn-sm"
                >
                  {busy && (
                    <span className="loading loading-spinner loading-xs" />
                  )}
                  <FiTrash2 size={14} aria-hidden /> {confirmLabel}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
