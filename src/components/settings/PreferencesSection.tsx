import { CURRENCIES } from '../../constants/currencies';
import { useSettings } from '../../context/SettingsContext';
import type {
  CurrencyCode,
  DateFormatStyle,
  FirstDayOfWeek,
  NumberFormatStyle,
  TransactionType,
} from '../../types/finance';

export function PreferencesSection() {
  const { state, updatePreferences } = useSettings();
  const { preferences } = state;
  const { categories } = state.budget;

  return (
    <div className="space-y-6 compact-stack">
      {/* Regional & Formatting */}
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 space-y-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
            Regional Standards
          </p>
          <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
            Currency & Formatting
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="pref-currency"
              className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
            >
              Default Currency
            </label>
            <select
              id="pref-currency"
              value={preferences.currency}
              onChange={(e) =>
                updatePreferences({ currency: e.target.value as CurrencyCode })
              }
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)]"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} {c.code} · {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2">
              Number Grouping Format
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)]">
              {(
                [
                  { id: 'indian', label: '1,00,000' },
                  { id: 'international', label: '100,000' },
                ] as { id: NumberFormatStyle; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={preferences.numberFormat === opt.id}
                  onClick={() => updatePreferences({ numberFormat: opt.id })}
                  className={`min-h-[36px] rounded-lg text-xs font-medium tabular-nums transition-all ${
                    preferences.numberFormat === opt.id
                      ? 'bg-[rgba(var(--accent-rgb),0.2)] text-accent border border-[rgba(var(--accent-rgb),0.4)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="pref-date-format"
              className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
            >
              Date Display Format
            </label>
            <select
              id="pref-date-format"
              value={preferences.dateFormat}
              onChange={(e) =>
                updatePreferences({ dateFormat: e.target.value as DateFormatStyle })
              }
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)]"
            >
              <option value="YYYY-MM-DD">2026-12-02 (ISO)</option>
              <option value="DD/MM/YYYY">02/12/2026 (DD/MM/YYYY)</option>
              <option value="MM/DD/YYYY">12/02/2026 (MM/DD/YYYY)</option>
              <option value="MMM D, YYYY">Dec 2, 2026 (Editorial)</option>
            </select>
          </div>

          <div>
            <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2">
              First Day of Week
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)]">
              {(
                [
                  { id: 'monday', label: 'Monday' },
                  { id: 'sunday', label: 'Sunday' },
                ] as { id: FirstDayOfWeek; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={preferences.firstDayOfWeek === opt.id}
                  onClick={() => updatePreferences({ firstDayOfWeek: opt.id })}
                  className={`min-h-[36px] rounded-lg text-xs font-medium transition-all ${
                    preferences.firstDayOfWeek === opt.id
                      ? 'bg-[rgba(var(--accent-rgb),0.2)] text-accent border border-[rgba(var(--accent-rgb),0.4)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Ledger & Cycle Defaults */}
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 space-y-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
            Ledger Automation
          </p>
          <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
            Billing Cycle & Entry Defaults
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label
              htmlFor="pref-month-start"
              className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
            >
              Budget Month Start Day
            </label>
            <select
              id="pref-month-start"
              value={preferences.monthStartDay}
              onChange={(e) =>
                updatePreferences({ monthStartDay: Number(e.target.value) })
              }
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)] tabular-nums"
            >
              {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
                <option key={day} value={day}>
                  Day {day} of month
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2">
              Default Entry Type
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)]">
              {(['expense', 'income'] as TransactionType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={preferences.defaultTransactionType === t}
                  onClick={() => updatePreferences({ defaultTransactionType: t })}
                  className={`min-h-[36px] rounded-lg text-xs font-medium capitalize transition-all ${
                    preferences.defaultTransactionType === t
                      ? 'bg-[rgba(var(--accent-rgb),0.2)] text-accent border border-[rgba(var(--accent-rgb),0.4)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="pref-default-category"
              className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
            >
              Default Expense Category
            </label>
            <select
              id="pref-default-category"
              value={preferences.defaultCategory}
              onChange={(e) =>
                updatePreferences({ defaultCategory: e.target.value })
              }
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)]"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>
    </div>
  );
}
