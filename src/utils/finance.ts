import {
  CATEGORY_CHART_COLORS,
  DEFAULT_CATEGORY_DEFINITIONS,
  EXPENSE_CATEGORIES,
} from '../constants/categories';
import { getCurrencyMeta } from '../constants/currencies';
import type {
  BudgetStatusInfo,
  CategoryDefinition,
  CategorySpendItem,
  CurrencyCode,
  DailySpendPoint,
  DateFormatStyle,
  FirstDayOfWeek,
  MonthlySummary,
  NumberFormatStyle,
  RecurringExpense,
  RecurringFrequency,
  SixMonthPoint,
  SmartInsightsData,
  Transaction,
  TransactionCategory,
  TransactionType,
  UserProfile,
} from '../types/finance';

export function getMonthKey(input: Date | string): string {
  if (typeof input === 'string') {
    return input.slice(0, 7);
  }
  const year = input.getFullYear();
  const month = String(input.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getTodayDateString(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftMonth(monthKey: string, delta: number): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const target = new Date(year, monthIndex + delta, 1);
  return getMonthKey(target);
}

export function formatMonthLabel(monthKey: string, short = false): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const date = new Date(Number(yearStr), Number(monthStr) - 1, 1);
  return date.toLocaleDateString('en-US', {
    month: short ? 'short' : 'long',
    year: short ? '2-digit' : 'numeric',
  });
}

export function formatDate(
  dateStr: string,
  dateFormat: DateFormatStyle = 'YYYY-MM-DD'
): string {
  if (!dateStr) return '';
  let normalized = dateStr;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    normalized = getTodayDateString(parsed);
  }
  const [y, m, d] = normalized.split('-');
  if (dateFormat === 'DD/MM/YYYY') return `${d}/${m}/${y}`;
  if (dateFormat === 'MM/DD/YYYY') return `${m}/${d}/${y}`;
  if (dateFormat === 'MMM D, YYYY') {
    const dt = new Date(Number(y), Number(m) - 1, Number(d));
    return dt.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
  return normalized;
}

export const formatDisplayDate = formatDate;

export interface WeekdaySpendPoint {
  dayIndex: number;
  label: string;
  amount: number;
}

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function getOrderedWeekdays(
  firstDayOfWeek: FirstDayOfWeek = 'monday'
): { dayIndex: number; label: string }[] {
  const order = firstDayOfWeek === 'sunday' ? [0, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6, 0];
  return order.map((dayIndex) => ({
    dayIndex,
    label: WEEKDAY_LABELS[dayIndex],
  }));
}

export function computeWeekdaySpend(
  transactions: Transaction[],
  monthKey: string,
  monthStartDay = 1,
  firstDayOfWeek: FirstDayOfWeek = 'monday'
): WeekdaySpendPoint[] {
  const monthlyExpenses = filterTransactionsByMonth(
    transactions,
    monthKey,
    monthStartDay
  ).filter((tx) => tx.type === 'expense');

  const totals = new Array<number>(7).fill(0);
  for (const tx of monthlyExpenses) {
    const [y, m, d] = tx.date.split('-').map(Number);
    const dayIdx = new Date(y, m - 1, d).getDay();
    totals[dayIdx] += tx.amount;
  }

  return getOrderedWeekdays(firstDayOfWeek).map(({ dayIndex, label }) => ({
    dayIndex,
    label,
    amount: totals[dayIndex],
  }));
}

export function getDaysInMonth(monthKey: string): number {
  const [yearStr, monthStr] = monthKey.split('-');
  return new Date(Number(yearStr), Number(monthStr), 0).getDate();
}

export interface CycleBounds {
  start: string;
  end: string;
  daysCount: number;
}

export function getCycleBounds(monthKey: string, monthStartDay = 1): CycleBounds {
  const clampedStart = Math.min(28, Math.max(1, Math.floor(monthStartDay)));
  const [yearStr, monthStr] = monthKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);

  if (clampedStart === 1) {
    const daysCount = new Date(year, month, 0).getDate();
    return {
      start: `${monthKey}-01`,
      end: `${monthKey}-${String(daysCount).padStart(2, '0')}`,
      daysCount,
    };
  }

  const prevMonthKey = shiftMonth(monthKey, -1);
  const [py, pm] = prevMonthKey.split('-').map(Number);
  const startDate = new Date(py, pm - 1, clampedStart);
  const endDate = new Date(year, month - 1, clampedStart - 1);
  const daysCount =
    Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  const fmt = (dt: Date) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
      dt.getDate()
    ).padStart(2, '0')}`;

  return {
    start: fmt(startDate),
    end: fmt(endDate),
    daysCount,
  };
}

export function getCycleMonthKeyForDate(dateStr: string, monthStartDay = 1): string {
  const clampedStart = Math.min(28, Math.max(1, Math.floor(monthStartDay)));
  const baseMonth = dateStr.slice(0, 7);
  if (clampedStart === 1) return baseMonth;
  const day = Number(dateStr.slice(8, 10));
  return day >= clampedStart ? shiftMonth(baseMonth, 1) : baseMonth;
}

export function formatCurrency(
  amount: number,
  currencyCode: CurrencyCode,
  numberFormat: NumberFormatStyle = 'indian'
): string {
  const meta = getCurrencyMeta(currencyCode);
  const hasDecimals = Math.abs(amount % 1) > 0.001;
  const locale = numberFormat === 'indian' ? 'en-IN' : 'en-US';
  const formatted = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: meta.code,
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));

  return amount < 0 ? `-${formatted}` : formatted;
}

export function formatCompactCurrency(
  amount: number,
  currencyCode: CurrencyCode,
  numberFormat: NumberFormatStyle = 'indian'
): string {
  const meta = getCurrencyMeta(currencyCode);
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';

  if (numberFormat === 'indian' && currencyCode === 'INR') {
    if (abs >= 10000000) return `${sign}${meta.symbol}${(abs / 10000000).toFixed(1)}Cr`;
    if (abs >= 100000) return `${sign}${meta.symbol}${(abs / 100000).toFixed(1)}L`;
    if (abs >= 1000) return `${sign}${meta.symbol}${(abs / 1000).toFixed(1)}K`;
    return `${sign}${meta.symbol}${Math.round(abs)}`;
  }

  if (abs >= 1000000) return `${sign}${meta.symbol}${(abs / 1000000).toFixed(1)}M`;
  if (abs >= 1000) return `${sign}${meta.symbol}${(abs / 1000).toFixed(1)}K`;
  return `${sign}${meta.symbol}${Math.round(abs)}`;
}

export function filterTransactionsByMonth(
  transactions: Transaction[],
  monthKey: string,
  monthStartDay = 1
): Transaction[] {
  const { start, end } = getCycleBounds(monthKey, monthStartDay);
  return transactions
    .filter((tx) => tx.date >= start && tx.date <= end)
    .sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.createdAt - a.createdAt;
    });
}

export function computeMonthlySummary(
  transactions: Transaction[],
  monthKey: string,
  monthStartDay = 1
): MonthlySummary {
  const monthly = filterTransactionsByMonth(transactions, monthKey, monthStartDay);
  let totalIncome = 0;
  let totalExpenses = 0;

  for (const tx of monthly) {
    if (tx.type === 'income') {
      totalIncome += tx.amount;
    } else {
      totalExpenses += tx.amount;
    }
  }

  const remainingBalance = totalIncome - totalExpenses;
  const savingsRate =
    totalIncome > 0
      ? Math.max(-100, Math.min(100, ((totalIncome - totalExpenses) / totalIncome) * 100))
      : 0;

  return {
    totalIncome,
    totalExpenses,
    remainingBalance,
    savingsRate: Number(savingsRate.toFixed(1)),
  };
}

export function computeEffectiveBudget(
  overallMonthlyLimit: number,
  transactions: Transaction[],
  monthKey: string,
  monthStartDay = 1,
  rolloverUnused = false
): { effectiveLimit: number; rolloverAmount: number } {
  if (!rolloverUnused || overallMonthlyLimit <= 0) {
    return { effectiveLimit: overallMonthlyLimit, rolloverAmount: 0 };
  }
  const prevMonthKey = shiftMonth(monthKey, -1);
  const prevSummary = computeMonthlySummary(transactions, prevMonthKey, monthStartDay);
  const rolloverAmount = Math.max(0, overallMonthlyLimit - prevSummary.totalExpenses);
  return {
    effectiveLimit: overallMonthlyLimit + rolloverAmount,
    rolloverAmount,
  };
}

export function computeCategorySpend(
  transactions: Transaction[],
  monthKey: string,
  monthStartDay = 1,
  categoryDefinitions: CategoryDefinition[] = DEFAULT_CATEGORY_DEFINITIONS
): CategorySpendItem[] {
  const monthlyExpenses = filterTransactionsByMonth(
    transactions,
    monthKey,
    monthStartDay
  ).filter((tx) => tx.type === 'expense');

  const colorMap = new Map<string, string>();
  for (const def of categoryDefinitions) {
    colorMap.set(def.name, def.color);
  }

  const totals = new Map<string, number>();
  let grandTotal = 0;

  for (const tx of monthlyExpenses) {
    const cat = tx.category || 'Other';
    totals.set(cat, (totals.get(cat) ?? 0) + tx.amount);
    grandTotal += tx.amount;
  }

  return Array.from(totals.entries())
    .map(([category, amount]) => {
      const percentage = grandTotal > 0 ? Number(((amount / grandTotal) * 100).toFixed(1)) : 0;
      return {
        category,
        amount,
        percentage,
        color:
          colorMap.get(category) ??
          CATEGORY_CHART_COLORS[category] ??
          '#8E7B5A',
      };
    })
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);
}

export function computeDailySpendSeries(
  transactions: Transaction[],
  monthKey: string,
  monthStartDay = 1
): DailySpendPoint[] {
  const { start, daysCount } = getCycleBounds(monthKey, monthStartDay);
  const monthlyExpenses = filterTransactionsByMonth(
    transactions,
    monthKey,
    monthStartDay
  ).filter((tx) => tx.type === 'expense');

  const byDate = new Map<string, number>();
  for (const tx of monthlyExpenses) {
    byDate.set(tx.date, (byDate.get(tx.date) ?? 0) + tx.amount);
  }

  const [sy, sm, sd] = start.split('-').map(Number);
  const series: DailySpendPoint[] = [];
  let cumulative = 0;

  for (let i = 0; i < daysCount; i++) {
    const cur = new Date(sy, sm - 1, sd + i);
    const dateStr = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(
      cur.getDate()
    ).padStart(2, '0')}`;
    const expense = byDate.get(dateStr) ?? 0;
    cumulative += expense;
    series.push({
      day: i + 1,
      date: dateStr,
      label: `${cur.getDate()}`,
      expense,
      cumulative,
    });
  }

  return series;
}

