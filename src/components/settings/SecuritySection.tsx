import { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { ToggleSwitch } from '../ToggleSwitch';

interface SecuritySectionProps {
  onLockNow: () => void;
}

export function SecuritySection({ onLockNow }: SecuritySectionProps) {
  const { state, updateSecurity, notify } = useSettings();
  const { security } = state;

  const [pinDraft, setPinDraft] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const handleEnablePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(pinDraft)) {
      notify('PIN must be exactly 4 digits.', 'error');
      return;
    }
    if (pinDraft !== confirmPin) {
      notify('PIN confirmation does not match.', 'error');
      return;
    }
    updateSecurity({
      pinEnabled: true,
      pinCode: pinDraft,
    });
    setPinDraft('');
    setConfirmPin('');
  };

  const handleDisablePin = () => {
    updateSecurity({
      pinEnabled: false,
      pinCode: '',
    });
  };

  return (
    <div className="space-y-6 compact-stack">
      {/* Privacy & Balance Masking */}
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 space-y-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
            Discretion Controls
          </p>
          <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
            Privacy & Auto-Lock
          </h3>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] space-y-2">
          <ToggleSwitch
            id="toggle-hide-balances"
            label="Hide Balances & Amounts"
            description="Mask all monetary figures as •••• across the app until tapped or disabled"
            checked={security.hideBalances}
            onChange={(checked) => updateSecurity({ hideBalances: checked })}
          />

          <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <label
                htmlFor="auto-lock-select"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                Auto-Lock After Inactivity
              </label>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Automatically engages the PIN lock screen when idle (requires active PIN)
              </p>
            </div>
            <select
              id="auto-lock-select"
              value={security.autoLockMinutes}
              onChange={(e) =>
                updateSecurity({ autoLockMinutes: Number(e.target.value) })
              }
              className="h-10 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)]"
            >
              <option value={0}>Never</option>
              <option value={1}>After 1 minute</option>
              <option value={5}>After 5 minutes</option>
              <option value={15}>After 15 minutes</option>
              <option value={30}>After 30 minutes</option>
            </select>
          </div>
        </div>
      </section>

      {/* 4-Digit PIN Lock */}
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
              Access Protection
            </p>
            <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
              4-Digit App PIN Lock
            </h3>
          </div>

          {security.pinEnabled && (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onLockNow}
                className="min-h-[40px] px-4 rounded-xl gold-gradient-bg text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Lock size={14} />
                <span>Lock Now</span>
              </button>
              <button
                type="button"
                onClick={handleDisablePin}
                className="min-h-[40px] px-4 rounded-xl border border-[rgba(220,38,38,0.4)] text-xs font-medium text-[var(--status-danger)] hover:bg-[rgba(220,38,38,0.1)]"
              >
                Disable PIN
              </button>
            </div>
          )}
        </div>

        {security.pinEnabled ? (
          <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
            <ShieldCheck size={18} className="text-accent-strong shrink-0" aria-hidden="true" />
            <span>
              Your 4-digit PIN is active and engages automatically on reload. Update it below or click Lock Now to test.
            </span>
          </div>
        ) : null}

        <form onSubmit={handleEnablePin} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label
              htmlFor="new-pin-input"
              className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
            >
              {security.pinEnabled ? 'New 4-Digit PIN' : 'Set 4-Digit PIN'}
            </label>
            <input
              id="new-pin-input"
              type="password"
              inputMode="numeric"
              maxLength={4}
              placeholder="••••"
              value={pinDraft}
              onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
              className="w-full h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm tracking-[0.35em] text-[var(--text-primary)] tabular-nums"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-pin-input"
              className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
            >
              Confirm PIN
            </label>
            <input
              id="confirm-pin-input"
              type="password"
              inputMode="numeric"
              maxLength={4}
              placeholder="••••"
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              className="w-full h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm tracking-[0.35em] text-[var(--text-primary)] tabular-nums"
            />
          </div>

          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-xl border border-[rgba(var(--accent-rgb),0.4)] bg-[rgba(var(--accent-rgb),0.14)] hover:bg-[rgba(var(--accent-rgb),0.22)] text-xs font-semibold text-accent whitespace-nowrap"
          >
            {security.pinEnabled ? 'Update PIN' : 'Enable PIN Lock'}
          </button>
        </form>
      </section>
    </div>
  );
}
