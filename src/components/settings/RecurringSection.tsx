import { useEffect, useState } from 'react';
import { CalendarPlus, Plus, Trash2 } from 'lucide-react';
import { getCurrencyMeta } from '../../constants/currencies';
import { useSettings } from '../../context/SettingsContext';
import { getTodayDateString } from '../../utils/finance';
import { CategoryIcon } from '../CategoryIcon';
import { Money } from '../Money';
import { ToggleSwitch } from '../ToggleSwitch';
import type { RecurringExpense, RecurringFrequency } from '../../types/finance';

interface RecurringSectionProps {
  onPostRecurringNow: (item: RecurringExpense) => void;
}

export function RecurringSection({ onPostRecurringNow }: RecurringSectionProps) {
  const {
    state,
    formatDate,
    updateReminders,
    setRecurring,
    notify,
  } = useSettings();
  const { reminders } = state;
  const { categories } = state.budget;
  const currencyMeta = getCurrencyMeta(state.preferences.currency);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(categories[0]?.name ?? 'Rent');
  const [frequency, setFrequency] = useState<RecurringFrequency>('Monthly');
  const [nextDueDate, setNextDueDate] = useState(getTodayDateString());

  useEffect(() => {
    if (!categories.some((c) => c.name === category)) {
      setCategory(categories[0]?.name ?? 'Other');
    }
  }, [categories, category]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(amount);
    if (title.trim().length < 2) {
      notify('Enter a title for the recurring expense.', 'error');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      notify('Enter a valid amount greater than zero.', 'error');
      return;
    }

    const item: RecurringExpense = {
      id: `rec-${Date.now()}`,
      title: title.trim(),
      amount: parsedAmount,
      category,
      frequency,
      nextDueDate,
      active: true,
    };
    setRecurring([item, ...reminders.recurring]);
    setTitle('');
    setAmount('');
  };

  return (
    <div className="space-y-6 compact-stack">
      {/* Reminder Preferences */}
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 space-y-5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
            Notifications & Cadence
          </p>
          <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
            Bill & Logging Reminders
          </h3>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] space-y-2">
          <div className="space-y-3 pb-3">
            <ToggleSwitch
              id="toggle-bill-reminders"
              label="Upcoming Bill Reminders"
              description="Highlight due recurring obligations on your Executive Overview"
              checked={reminders.billRemindersEnabled}
              onChange={(checked) => updateReminders({ billRemindersEnabled: checked })}
            />
            {reminders.billRemindersEnabled && (
              <div className="flex items-center justify-between gap-4 pl-1">
                <label
                  htmlFor="days-before-due"
                  className="text-xs text-[var(--text-secondary)]"
                >
                  Remind days before due date
                </label>
                <select
                  id="days-before-due"
                  value={reminders.daysBeforeDue}
                  onChange={(e) =>
                    updateReminders({ daysBeforeDue: Number(e.target.value) })
                  }
                  className="h-9 px-3 rounded-lg bg-[var(--bg-input)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)]"
                >
                  {[1, 2, 3, 5, 7, 14].map((d) => (
                    <option key={d} value={d}>
                      {d} {d === 1 ? 'day' : 'days'} before
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-2">
            <ToggleSwitch
              id="toggle-daily-reminder"
              label="Daily Expense Logging Reminder"
              description="Evening prompt to reconcile daily card & cash outflows"
              checked={reminders.dailyLoggingReminder}
              onChange={(checked) => updateReminders({ dailyLoggingReminder: checked })}
            />
            {reminders.dailyLoggingReminder && (
              <div className="flex items-center justify-between gap-4 pl-1">
                <label
                  htmlFor="daily-reminder-time"
                  className="text-xs text-[var(--text-secondary)]"
                >
                  Preferred reminder time
                </label>
                <input
                  id="daily-reminder-time"
                  type="time"
                  value={reminders.dailyReminderTime}
                  onChange={(e) => updateReminders({ dailyReminderTime: e.target.value })}
                  className="h-9 px-3 rounded-lg bg-[var(--bg-input)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)] tabular-nums"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recurring Expenses Manager */}
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 space-y-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
            Standing Commitments
          </p>
          <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
            Recurring Expenses & EMIs
          </h3>
        </div>

        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pb-5 border-b border-[var(--border-subtle)]">
          <div className="lg:col-span-2">
            <label htmlFor="rec-title" className="sr-only">
              Recurring title
            </label>
            <input
              id="rec-title"
              type="text"
              placeholder="e.g., Private Club Dues, Lease, EMI"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-xs text-[var(--text-primary)]"
            />
          </div>

          <div>
            <label htmlFor="rec-amount" className="sr-only">
              Amount
            </label>
            <input
              id="rec-amount"
              type="number"
              min="1"
              placeholder={`Amount (${currencyMeta.symbol})`}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-xs text-[var(--text-primary)] tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="rec-category" className="sr-only">
              Category
            </label>
            <select
              id="rec-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-11 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)]"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="rec-frequency" className="sr-only">
              Frequency
            </label>
            <select
              id="rec-frequency"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as RecurringFrequency)}
              className="w-full h-11 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)]"
            >
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
              <option value="Yearly">Yearly</option>
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-3">
            <label
              htmlFor="rec-due"
              className="text-xs text-[var(--text-muted)] whitespace-nowrap"
            >
              Next Due Date
            </label>
            <input
              id="rec-due"
              type="date"
              value={nextDueDate}
              onChange={(e) => setNextDueDate(e.target.value)}
              className="h-11 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)] tabular-nums"
            />
          </div>

          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl gold-gradient-bg text-xs font-semibold inline-flex items-center gap-1.5 hover:brightness-105 whitespace-nowrap"
            >
              <Plus size={14} />
              <span>Add Recurring</span>
            </button>
          </div>
        </form>

        {reminders.recurring.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] py-4 text-center">
            No recurring commitments configured.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)]">
            {reminders.recurring.map((item) => (
              <li
                key={item.id}
                className="compact-row py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[rgba(var(--accent-rgb),0.1)] border border-[rgba(var(--accent-rgb),0.22)] flex items-center justify-center shrink-0">
                    <CategoryIcon category={item.category} categories={categories} size={16} />
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        item.active
                          ? 'text-[var(--text-primary)]'
                          : 'text-[var(--text-muted)] line-through'
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
                      {item.frequency} · {item.category} · Due {formatDate(item.nextDueDate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <span className="font-serif text-base font-semibold text-[var(--text-primary)] tabular-nums">
                    <Money amount={item.amount} />
                  </span>

                  <button
                    type="button"
                    onClick={() => onPostRecurringNow(item)}
                    title="Record this recurring expense now and advance due date"
                    className="min-h-[34px] px-3 rounded-lg border border-[rgba(var(--accent-rgb),0.3)] bg-[rgba(var(--accent-rgb),0.09)] hover:bg-[rgba(var(--accent-rgb),0.18)] text-xs font-medium text-accent inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <CalendarPlus size={13} />
                    <span>Log Now</span>
                  </button>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.active}
                    aria-label={`Toggle ${item.title}`}
                    onClick={() =>
                      setRecurring(
                        reminders.recurring.map((r) =>
                          r.id === item.id ? { ...r, active: !r.active } : r
                        )
                      )
                    }
                    className={`h-6 w-10 rounded-full border transition-colors relative shrink-0 ${
                      item.active
                        ? 'gold-gradient-bg border-transparent'
                        : 'bg-[var(--bg-track)] border-[var(--border-strong)]'
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full transition-transform ${
                        item.active
                          ? 'translate-x-5 bg-[var(--accent-on)]'
                          : 'translate-x-0.5 bg-[var(--text-muted)]'
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setRecurring(reminders.recurring.filter((r) => r.id !== item.id))
                    }
                    aria-label={`Delete recurring ${item.title}`}
                    className="min-h-[34px] min-w-[34px] rounded-lg text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[rgba(220,38,38,0.14)] flex items-center justify-center"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