export function computeSixMonthComparison(
  transactions: Transaction[],
  endMonthKey: string,
  monthStartDay = 1
): SixMonthPoint[] {
  const points: SixMonthPoint[] = [];
  for (let offset = -5; offset <= 0; offset++) {
    const monthKey = shiftMonth(endMonthKey, offset);
    const summary = computeMonthlySummary(transactions, monthKey, monthStartDay);
    points.push({
      monthKey,
      label: formatMonthLabel(monthKey, true),
      income: summary.totalIncome,
      expenses: summary.totalExpenses,
      savings: Math.max(0, summary.remainingBalance),
    });
  }
  return points;
}

export function computeSmartInsights(
  transactions: Transaction[],
  monthKey: string,
  referenceDate: Date = new Date(),
  monthStartDay = 1,
  categoryDefinitions: CategoryDefinition[] = DEFAULT_CATEGORY_DEFINITIONS
): SmartInsightsData {
  const categorySpend = computeCategorySpend(
    transactions,
    monthKey,
    monthStartDay,
    categoryDefinitions
  );
  const totalExpenses = categorySpend.reduce((acc, item) => acc + item.amount, 0);
  const { start, end, daysCount } = getCycleBounds(monthKey, monthStartDay);
  const todayStr = getTodayDateString(referenceDate);

  let daysElapsed = daysCount;
  if (todayStr >= start && todayStr <= end) {
    const [sy, sm, sd] = start.split('-').map(Number);
    const [ty, tm, td] = todayStr.split('-').map(Number);
    const diff = Math.round(
      (new Date(ty, tm - 1, td).getTime() - new Date(sy, sm - 1, sd).getTime()) /
        (1000 * 60 * 60 * 24)
    );
    daysElapsed = Math.max(1, diff + 1);
  } else if (todayStr < start) {
    daysElapsed = 0;
  }

  const averageDailySpend = daysElapsed > 0 ? totalExpenses / daysElapsed : 0;
  const projectedMonthEndSpend =
    daysElapsed > 0 ? averageDailySpend * daysCount : totalExpenses;

  const top = categorySpend[0] ?? null;
  const highestCategory = top
    ? {
        category: top.category,
        amount: top.amount,
        share: top.percentage,
      }
    : null;

  return {
    highestCategory,
    averageDailySpend: Math.round(averageDailySpend),
    projectedMonthEndSpend: Math.round(projectedMonthEndSpend),
    daysElapsed,
    daysInMonth: daysCount,
    totalExpenses,
  };
}

