import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { INCOME_CATEGORIES } from '../constants/categories';
import { getCurrencyMeta } from '../constants/currencies';
import { useSettings } from '../context/SettingsContext';
import { getTodayDateString, validateTransactionInput } from '../utils/finance';
import { CategoryIcon } from './CategoryIcon';
import type {
  Transaction,
  TransactionCategory,
  TransactionType,
} from '../types/finance';

interface TransactionModalProps {
  isOpen: boolean;
  editingTransaction: Transaction | null;
  defaultMonthKey: string;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    type: TransactionType;
    amount: number;
    category: TransactionCategory;
    date: string;
    note: string;
  }) => void;
}

export function TransactionModal({
  isOpen,
  editingTransaction,
  defaultMonthKey,
  onClose,
  onSave,
}: TransactionModalProps) {
  const { state } = useSettings();
  const expenseCategories = state.budget.categories;
  const currency = state.preferences.currency;
  const defaultType = state.preferences.defaultTransactionType;
  const defaultCategory = state.preferences.defaultCategory;
  const animationsEnabled = state.appearance.animationsEnabled;

  const [type, setType] = useState<TransactionType>(defaultType);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<TransactionCategory>(defaultCategory);
  const [date, setDate] = useState(getTodayDateString());
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<
    Partial<Record<'amount' | 'category' | 'date' | 'note', string>>
  >({});

  useEffect(() => {
    if (!isOpen) return;

    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(String(editingTransaction.amount));
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setNote(editingTransaction.note);
    } else {
      const today = getTodayDateString();
      const defaultDate = today.startsWith(defaultMonthKey) ? today : `${defaultMonthKey}-01`;
      setType(defaultType);
      setAmount('');
      const fallbackExpense =
        expenseCategories.find((c) => c.name === defaultCategory)?.name ??
        expenseCategories[0]?.name ??
        'Other';
      setCategory(defaultType === 'expense' ? fallbackExpense : INCOME_CATEGORIES[0]);
      setDate(defaultDate);
      setNote('');
    }
    setErrors({});
  }, [
    isOpen,
    editingTransaction,
    defaultMonthKey,
    defaultType,
    defaultCategory,
    expenseCategories,
  ]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const categoryList: { name: string; color?: string }[] =
    type === 'expense'
      ? expenseCategories.map((c) => ({ name: c.name, color: c.color }))
      : INCOME_CATEGORIES.map((name) => ({ name }));

  const currencyMeta = getCurrencyMeta(currency);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const nextNames =
      nextType === 'expense'
        ? expenseCategories.map((c) => c.name)
        : [...INCOME_CATEGORIES];
    if (!nextNames.includes(category)) {
      setCategory(nextNames[0] ?? 'Other');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateTransactionInput({
      amount,
      category,
      date,
      type,
      note,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    onSave({
      id: editingTransaction?.id,
      type,
      amount: validation.parsedAmount,
      category,
      date,
      note: note.trim(),
    });
  };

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
            aria-labelledby="tx-modal-title"
            initial={animationsEnabled ? { opacity: 0, y: 16, scale: 0.98 } : false}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: animationsEnabled ? 0.22 : 0, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-lg luxury-glass rounded-2xl p-6 sm:p-7 max-h-[90vh] overflow-y-auto z-10"
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
                  {editingTransaction ? 'Modify Ledger Entry' : 'New Ledger Entry'}
                </p>
                <h2
                  id="tx-modal-title"
                  className="font-serif text-2xl font-semibold text-[var(--text-primary)] mt-1"
                >
                  {editingTransaction ? 'Edit Transaction' : 'Record Transaction'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close transaction modal"
                className="min-h-[40px] min-w-[40px] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] hover:bg-[var(--bg-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2">
                  Entry Type
                </span>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)]">
                  <button
                    type="button"
                    onClick={() => handleTypeChange('expense')}
                    className={`min-h-[40px] rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                      type === 'expense'
                        ? 'bg-[rgba(var(--accent-rgb),0.2)] text-accent border border-[rgba(var(--accent-rgb),0.4)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent'
                    }`}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTypeChange('income')}
                    className={`min-h-[40px] rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                      type === 'income'
                        ? 'bg-[rgba(var(--accent-rgb),0.2)] text-accent border border-[rgba(var(--accent-rgb),0.4)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent'
                    }`}
                  >
                    Income
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="tx-amount"
                    className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
                  >
                    Amount ({currencyMeta.code})
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-serif text-lg text-accent-strong">
                      {currencyMeta.symbol}
                    </span>
                    <input
                      id="tx-amount"
                      type="number"
                      step="any"
                      min="0"
                      inputMode="decimal"
                      placeholder="0"
                      value={amount}
                      onChange={(e) => {
                        setAmount(e.target.value);
                        if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
                      }}
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-[var(--text-primary)] font-serif text-xl tabular-nums"
                    />
                  </div>
                  {errors.amount && (
                    <p role="alert" className="mt-1.5 text-xs text-[var(--status-danger)]">
                      {errors.amount}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="tx-date"
                    className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
                  >
                    Date
                  </label>
                  <input
                    id="tx-date"
                    type="date"
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                    }}
                    className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)] tabular-nums"
                  />
                  {errors.date && (
                    <p role="alert" className="mt-1.5 text-xs text-[var(--status-danger)]">
                      {errors.date}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2">
                  Category
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {categoryList.map((cat) => {
                    const active = category === cat.name;
                    return (
                      <button
                        key={cat.name}
                        type="button"
                        onClick={() => setCategory(cat.name)}
                        className={`min-h-[42px] px-3 py-2 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                          active
                            ? 'bg-[rgba(var(--accent-rgb),0.16)] border-[var(--accent)] text-accent'
                            : 'bg-[var(--bg-input)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <CategoryIcon
                          category={cat.name}
                          categories={expenseCategories}
                          color={cat.color}
                          size={16}
                        />
                        <span className="text-xs font-medium truncate">{cat.name}</span>
                      </button>
                    );
                  })}
                </div>
                {errors.category && (
                  <p role="alert" className="mt-1.5 text-xs text-[var(--status-danger)]">
                    {errors.category}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="tx-note"
                  className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
                >
                  Note / Description
                </label>
                <input
                  id="tx-note"
                  type="text"
                  maxLength={120}
                  placeholder="e.g., Private dining, monthly lease, advisory retainer"
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value);
                    if (errors.note) setErrors((prev) => ({ ...prev, note: undefined }));
                  }}
                  className="w-full h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)]"
                />
                {errors.note && (
                  <p role="alert" className="mt-1.5 text-xs text-[var(--status-danger)]">
                    {errors.note}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] px-5 rounded-xl border border-[var(--border-strong)] text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-6 rounded-xl gold-gradient-bg text-sm font-semibold hover:brightness-105 active:scale-[0.99] transition-all whitespace-nowrap shadow-[0_6px_20px_-6px_rgba(var(--accent-rgb),0.5)]"
                >
                  {editingTransaction ? 'Save Changes' : 'Add Transaction'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
