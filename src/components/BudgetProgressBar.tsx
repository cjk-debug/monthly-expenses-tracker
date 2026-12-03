import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { getBudgetStatus } from '../utils/finance';
import { Money } from './Money';

interface BudgetProgressBarProps {
  spent: number;
  limit: number;
  showAmounts?: boolean;
  compact?: boolean;
}

export function BudgetProgressBar({
  spent,
  limit,
  showAmounts = true,
  compact = false,
}: BudgetProgressBarProps) {
  const { state } = useSettings();
  const { warnThreshold, alertThreshold } = state.budget;

  const status = getBudgetStatus(spent, limit, warnThreshold, alertThreshold);
  const fillWidth = Math.min(100, Math.max(0, status.percentage));

  const barStyle =
    status.state === 'exceeded'
      ? { backgroundColor: 'var(--status-danger)' }
      : status.state === 'warning'
        ? { backgroundColor: 'var(--status-warning)' }
        : status.state === 'unset'
          ? { backgroundColor: 'var(--border-strong)' }
          : undefined;

  const barClass = status.state === 'healthy' ? 'gold-gradient-bg' : '';

  const statusTextColor =
    status.state === 'exceeded'
      ? 'text-[var(--status-danger)]'
      : status.state === 'warning'
        ? 'text-[var(--status-warning)]'
        : status.state === 'unset'
          ? 'text-[var(--text-muted)]'
          : 'text-accent';

  return (
    <div className="space-y-2">
      <div
        className={`w-full overflow-hidden rounded-full bg-[var(--bg-track)] ${
          compact ? 'h-1.5' : 'h-2'
        }`}
        role="progressbar"
        aria-valuenow={status.percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Budget usage ${status.percentage}%`}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${barClass}`}
          style={{ width: `${fillWidth}%`, ...barStyle }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        {showAmounts && (
          <span className="text-[var(--text-secondary)] tabular-nums">
            <Money amount={spent} />
            <span className="text-[var(--text-muted)]"> / </span>
            {limit > 0 ? <Money amount={limit} /> : 'No limit'}
          </span>
        )}

        <span className={`inline-flex items-center gap-1.5 font-medium tabular-nums ${statusTextColor}`}>
          {status.state === 'exceeded' && <AlertCircle size={13} aria-hidden="true" />}
          {status.state === 'warning' && <AlertTriangle size={13} aria-hidden="true" />}
          {status.state === 'healthy' && <CheckCircle2 size={13} aria-hidden="true" />}
          <span>
            {status.state === 'unset'
              ? status.label
              : `${status.percentage}% · ${status.label}`}
          </span>
        </span>
      </div>
    </div>
  );
}
