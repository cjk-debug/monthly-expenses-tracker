import { ArrowRight, Bell, Plus } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import {
  computeCategorySpend,
  computeEffectiveBudget,
  computeMonthlySummary,
  computeSmartInsights,
  computeUpcomingRecurringBills,
  filterTransactionsByMonth,
} from '../utils/finance';
import { BudgetProgressBar } from './BudgetProgressBar';
import { CategoryIcon } from './CategoryIcon';
import { Money } from './Money';
import { SmartInsightsCard } from './SmartInsightsCard';
import { SummaryCards } from './SummaryCards';
import type { PageTab, Transaction } from '../types/finance';

interface DashboardViewProps {
  transactions: Transaction[];
  monthKey: string;
  onNavigate: (tab: PageTab) => void;
  onAddTransaction: () => void;
  onEditTransaction: (tx: Transaction) => void;
}

export function DashboardView({
  transactions,
  monthKey,
  onNavigate,
  onAddTransaction,
  onEditTransaction,
}: DashboardViewProps) {
  const { state, formatDate } = useSettings();
  const { monthStartDay } = state.preferences;
  const { categories, overallMonthlyLimit, categoryLimits, rolloverUnused } = state.budget;
  const { profile, reminders } = state;

  const summary = computeMonthlySummary(transactions, monthKey, monthStartDay);
  const { effectiveLimit, rolloverAmount } = computeEffectiveBudget(
    overallMonthlyLimit,
    transactions,
    monthKey,
    monthStartDay,
    rolloverUnused
  );

  const monthlyTxs = filterTransactionsByMonth(transactions, monthKey, monthStartDay);
  const recentTxs = monthlyTxs.slice(0, 6);
  const categorySpend = computeCategorySpend(
    transactions,
    monthKey,
    monthStartDay,
    categories
  );
  const topCategories = categorySpend.slice(0, 4);
  const insights = computeSmartInsights(
    transactions,
    monthKey,
    new Date(),
    monthStartDay,
    categories
  );

  const upcomingBills = reminders.billRemindersEnabled
    ? computeUpcomingRecurringBills(reminders.recurring, reminders.daysBeforeDue)
    : [];

  const goalTarget = Math.max(0, profile.savingsGoalAmount);
  const retained = Math.max(0, summary.remainingBalance);
  const goalPct = goalTarget > 0 ? Math.min(100, Math.round((retained / goalTarget) * 100)) : 0;
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (goalPct / 100) * circumference;
  const incomePct =
    profile.monthlyIncomeTarget > 0
      ? Math.round((summary.totalIncome / profile.monthlyIncomeTarget) * 100)
      : 0;

  return (
    <div className="space-y-6 compact-stack">
      <SummaryCards summary={summary} overallBudgetLimit={effectiveLimit} />

      {upcomingBills.length > 0 && (
        <section
          aria-label="Upcoming Bill Reminders"
          className="luxury-glass-subtle rounded-2xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-[rgba(var(--accent-rgb),0.14)] border border-[rgba(var(--accent-rgb),0.3)] flex items-center justify-center shrink-0">
              <Bell size={14} className="text-accent-strong" aria-hidden="true" />
            </span>
            <p className="text-xs sm:text-sm text-[var(--text-primary)] truncate">
              <span className="font-semibold text-accent">Upcoming bill:</span>{' '}
              {upcomingBills[0].item.title} (
              <Money amount={upcomingBills[0].item.amount} />) due{' '}
              {upcomingBills[0].daysUntil === 0
                ? 'today'
                : `in ${upcomingBills[0].daysUntil} ${
                    upcomingBills[0].daysUntil === 1 ? 'day' : 'days'
                  }`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="text-xs font-medium text-accent hover:underline whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            Manage Recurring
          </button>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6 compact-stack">
          <section
            aria-label="Monthly Budget Pace"
            className="luxury-glass compact-card rounded-2xl p-6"
          >
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
                  Capital Guardrail
                </p>
                <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
                  Monthly Budget Pace
                </h2>
                {rolloverAmount > 0 && (
                  <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
                    Includes <Money amount={rolloverAmount} /> rollover from prior cycle
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('budgets')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 min-h-[36px] px-2"
              >
                <span>Manage Limits</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>

            <BudgetProgressBar spent={summary.totalExpenses} limit={effectiveLimit} />

            {topCategories.length > 0 && (
              <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] space-y-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  Leading Categories
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                  {topCategories.map((item) => {
                    const limit = categoryLimits[item.category] ?? 0;
                    return (
                      <div key={item.category} className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-2 font-medium text-[var(--text-primary)] truncate">
                            <CategoryIcon category={item.category} categories={categories} size={14} />
                            <span className="truncate">{item.category}</span>
                          </span>
                          <span className="text-[var(--text-secondary)] tabular-nums shrink-0">
                            <Money amount={item.amount} />
                          </span>
                        </div>
                        <BudgetProgressBar
                          spent={item.amount}
                          limit={limit}
                          showAmounts={false}
                          compact
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          <section
            aria-label="Recent Transactions"
            className="luxury-glass compact-card rounded-2xl p-6"
          >
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
                  Ledger Activity
                </p>
                <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
                  Recent Transactions
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('transactions')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 min-h-[36px] px-2"
              >
                <span>View All</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>

            {recentTxs.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-[var(--text-muted)]">
                  No transactions recorded for this period yet.
                </p>
                <button
                  type="button"
                  onClick={onAddTransaction}
                  className="mt-4 inline-flex items-center gap-2 min-h-[40px] px-4 rounded-xl border border-[rgba(var(--accent-rgb),0.35)] bg-[rgba(var(--accent-rgb),0.1)] text-xs font-semibold text-accent hover:bg-[rgba(var(--accent-rgb),0.2)] transition-colors"
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>Record First Entry</span>
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border-subtle)]">
                {recentTxs.map((tx) => {
                  const isIncome = tx.type === 'income';
                  return (
                    <li key={tx.id}>
                      <button
                        type="button"
                        onClick={() => onEditTransaction(tx)}
                        className="w-full compact-row py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-hover)] -mx-2 px-2 rounded-xl transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-9 h-9 rounded-xl bg-[rgba(var(--accent-rgb),0.1)] border border-[rgba(var(--accent-rgb),0.22)] flex items-center justify-center shrink-0">
                            <CategoryIcon category={tx.category} categories={categories} size={16} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                              {tx.note || tx.category}
                            </p>
                            <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                              {tx.category} · {formatDate(tx.date)}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`font-serif text-base font-semibold tabular-nums shrink-0 ${
                            isIncome ? 'text-accent' : 'text-[var(--text-primary)]'
                          }`}
                        >
                          <Money
                            amount={tx.amount}
                            showSign={isIncome}
                            forceNegativeSign={!isIncome}
                          />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <div className="lg:col-span-5 space-y-6 compact-stack">
          {/* Live Savings Goal & Income Target Ring synced with Profile */}
          <section
            aria-label="Savings Goal Progress"
            className="luxury-glass compact-card rounded-2xl p-6"
          >
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
                  Wealth Objective
                </p>
                <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
                  Savings Goal Progress
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="text-xs font-medium text-accent hover:opacity-80 whitespace-nowrap"
              >
                Edit Goal
              </button>
            </div>

            <div className="flex items-center gap-5">
              <div className="relative w-20 h-20 shrink-0" data-testid="dashboard-savings-ring">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    stroke="var(--bg-track)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeOffset}
                    className="transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-serif text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                    {goalPct}%
                  </span>
                </div>
              </div>

              <div className="min-w-0 space-y-1">
                <p className="font-serif text-lg font-semibold text-[var(--text-primary)] tabular-nums">
                  <Money amount={retained} />{' '}
                  <span className="text-xs font-sans font-normal text-[var(--text-muted)]">
                    of <Money amount={goalTarget} />
                  </span>
                </p>
                <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                  Target date: {formatDate(profile.savingsGoalDate)}
                </p>
                {profile.monthlyIncomeTarget > 0 && (
                  <p className="text-xs text-[var(--text-muted)] tabular-nums">
                    Income target: <Money amount={profile.monthlyIncomeTarget} /> ({incomePct}% met)
                  </p>
                )}
              </div>
            </div>
          </section>

          <SmartInsightsCard insights={insights} />

          <section
            aria-label="Category Allocation"
            className="luxury-glass compact-card rounded-2xl p-6"
          >
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
                  Allocation Mix
                </p>
                <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
                  Spending by Category
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('insights')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 min-h-[36px] px-2"
              >
                <span>Full Analytics</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>

            {categorySpend.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] py-4">
                Category distribution will appear once expenses are logged for this period.
              </p>
            ) : (
              <ul className="space-y-3.5">
                {categorySpend.slice(0, 6).map((item) => (
                  <li key={item.category} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="inline-flex items-center gap-2 text-[var(--text-primary)] font-medium truncate">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.category}</span>
                      </span>
                      <span className="text-[var(--text-secondary)] tabular-nums shrink-0">
                        <Money amount={item.amount} /> · {item.percentage}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[var(--bg-track)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(100, item.percentage)}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
