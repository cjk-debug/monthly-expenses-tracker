import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { getCurrencyMeta } from '../constants/currencies';
import { useSettings } from '../context/SettingsContext';
import {
  computeCategorySpend,
  computeEffectiveBudget,
  computeMonthlySummary,
} from '../utils/finance';
import { BudgetProgressBar } from './BudgetProgressBar';
import { CategoryIcon } from './CategoryIcon';
import { Money } from './Money';
import type { Transaction } from '../types/finance';

interface BudgetsViewProps {
  transactions: Transaction[];
  monthKey: string;
}

export function BudgetsView({ transactions, monthKey }: BudgetsViewProps) {
  const {
    state,
    setOverallBudget,
    setCategoryLimit,
  } = useSettings();
  const { monthStartDay, currency } = state.preferences;
  const {
    categories,
    overallMonthlyLimit,
    categoryLimits,
    warnThreshold,
    alertThreshold,
    rolloverUnused,
  } = state.budget;

  const summary = computeMonthlySummary(transactions, monthKey, monthStartDay);
  const categorySpend = computeCategorySpend(
    transactions,
    monthKey,
    monthStartDay,
    categories
  );
  const spendMap = new Map(categorySpend.map((c) => [c.category, c.amount]));
  const currencyMeta = getCurrencyMeta(currency);
  const { effectiveLimit, rolloverAmount } = computeEffectiveBudget(
    overallMonthlyLimit,
    transactions,
    monthKey,
    monthStartDay,
    rolloverUnused
  );

  const [overallInput, setOverallInput] = useState(String(overallMonthlyLimit));
  const [overallError, setOverallError] = useState('');

  const [categoryInputs, setCategoryInputs] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const cat of categories) {
      map[cat.name] = String(categoryLimits[cat.name] ?? 0);
    }
    return map;
  });

  useEffect(() => {
    setOverallInput(String(overallMonthlyLimit));
    const map: Record<string, string> = {};
    for (const cat of categories) {
      map[cat.name] = String(categoryLimits[cat.name] ?? 0);
    }
    setCategoryInputs(map);
  }, [overallMonthlyLimit, categoryLimits, categories]);

  const handleOverallSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(overallInput);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setOverallError('Enter a budget limit greater than zero.');
      return;
    }
    setOverallError('');
    setOverallBudget(parsed);
  };

  const handleCategorySave = (categoryName: string) => {
    const parsed = Number(categoryInputs[categoryName]);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    setCategoryLimit(categoryName, parsed);
  };

  const totalAllocated = categories.reduce(
    (sum, cat) => sum + (categoryLimits[cat.name] ?? 0),
    0
  );

  return (
    <div className="space-y-6 compact-stack">
      <section
        aria-label="Overall Monthly Budget"
        className="luxury-glass compact-card rounded-2xl p-6 sm:p-7"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
              Primary Capital Ceiling
            </p>
            <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)] mt-1">
              Overall Monthly Budget
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-1 tabular-nums">
              Category allocations total <Money amount={totalAllocated} /> · Amber at{' '}
              {warnThreshold}%, crimson at {alertThreshold}%
              {rolloverAmount > 0 ? (
                <>
                  {' '}
                  · +<Money amount={rolloverAmount} /> rollover
                </>
              ) : (
                ''
              )}
              .
            </p>
          </div>

          <form onSubmit={handleOverallSubmit} className="flex items-start gap-2.5 shrink-0">
            <div>
              <label htmlFor="overall-budget-input" className="sr-only">
                Overall monthly budget limit
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-serif text-base text-accent-strong">
                  {currencyMeta.symbol}
                </span>
                <input
                  id="overall-budget-input"
                  type="number"
                  min="1"
                  step="any"
                  value={overallInput}
                  onChange={(e) => {
                    setOverallInput(e.target.value);
                    if (overallError) setOverallError('');
                  }}
                  className="w-40 sm:w-44 h-11 pl-9 pr-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm font-medium text-[var(--text-primary)] tabular-nums"
                />
              </div>
              {overallError && (
                <p role="alert" className="mt-1 text-xs text-[var(--status-danger)]">
                  {overallError}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl gold-gradient-bg text-xs font-semibold hover:brightness-105 transition-all whitespace-nowrap"
            >
              Update Cap
            </button>
          </form>
        </div>

        <BudgetProgressBar spent={summary.totalExpenses} limit={effectiveLimit} />
      </section>

      <section aria-label="Per-Category Budget Limits">
        <div className="mb-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
            Envelope Allocations
          </p>
          <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
            Category Limits
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((cat) => {
            const spent = spendMap.get(cat.name) ?? 0;
            const limit = categoryLimits[cat.name] ?? 0;
            const inputVal = categoryInputs[cat.name] ?? '0';
            const isDirty = Number(inputVal) !== limit;

            return (
              <div key={cat.id} className="luxury-glass compact-card rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[rgba(var(--accent-rgb),0.1)] border border-[rgba(var(--accent-rgb),0.22)] flex items-center justify-center shrink-0">
                      <CategoryIcon category={cat.name} categories={categories} size={17} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] tabular-nums">
                        Spent <Money amount={spent} />
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <label htmlFor={`limit-${cat.id}`} className="sr-only">
                      {cat.name} monthly limit
                    </label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-accent-strong">
                        {currencyMeta.symbol}
                      </span>
                      <input
                        id={`limit-${cat.id}`}
                        type="number"
                        min="0"
                        step="any"
                        value={inputVal}
                        onChange={(e) =>
                          setCategoryInputs((prev) => ({
                            ...prev,
                            [cat.name]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleCategorySave(cat.name);
                          }
                        }}
                        className="w-28 h-9 pl-7 pr-2.5 rounded-lg bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-xs text-[var(--text-primary)] tabular-nums"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCategorySave(cat.name)}
                      aria-label={`Save ${cat.name} limit`}
                      className={`min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center transition-colors ${
                        isDirty
                          ? 'gold-gradient-bg'
                          : 'border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-muted)] hover:text-accent hover:border-[rgba(var(--accent-rgb),0.4)]'
                      }`}
                    >
                      <Check size={14} />
                    </button>
                  </div>
                </div>

                <BudgetProgressBar spent={spent} limit={limit} compact />
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
