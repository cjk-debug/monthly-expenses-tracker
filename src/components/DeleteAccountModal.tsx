import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, X } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmReset: () => void;
}

export function DeleteAccountModal({
  isOpen,
  onClose,
  onConfirmReset,
}: DeleteAccountModalProps) {
  const { settings } = useSettings();
  const animationsEnabled = settings.appearance.animationsEnabled;
  const [confirmText, setConfirmText] = useState('');

  useEffect(() => {
    if (isOpen) setConfirmText('');
  }, [isOpen]);

  const isConfirmed = confirmText.trim() === 'DELETE';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={animationsEnabled ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: animationsEnabled ? 0.18 : 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-sm"
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            initial={animationsEnabled ? { opacity: 0, y: 12, scale: 0.98 } : false}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: animationsEnabled ? 0.2 : 0 }}
            className="relative z-10 w-full max-w-md luxury-glass rounded-2xl p-6 sm:p-7 space-y-5 border-[rgba(220,38,38,0.4)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[rgba(220,38,38,0.15)] border border-[rgba(220,38,38,0.35)] flex items-center justify-center shrink-0">
                  <AlertTriangle size={18} className="text-[var(--status-danger)]" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--status-danger)]">
                    Irreversible Action
                  </p>
                  <h2 id="delete-modal-title" className="font-serif text-xl font-semibold text-[var(--text-primary)]">
                    Reset All Data & Profile
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close confirmation dialog"
                className="min-h-[38px] min-w-[38px] rounded-xl border border-[var(--border-strong)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              This will permanently erase all transactions, custom categories, budget limits, recurring bills, and profile settings from local storage.
            </p>

            <div>
              <label
                htmlFor="confirm-delete-input"
                className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
              >
                Type DELETE to confirm
              </label>
              <input
                id="confirm-delete-input"
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="DELETE"
                className="w-full h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--status-danger)] focus:outline-none text-sm font-medium text-[var(--text-primary)]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 rounded-xl border border-[var(--border-strong)] text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!isConfirmed}
                onClick={() => {
                  if (!isConfirmed) return;
                  onConfirmReset();
                }}
                className="min-h-[42px] px-5 rounded-xl bg-[var(--status-danger)] text-[var(--accent-on)] text-sm font-semibold disabled:opacity-35 disabled:cursor-not-allowed hover:brightness-110 transition-all"
              >
                Erase & Reset
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
