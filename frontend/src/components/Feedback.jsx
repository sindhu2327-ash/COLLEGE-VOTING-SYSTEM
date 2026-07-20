import Modal from "./Modal";
import { FiAlertTriangle } from "react-icons/fi";

export const ConfirmDialog = ({ open, onClose, onConfirm, title, message, confirmLabel = "Confirm", danger = true }) => (
  <Modal open={open} onClose={onClose} title={title} size="sm">
    <div className="flex gap-3">
      <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${danger ? "bg-accent-rose/15 text-accent-rose" : "bg-brand-500/15 text-brand-500"}`}>
        <FiAlertTriangle size={18} />
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-300">{message}</p>
    </div>
    <div className="mt-6 flex justify-end gap-3">
      <button onClick={onClose} className="btn-secondary">
        Cancel
      </button>
      <button onClick={onConfirm} className={danger ? "btn-danger" : "btn-primary"}>
        {confirmLabel}
      </button>
    </div>
  </Modal>
);

export const EmptyState = ({ icon: Icon, title, message, action }) => (
  <div className="glass-panel flex flex-col items-center justify-center gap-3 p-12 text-center">
    {Icon && (
      <div className="rounded-2xl bg-brand-500/10 p-4 text-brand-500">
        <Icon size={28} />
      </div>
    )}
    <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-white">{title}</h3>
    {message && <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">{message}</p>}
    {action}
  </div>
);
