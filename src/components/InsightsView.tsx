import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useSettings } from '../context/SettingsContext';
import {
  computeCategorySpend,
  computeDailySpendSeries,
  computeSixMonthComparison,
  computeSmartInsights,
  computeWeekdaySpend,
} from '../utils/finance';
import { Money } from './Money';
import { SmartInsightsCard } from './SmartInsightsCard';
import type { Transaction } from '../types/finance';

interface InsightsViewProps {
  transactions: Transaction[];
  monthKey: string;
}

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
}

interface LuxuryTooltipProps {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  label?: string;
  prefixLabel?: string;
}

function LuxuryTooltip({
  active,
  payload,
  label,
  prefixLabel,
}: LuxuryTooltipProps) {
  const { formatCurrency } = useSettings();
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div
      className="rounded-xl backdrop-blur-md border border-[rgba(var(--accent-rgb),0.35)] px-3.5 py-2.5 shadow-xl text-xs"
      style={{ backgroundColor: 'var(--bg-tooltip)' }}
    >
      {label && (
        <p className="text-[11px] uppercase tracking-[0.14em] text-accent-strong mb-1.5">
          {prefixLabel ? `${prefixLabel} ${label}` : label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="text-[var(--text-secondary)]">{entry.name}</span>
            <span className="font-serif font-semibold text-[var(--text-primary)] tabular-nums">
              {formatCurrency(Number(entry.value ?? 0), { maskable: true })}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function InsightsView({ transactions, monthKey }: InsightsViewProps) {
  const { state, formatCompactCurrency } = useSettings();
  const { categories } = state.budget;
  const { monthStartDay, firstDayOfWeek } = state.preferences;
  const { accent, theme } = state.appearance;
  const { hideBalances } = state.security;

  const categorySpend = computeCategorySpend(
    transactions,
    monthKey,
    monthStartDay,
    categories
  );
  const dailySeries = computeDailySpendSeries(transactions, monthKey, monthStartDay);
  const sixMonthSeries = computeSixMonthComparison(
    transactions,
    monthKey,
    monthStartDay
  );
  const weekdaySeries = computeWeekdaySpend(
    transactions,
    monthKey,
    monthStartDay,
    firstDayOfWeek
  );
  const insights = computeSmartInsights(
    transactions,
    monthKey,
    new Date(),
    monthStartDay,
    categories
  );
  const totalCategorySpend = categorySpend.reduce((s, c) => s + c.amount, 0);
  const chartThemeKey = `${theme}-${accent}`;

  return (
    <div className="space-y-6 compact-stack">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 flex flex-col">
          <SmartInsightsCard insights={insights} />
        </div>

        <section
          aria-label="Spending by Category Chart"
          className="lg:col-span-7 luxury-glass compact-card rounded-2xl p-6 flex flex-col justify-between"
        >
          <div className="mb-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
              Distribution
            </p>
            <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
              Spending by Category
            </h2>
          </div>

          {categorySpend.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-[var(--text-muted)]">
              No expense entries logged for this period yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-6 h-64 min-h-[256px] w-full relative">
                <ResponsiveContainer width="100%" height={256}>
                  <PieChart>
                    <Pie
                      data={categorySpend}
                      dataKey="amount"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={94}
                      paddingAngle={2}
                      stroke="var(--bg-base)"
                      strokeWidth={2}
                      isAnimationActive={false}
                    >
                      {categorySpend.map((entry) => (
                        <Cell key={entry.category} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<LuxuryTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                  <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    Total Outflow
                  </span>
                  <span className="font-serif text-lg font-semibold text-accent tabular-nums mt-0.5">
                    <Money amount={totalCategorySpend} compact />
                  </span>
                </div>
              </div>

              <ul className="md:col-span-6 space-y-2">
                {categorySpend.map((item) => (
                  <li
                    key={item.category}
                    className="flex items-center justify-between gap-3 text-xs py-1 border-b border-[var(--border-subtle)] last:border-0"
                  >
                    <span className="inline-flex items-center gap-2 text-[var(--text-primary)] truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.category}</span>
                    </span>
                    <span className="text-[var(--text-secondary)] tabular-nums shrink-0">
                      <Money amount={item.amount} /> · {item.percentage}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section
          aria-label="Daily Spending Trend"
          className="luxury-glass compact-card rounded-2xl p-6"
        >
          <div className="mb-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
              Velocity
            </p>
            <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
              Daily Spending Curve
            </h2>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height={288} key={`area-${chartThemeKey}`}>
              <AreaChart data={dailySeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="accentAreaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.42} />
                    <stop offset="95%" stopColor="var(--accent)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-strong)' }}
                  tickLine={false}
                  interval={4}
                />
                <YAxis
                  tickFormatter={(val) =>
                    hideBalances ? '••' : formatCompactCurrency(Number(val))
                  }
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={62}
                />
                <Tooltip content={<LuxuryTooltip prefixLabel="Day" />} />
                <Area
                  type="monotone"
                  dataKey="expense"
                  name="Daily Spend"
                  stroke="var(--accent)"
                  strokeWidth={2}
                  fill="url(#accentAreaGradient)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section
          aria-label="Six Month Comparison"
          className="luxury-glass compact-card rounded-2xl p-6"
        >
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
                Semi-Annual Horizon
              </p>
              <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
                6-Month Cashflow Comparison
              </h2>
            </div>
            <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)] shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm"
                  style={{ backgroundColor: 'var(--accent)' }}
                  aria-hidden="true"
                />
                <span>Income</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm"
                  style={{ backgroundColor: 'var(--chart-neutral)' }}
                  aria-hidden="true"
                />
                <span>Expenses</span>
              </span>
            </div>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height={288} key={`sixmo-${chartThemeKey}`}>
              <BarChart data={sixMonthSeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-strong)' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(val) =>
                    hideBalances ? '••' : formatCompactCurrency(Number(val))
                  }
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={62}
                />
                <Tooltip content={<LuxuryTooltip />} />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="var(--accent)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={24}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill="var(--chart-neutral)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={24}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Weekday Spending Rhythm ordered by First Day of Week preference */}
      <section
        aria-label="Weekday Spending Rhythm"
        className="luxury-glass compact-card rounded-2xl p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
              Weekly Cadence · Starts {firstDayOfWeek === 'sunday' ? 'Sunday' : 'Monday'}
            </p>
            <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
              Spending by Day of Week
            </h2>
          </div>
          <span className="text-xs text-[var(--text-muted)]">
            {weekdaySeries.map((d) => d.label).join(' → ')}
          </span>
        </div>

        <div className="h-56">
          <ResponsiveContainer width="100%" height={224} key={`wk-${chartThemeKey}-${firstDayOfWeek}`}>
            <BarChart data={weekdaySeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="var(--border-subtle)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--border-strong)' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(val) =>
                  hideBalances ? '••' : formatCompactCurrency(Number(val))
                }
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={62}
              />
              <Tooltip content={<LuxuryTooltip />} />
              <Bar
                dataKey="amount"
                name="Total Spend"
                fill="var(--accent)"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
