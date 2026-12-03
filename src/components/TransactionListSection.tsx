import { Pencil, Receipt, Trash2 } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { groupTransactionsByDate } from '../utils/finance';
import { CategoryIcon } from './CategoryIcon';
import { Money } from './Money';
import type { Transaction } from '../types/finance';

interface TransactionListSectionProps {
  transactions: Transaction[];
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
  onAddNew?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
}

export function TransactionListSection({
  transactions,
  onEdit,
  onDelete,
  onAddNew,
  emptyTitle = 'No entries recorded',
  emptyDescription = 'Your ledger for this period is clear. Record an income or expense entry to begin tracking.',
  emptyActionLabel = 'Add Transaction',
  onEmptyAction,
}: TransactionListSectionProps) {
  const { state } = useSettings();
  const { categories } = state.budget;
  const { dateFormat } = state.preferences;

  if (transactions.length === 0) {
    return (
      <div className="luxury-glass rounded-2xl p-10 text-center flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-2xl bg-[rgba(var(--accent-rgb),0.12)] border border-[rgba(var(--accent-rgb),0.26)] flex items-center justify-center mb-4">
          <Receipt size={22} className="text-accent-strong" aria-hidden="true" />
        </div>
        <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
          {emptyTitle}
        </h3>
        <p className="mt-2 text-sm text-[var(--text-muted)] max-w-md">
          {emptyDescription}
        </p>
        {(onEmptyAction || onAddNew) && (
          <button
            type="button"
            onClick={onEmptyAction ?? onAddNew}
            className="mt-5 min-h-[42px] px-5 rounded-xl gold-gradient-bg text-sm font-semibold hover:brightness-105 transition-all whitespace-nowrap"
          >
            {emptyActionLabel}
          </button>
        )}
      </div>
    );
  }

  const groups = groupTransactionsByDate(transactions, new Date(), dateFormat);

  return (
    <div className="space-y-5">
      {groups.map((group) => (
        <div key={group.date} className="luxury-glass rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between gap-4 bg-[var(--bg-hover)]">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold uppercase tracking-[0.16em] text-accent-strong">
                {group.label}
              </span>
              <span aria-hidden="true" className="text-[var(--text-muted)]">
                ·
              </span>
              <span className="text-[var(--text-muted)] tabular-nums">{group.date}</span>
            </div>
            <span className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
              Net <Money amount={group.netTotal} showSign={group.netTotal >= 0} />
            </span>
          </div>

          <ul className="divide-y divide-[var(--border-subtle)]">
            {group.items.map((tx) => {
              const titleText = tx.note || tx.category;
              const isIncome = tx.type === 'income';
              return (
                <li
                  key={tx.id}
                  className="group compact-row px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[var(--bg-hover)] transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[rgba(var(--accent-rgb),0.1)] border border-[rgba(var(--accent-rgb),0.22)] flex items-center justify-center shrink-0">
                      <CategoryIcon category={tx.category} categories={categories} size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {titleText}
                      </p>
                      <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mt-0.5 truncate">
                        <span>{tx.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{isIncome ? 'Income' : 'Expense'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`font-serif text-base sm:text-lg font-semibold tabular-nums ${
                        isIncome ? 'text-accent' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      <Money
                        amount={tx.amount}
                        showSign={isIncome}
                        forceNegativeSign={!isIncome}
                      />
                    </span>

                    <div className="flex items-center gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => onEdit(tx)}
                        aria-label={`Edit ${titleText}`}
                        className="min-h-[36px] min-w-[36px] rounded-lg text-[var(--text-muted)] hover:text-accent hover:bg-[rgba(var(--accent-rgb),0.15)] flex items-center justify-center transition-colors"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(tx)}
                        aria-label={`Delete ${titleText}`}
                        className="min-h-[36px] min-w-[36px] rounded-lg text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[rgba(220,38,38,0.14)] flex items-center justify-center transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
