import { useRef, useState } from 'react';
import { Download, FileJson, FileSpreadsheet, Trash2, Upload } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { DeleteAccountModal } from '../DeleteAccountModal';

interface DataManagementSectionProps {
  transactionCount: number;
  onExportAllCsv: () => void;
  onExportJsonBackup: () => void;
  onImportJsonBackup: (raw: unknown) => void;
  onResetAllData: () => void;
}

export function DataManagementSection({
  transactionCount,
  onExportAllCsv,
  onExportJsonBackup,
  onImportJsonBackup,
  onResetAllData,
}: DataManagementSectionProps) {
  const { state, formatDate, notify } = useSettings();
  const fileRef = useRef<HTMLInputElement>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onImportJsonBackup(parsed);
      } catch {
        notify('Unable to parse JSON backup file.', 'error');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const formattedBackup = state.lastBackupAt
    ? `${formatDate(state.lastBackupAt)} · ${new Date(state.lastBackupAt).toLocaleTimeString(
        'en-US',
        { hour: '2-digit', minute: '2-digit' }
      )}`
    : 'No backup created yet';

  return (
    <div className="space-y-6 compact-stack">
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
              Portable Archive
            </p>
            <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
              Export & Restore Data
            </h3>
          </div>
          <div className="text-xs text-[var(--text-muted)] tabular-nums">
            {transactionCount} ledger entries · Last backup:{' '}
            <span className="text-[var(--text-secondary)]">{formattedBackup}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={onExportAllCsv}
            className="luxury-glass-subtle rounded-2xl p-5 text-left hover:border-[var(--accent)] transition-colors space-y-3"
          >
            <span className="w-10 h-10 rounded-xl bg-[rgba(var(--accent-rgb),0.12)] border border-[rgba(var(--accent-rgb),0.25)] flex items-center justify-center">
              <FileSpreadsheet size={18} className="text-accent-strong" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5">
                <span>Export All CSV</span>
                <Download size={13} aria-hidden="true" />
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Download complete multi-month ledger for spreadsheets
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onExportJsonBackup}
            className="luxury-glass-subtle rounded-2xl p-5 text-left hover:border-[var(--accent)] transition-colors space-y-3"
          >
            <span className="w-10 h-10 rounded-xl bg-[rgba(var(--accent-rgb),0.12)] border border-[rgba(var(--accent-rgb),0.25)] flex items-center justify-center">
              <FileJson size={18} className="text-accent-strong" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5">
                <span>Export JSON Backup</span>
                <Download size={13} aria-hidden="true" />
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Full snapshot including profile, categories, and settings
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="luxury-glass-subtle rounded-2xl p-5 text-left hover:border-[var(--accent)] transition-colors space-y-3"
          >
            <span className="w-10 h-10 rounded-xl bg-[rgba(var(--accent-rgb),0.12)] border border-[rgba(var(--accent-rgb),0.25)] flex items-center justify-center">
              <Upload size={18} className="text-accent-strong" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Import JSON Backup
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Restore ledger and preferences from a saved backup file
              </p>
            </div>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Import JSON backup file"
          />
        </div>
      </section>

      {/* Danger Zone */}
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 border-[rgba(220,38,38,0.3)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--status-danger)]">
            Danger Zone
          </p>
          <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
            Reset All Data & Delete Account
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Clears every transaction, budget, and custom profile setting stored in this browser.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsDeleteModalOpen(true)}
          className="min-h-[44px] px-5 rounded-xl border border-[rgba(220,38,38,0.5)] bg-[rgba(220,38,38,0.12)] hover:bg-[rgba(220,38,38,0.22)] text-xs font-semibold text-[var(--status-danger)] inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
        >
          <Trash2 size={14} aria-hidden="true" />
          <span>Reset & Delete</span>
        </button>
      </section>

      <DeleteAccountModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirmReset={() => {
          setIsDeleteModalOpen(false);
          onResetAllData();
        }}
      />
    </div>
  );
}
