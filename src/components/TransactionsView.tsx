import { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { INCOME_CATEGORIES } from '../constants/categories';
import { useSettings } from '../context/SettingsContext';
import { filterTransactionsByMonth } from '../utils/finance';
import { Money } from './Money';
import { TransactionListSection } from './TransactionListSection';
import type { Transaction, TransactionType } from '../types/finance';

interface TransactionsViewProps {
  transactions: Transaction[];
  monthKey: string;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
  onAddNew: () => void;
  onExportCsv: () => void;
}

export function TransactionsView({
  transactions,
  monthKey,
  onEdit,
  onDelete,
  onAddNew,
  onExportCsv,
}: TransactionsViewProps) {
  const { state } = useSettings();
  const { categories } = state.budget;
  const { monthStartDay } = state.preferences;

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const allCategoryNames = useMemo(() => {
    const set = new Set<string>(categories.map((c) => c.name));
    INCOME_CATEGORIES.forEach((c) => set.add(c));
    return Array.from(set);
  }, [categories]);

  const monthlyTxs = useMemo(
    () => filterTransactionsByMonth(transactions, monthKey, monthStartDay),
    [transactions, monthKey, monthStartDay]
  );

  const filteredTxs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return monthlyTxs.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (q) {
        const matchesNote = tx.note.toLowerCase().includes(q);
        const matchesCat = tx.category.toLowerCase().includes(q);
        if (!matchesNote && !matchesCat) return false;
      }
      return true;
    });
  }, [monthlyTxs, searchQuery, typeFilter, categoryFilter]);

  const filteredTotal = useMemo(
    () =>
      filteredTxs.reduce(
        (acc, tx) => acc + (tx.type === 'income' ? tx.amount : -tx.amount),
        0
      ),
    [filteredTxs]
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 || typeFilter !== 'all' || categoryFilter !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
  };

  return (
    <div className="space-y-6 compact-stack">
      <section aria-label="Transaction Filters" className="luxury-glass compact-card rounded-2xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <label htmlFor="tx-search" className="sr-only">
                Search transactions
              </label>
              <input
                id="tx-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes or categories..."
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div
              role="group"
              aria-label="Filter by transaction type"
              className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] shrink-0"
            >
              {(['all', 'expense', 'income'] as const).map((t) => {
                const active = typeFilter === t;
                const label = t === 'all' ? 'All' : t === 'expense' ? 'Expenses' : 'Income';
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTypeFilter(t)}
                    className={`min-h-[34px] px-3.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[rgba(var(--accent-rgb),0.2)] text-accent border border-[rgba(var(--accent-rgb),0.38)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div>
              <label htmlFor="tx-category-filter" className="sr-only">
                Filter by category
              </label>
              <select
                id="tx-category-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full sm:w-48 h-11 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-xs font-medium text-[var(--text-primary)]"
              >
                <option value="all">All Categories</option>
                {allCategoryNames.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0">
            <div className="text-xs text-[var(--text-muted)] tabular-nums">
              <span>{filteredTxs.length} entries</span>
              <span aria-hidden="true" className="mx-1.5">
                ·
              </span>
              <span className="text-accent font-medium">
                <Money amount={filteredTotal} showSign={filteredTotal >= 0} />
              </span>
            </div>

            <button
              type="button"
              onClick={onExportCsv}
              className="min-h-[40px] px-4 rounded-xl border border-[rgba(var(--accent-rgb),0.32)] bg-[rgba(var(--accent-rgb),0.1)] hover:bg-[rgba(var(--accent-rgb),0.18)] text-xs font-medium text-accent inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Download size={14} aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </section>

      <TransactionListSection
        transactions={filteredTxs}
        onEdit={onEdit}
        onDelete={onDelete}
        onAddNew={onAddNew}
        emptyTitle={hasActiveFilters ? 'No matching transactions' : 'No transactions this period'}
        emptyDescription={
          hasActiveFilters
            ? 'Adjust your search query or filters to inspect other entries in this period.'
            : 'Record your first income or expense entry to establish this period’s ledger.'
        }
        emptyActionLabel={hasActiveFilters ? 'Reset Filters' : 'Add Transaction'}
        onEmptyAction={hasActiveFilters ? clearFilters : onAddNew}
      />
    </div>
  );
}