export function getBudgetStatus(
  spent: number,
  limit: number,
  warnThreshold = 80,
  alertThreshold = 100
): BudgetStatusInfo {
  if (!Number.isFinite(limit) || limit <= 0) {
    return {
      spent,
      limit: 0,
      ratio: 0,
      percentage: 0,
      state: 'unset',
      label: 'No limit set',
    };
  }

  const ratio = spent / limit;
  const percentage = Math.round(ratio * 100);

  if (percentage >= alertThreshold) {
    return {
      spent,
      limit,
      ratio,
      percentage,
      state: 'exceeded',
      label: 'Over Budget',
    };
  }

  if (percentage >= warnThreshold) {
    return {
      spent,
      limit,
      ratio,
      percentage,
      state: 'warning',
      label: 'Approaching Limit',
    };
  }

  return {
    spent,
    limit,
    ratio,
    percentage,
    state: 'healthy',
    label: 'On Track',
  };
}

export interface GroupedTransactionDay {
  date: string;
  label: string;
  items: Transaction[];
  netTotal: number;
}

export function groupTransactionsByDate(
  transactions: Transaction[],
  referenceDate: Date = new Date(),
  dateFormat: DateFormatStyle = 'YYYY-MM-DD'
): GroupedTransactionDay[] {
  const todayStr = getTodayDateString(referenceDate);
  const yesterdayDate = new Date(referenceDate);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = getTodayDateString(yesterdayDate);

  const sorted = [...transactions].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.createdAt - a.createdAt;
  });

  const groups = new Map<string, Transaction[]>();
  for (const tx of sorted) {
    const existing = groups.get(tx.date);
    if (existing) {
      existing.push(tx);
    } else {
      groups.set(tx.date, [tx]);
    }
  }

  return Array.from(groups.entries()).map(([date, items]) => {
    let label: string;
    if (date === todayStr) {
      label = 'Today';
    } else if (date === yesterdayStr) {
      label = 'Yesterday';
    } else {
      const [y, m, d] = date.split('-').map(Number);
      label = new Date(y, m - 1, d).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
    }

    const netTotal = items.reduce(
      (sum, item) => sum + (item.type === 'income' ? item.amount : -item.amount),
      0
    );

    return {
      date: formatDisplayDate(date, dateFormat),
      label,
      items,
      netTotal,
    };
  });
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateMonthCsv(
  transactions: Transaction[],
  monthKey: string,
  currencyCode: CurrencyCode,
  monthStartDay = 1,
  dateFormat: DateFormatStyle = 'YYYY-MM-DD'
): string {
  const monthly = filterTransactionsByMonth(transactions, monthKey, monthStartDay);
  const headers = ['Date', 'Type', 'Category', 'Note', `Amount (${currencyCode})`];
  const rows = monthly.map((tx) => [
    escapeCsvCell(formatDate(tx.date, dateFormat)),
    escapeCsvCell(tx.type === 'income' ? 'Income' : 'Expense'),
    escapeCsvCell(tx.category),
    escapeCsvCell(tx.note || tx.category),
    escapeCsvCell(tx.type === 'income' ? tx.amount : -tx.amount),
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function generateAllTransactionsCsv(
  transactions: Transaction[],
  currencyCode: CurrencyCode,
  dateFormat: DateFormatStyle = 'YYYY-MM-DD'
): string {
  const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date));
  const headers = ['Date', 'Type', 'Category', 'Note', `Amount (${currencyCode})`];
  const rows = sorted.map((tx) => [
    escapeCsvCell(formatDate(tx.date, dateFormat)),
    escapeCsvCell(tx.type === 'income' ? 'Income' : 'Expense'),
    escapeCsvCell(tx.category),
    escapeCsvCell(tx.note || tx.category),
    escapeCsvCell(tx.type === 'income' ? tx.amount : -tx.amount),
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export interface TransactionValidationInput {
  amount: string | number;
  category: TransactionCategory | '';
  date: string;
  type: TransactionType;
  note: string;
}

export interface TransactionValidationResult {
  valid: boolean;
  errors: Partial<Record<'amount' | 'category' | 'date' | 'note', string>>;
  parsedAmount: number;
}

export function validateTransactionInput(
  input: TransactionValidationInput
): TransactionValidationResult {
  const errors: Partial<Record<'amount' | 'category' | 'date' | 'note', string>> = {};
  const parsedAmount =
    typeof input.amount === 'number' ? input.amount : Number(String(input.amount).trim());

  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    errors.amount = 'Enter a valid amount greater than zero.';
  } else if (parsedAmount > 1000000000) {
    errors.amount = 'Amount exceeds maximum ledger entry limit.';
  }

  if (!input.category) {
    errors.category = 'Select a category.';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    errors.date = 'Choose a valid date.';
  } else {
    const [y, m, d] = input.date.split('-').map(Number);
    const check = new Date(y, m - 1, d);
    if (
      check.getFullYear() !== y ||
      check.getMonth() !== m - 1 ||
      check.getDate() !== d
    ) {
      errors.date = 'Enter a real calendar date.';
    }
  }

  if (input.note.trim().length > 120) {
    errors.note = 'Note must be 120 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    parsedAmount,
  };
}

export function validateProfileInput(profile: Partial<UserProfile>): {
  valid: boolean;
  errors: Partial<Record<keyof UserProfile, string>>;
} {
  const errors: Partial<Record<keyof UserProfile, string>> = {};
  if (!profile.fullName || profile.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }
  if (
    profile.email &&
    profile.email.trim().length > 0 &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())
  ) {
    errors.email = 'Enter a valid email address.';
  }
  if (
    profile.monthlyIncomeTarget !== undefined &&
    (!Number.isFinite(profile.monthlyIncomeTarget) || profile.monthlyIncomeTarget < 0)
  ) {
    errors.monthlyIncomeTarget = 'Monthly income cannot be negative.';
  }
  if (
    profile.savingsGoalAmount !== undefined &&
    (!Number.isFinite(profile.savingsGoalAmount) || profile.savingsGoalAmount < 0)
  ) {
    errors.savingsGoalAmount = 'Savings goal cannot be negative.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getFirstName(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0];
  return first || 'Member';
}

export function advanceRecurringDate(dateStr: string, frequency: RecurringFrequency): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (frequency === 'Weekly') dt.setDate(dt.getDate() + 7);
  else if (frequency === 'Monthly') dt.setMonth(dt.getMonth() + 1);
  else if (frequency === 'Quarterly') dt.setMonth(dt.getMonth() + 3);
  else if (frequency === 'Yearly') dt.setFullYear(dt.getFullYear() + 1);
  return getTodayDateString(dt);
}

export function computeUpcomingRecurringBills(
  recurring: RecurringExpense[],
  daysBeforeDue: number,
  referenceDate: Date = new Date()
): { item: RecurringExpense; daysUntil: number }[] {
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  return recurring
    .filter((item) => item.active)
    .map((item) => {
      const [y, m, d] = item.nextDueDate.split('-').map(Number);
      const due = new Date(y, m - 1, d);
      const daysUntil = Math.round(
        (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );
      return { item, daysUntil };
    })
    .filter((entry) => entry.daysUntil >= 0 && entry.daysUntil <= daysBeforeDue)
    .sort((a, b) => a.daysUntil - b.daysUntil);
}

export function processDueRecurringExpenses(
  recurring: RecurringExpense[],
  existingTransactions: Transaction[],
  todayStr: string = getTodayDateString()
): {
  generatedTransactions: Transaction[];
  updatedRecurring: RecurringExpense[];
} {
  const generatedTransactions: Transaction[] = [];
  const existingKeys = new Set(
    existingTransactions.map(
      (tx) => `${tx.date}|${tx.category}|${tx.amount}|${tx.note}`
    )
  );

  const updatedRecurring = recurring.map((item) => {
    if (!item.active || !/^\d{4}-\d{2}-\d{2}$/.test(item.nextDueDate)) {
      return item;
    }
    let due = item.nextDueDate;
    let safety = 0;
    while (due <= todayStr && safety < 12) {
      const dedupeKey = `${due}|${item.category}|${item.amount}|${item.title}`;
      if (!existingKeys.has(dedupeKey)) {
        existingKeys.add(dedupeKey);
        generatedTransactions.push({
          id: `tx-rec-${item.id}-${due}-${safety}`,
          type: 'expense',
          amount: item.amount,
          category: item.category,
          date: due,
          note: item.title,
          createdAt: Date.now() + safety,
        });
      }
      const next = advanceRecurringDate(due, item.frequency);
      if (next <= due) break;
      due = next;
      safety += 1;
    }
    return due !== item.nextDueDate ? { ...item, nextDueDate: due } : item;
  });

  return { generatedTransactions, updatedRecurring };
}

export function validateBackupPayload(raw: unknown): {
  valid: boolean;
  error?: string;
} {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Backup file is not a valid JSON object.' };
  }
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.transactions)) {
    return { valid: false, error: 'Backup is missing a valid transactions list.' };
  }
  for (const item of obj.transactions) {
    if (
      !item ||
      typeof item !== 'object' ||
      typeof (item as Transaction).amount !== 'number' ||
      typeof (item as Transaction).date !== 'string' ||
      typeof (item as Transaction).category !== 'string'
    ) {
      return { valid: false, error: 'One or more transactions in the backup are malformed.' };
    }
  }
  return { valid: true };
}

export function getTimeGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export { EXPENSE_CATEGORIES };
