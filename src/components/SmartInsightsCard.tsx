import { CalendarClock, Flame, TrendingUp } from 'lucide-react';
import { Money } from './Money';
import type { SmartInsightsData } from '../types/finance';

interface SmartInsightsCardProps {
  insights: SmartInsightsData;
}

export function SmartInsightsCard({ insights }: SmartInsightsCardProps) {
  return (
    <section
      aria-label="Smart Insights"
      className="luxury-glass compact-card rounded-2xl p-6 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
              Portfolio Intelligence
            </p>
            <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
              Smart Insights
            </h2>
          </div>
          <span className="text-xs text-[var(--text-muted)] tabular-nums">
            {insights.daysElapsed > 0
              ? `Day ${insights.daysElapsed} of ${insights.daysInMonth}`
              : 'Upcoming period'}
          </span>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          <div className="py-3.5 first:pt-0 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[rgba(var(--accent-rgb),0.12)] border border-[rgba(var(--accent-rgb),0.24)] flex items-center justify-center shrink-0 mt-0.5">
                <Flame size={16} className="text-accent-strong" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Highest Spending Category
                </p>
                <p className="text-sm font-medium text-[var(--text-primary)] mt-1">
                  {insights.highestCategory ? insights.highestCategory.category : 'No expenses yet'}
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="font-serif text-lg font-semibold text-accent tabular-nums">
                <Money
                  amount={insights.highestCategory ? insights.highestCategory.amount : 0}
                />
              </p>
              {insights.highestCategory && (
                <p className="text-xs text-[var(--text-muted)] tabular-nums">
                  {insights.highestCategory.share}% of spend
                </p>
              )}
            </div>
          </div>

          <div className="py-3.5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[rgba(var(--accent-rgb),0.12)] border border-[rgba(var(--accent-rgb),0.24)] flex items-center justify-center shrink-0 mt-0.5">
                <TrendingUp size={16} className="text-accent-strong" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Average Daily Spend
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Run-rate across elapsed days
                </p>
              </div>
            </div>
            <p className="font-serif text-lg font-semibold text-[var(--text-primary)] tabular-nums shrink-0">
              <Money amount={insights.averageDailySpend} />
            </p>
          </div>

          <div className="py-3.5 last:pb-0 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[rgba(var(--accent-rgb),0.12)] border border-[rgba(var(--accent-rgb),0.24)] flex items-center justify-center shrink-0 mt-0.5">
                <CalendarClock size={16} className="text-accent-strong" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Projected Month-End Spend
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Linear pace through day {insights.daysInMonth}
                </p>
              </div>
            </div>
            <p className="font-serif text-lg font-semibold text-accent-strong tabular-nums shrink-0">
              <Money amount={insights.projectedMonthEndSpend} />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
