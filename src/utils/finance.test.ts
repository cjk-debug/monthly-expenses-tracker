import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceRecurringDate,
  computeCategorySpend,
  computeDailySpendSeries,
  computeEffectiveBudget,
  computeMonthlySummary,
  computeSixMonthComparison,
  computeSmartInsights,
  computeUpcomingRecurringBills,
  filterTransactionsByMonth,
  formatCurrency,
  formatDisplayDate,
  generateMonthCsv,
  getBudgetStatus,
  getCycleBounds,
  getInitials,
  groupTransactionsByDate,
  shiftMonth,
  validateBackupPayload,
  validateProfileInput,
  validateTransactionInput,
} from './finance';
import type { RecurringExpense, Transaction } from '../types/finance';

const SAMPLE_TXS: Transaction[] = [
  {
    id: '1',
    type: 'income',
    amount: 200000,
    category: 'Salary & Retainer',
    date: '2026-12-01',
    note: 'Monthly retainer',
    createdAt: 100,
  },
  {
    id: '2',
    type: 'expense',
    amount: 45000,
    category: 'Rent',
    date: '2026-12-01',
    note: 'Penthouse lease',
    createdAt: 200,
  },
  {
    id: '3',
    type: 'expense',
    amount: 15000,
    category: 'Food & Dining',
    date: '2026-12-02',
    note: 'Fine dining, tasting menu',
    createdAt: 300,
  },
  {
    id: '4',
    type: 'expense',
    amount: 12000,
    category: 'Shopping',
    date: '2026-11-26',
    note: 'Autumn wardrobe',
    createdAt: 400,
  },
];

test('shiftMonth handles year rollovers cleanly', () => {
  assert.equal(shiftMonth('2026-01', -1), '2025-12');
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(shiftMonth('2026-12', -5), '2026-07');
});

test('formatCurrency supports Indian and International number grouping', () => {
  assert.equal(formatCurrency(125000, 'INR', 'indian'), '₹1,25,000');
  assert.equal(formatCurrency(125000, 'INR', 'international'), '₹125,000');
  assert.equal(formatCurrency(4200, 'USD', 'international'), '$4,200');
  assert.equal(formatCurrency(-500, 'INR'), '-₹500');
});

test('formatDisplayDate formats dates according to preference', () => {
  assert.equal(formatDisplayDate('2026-12-02', 'YYYY-MM-DD'), '2026-12-02');
  assert.equal(formatDisplayDate('2026-12-02', 'DD/MM/YYYY'), '02/12/2026');
  assert.equal(formatDisplayDate('2026-12-02', 'MM/DD/YYYY'), '12/02/2026');
  assert.equal(formatDisplayDate('2026-12-02', 'MMM D, YYYY'), 'Dec 2, 2026');
});

test('getCycleBounds and custom monthStartDay filter transactions accurately', () => {
  const bounds25 = getCycleBounds('2026-12', 25);
  assert.equal(bounds25.start, '2026-11-25');
  assert.equal(bounds25.end, '2026-12-24');

  const decWith25 = filterTransactionsByMonth(SAMPLE_TXS, '2026-12', 25);
  // Includes Nov 26 + Dec 1 + Dec 1 + Dec 2 = 4
  assert.equal(decWith25.length, 4);

  const decWith1 = filterTransactionsByMonth(SAMPLE_TXS, '2026-12', 1);
  assert.equal(decWith1.length, 3);
});

test('computeMonthlySummary calculates totals and savings rate', () => {
  const summary = computeMonthlySummary(SAMPLE_TXS, '2026-12');
  assert.equal(summary.totalIncome, 200000);
  assert.equal(summary.totalExpenses, 60000);
  assert.equal(summary.remainingBalance, 140000);
  assert.equal(summary.savingsRate, 70);

  const emptySummary = computeMonthlySummary(SAMPLE_TXS, '2026-05');
  assert.equal(emptySummary.totalIncome, 0);
  assert.equal(emptySummary.savingsRate, 0);
});

test('computeEffectiveBudget adds unused prior month rollover when enabled', () => {
  // Nov expenses = 12,000; cap = 50,000 => rollover = 38,000 => effective = 88,000
  const rolled = computeEffectiveBudget(50000, SAMPLE_TXS, '2026-12', 1, true);
  assert.equal(rolled.rolloverAmount, 38000);
  assert.equal(rolled.effectiveLimit, 88000);

  const unrolled = computeEffectiveBudget(50000, SAMPLE_TXS, '2026-12', 1, false);
  assert.equal(unrolled.rolloverAmount, 0);
  assert.equal(unrolled.effectiveLimit, 50000);
});

test('computeCategorySpend aggregates and sorts expense categories descending', () => {
  const spend = computeCategorySpend(SAMPLE_TXS, '2026-12');
  assert.equal(spend.length, 2);
  assert.equal(spend[0].category, 'Rent');
  assert.equal(spend[0].amount, 45000);
  assert.equal(spend[0].percentage, 75);
  assert.equal(spend[1].category, 'Food & Dining');
  assert.equal(spend[1].percentage, 25);
});

test('computeDailySpendSeries builds 31 days for December with cumulative total', () => {
  const series = computeDailySpendSeries(SAMPLE_TXS, '2026-12');
  assert.equal(series.length, 31);
  assert.equal(series[0].expense, 45000);
  assert.equal(series[1].expense, 15000);
  assert.equal(series[1].cumulative, 60000);
  assert.equal(series[30].cumulative, 60000);
});

test('computeSixMonthComparison returns 6 ordered months ending at target', () => {
  const points = computeSixMonthComparison(SAMPLE_TXS, '2026-12');
  assert.equal(points.length, 6);
  assert.equal(points[0].monthKey, '2026-07');
  assert.equal(points[4].expenses, 12000);
  assert.equal(points[5].monthKey, '2026-12');
  assert.equal(points[5].income, 200000);
});

test('computeSmartInsights calculates average daily spend and month-end projection', () => {
  const refDate = new Date(2026, 11, 2);
  const insights = computeSmartInsights(SAMPLE_TXS, '2026-12', refDate);
  assert.equal(insights.daysElapsed, 2);
  assert.equal(insights.daysInMonth, 31);
  assert.equal(insights.averageDailySpend, 30000);
  assert.equal(insights.projectedMonthEndSpend, 930000);
  assert.equal(insights.highestCategory?.category, 'Rent');
});

test('getBudgetStatus enforces custom warn and alert thresholds', () => {
  assert.equal(getBudgetStatus(7400, 10000, 75, 95).state, 'healthy');
  assert.equal(getBudgetStatus(7500, 10000, 75, 95).state, 'warning');
  assert.equal(getBudgetStatus(9500, 10000, 75, 95).state, 'exceeded');
  assert.equal(getBudgetStatus(500, 0).state, 'unset');
});

test('groupTransactionsByDate groups and labels Today/Yesterday correctly', () => {
  const refDate = new Date(2026, 11, 2);
  const decTxs = SAMPLE_TXS.filter((t) => t.date.startsWith('2026-12'));
  const groups = groupTransactionsByDate(decTxs, refDate);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].label, 'Today');
  assert.equal(groups[1].label, 'Yesterday');
});

test('generateMonthCsv escapes commas and formats income/expense signs', () => {
  const csv = generateMonthCsv(SAMPLE_TXS, '2026-12', 'INR');
  const lines = csv.split('\n');
  assert.equal(lines.length, 4);
  assert.ok(lines[0].includes('Amount (INR)'));
  assert.ok(lines[1].includes('"Fine dining, tasting menu"'));
  assert.ok(lines[1].includes('-15000'));
  assert.ok(lines[3].includes('200000'));
});

test('validateTransactionInput catches invalid amounts and dates', () => {
  const bad = validateTransactionInput({
    amount: '',
    category: 'Food & Dining',
    date: '2026-12-02',
    type: 'expense',
    note: '',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.amount);

  const good = validateTransactionInput({
    amount: '2450',
    category: 'Food & Dining',
    date: '2026-12-02',
    type: 'expense',
    note: 'Taj dining',
  });
  assert.equal(good.valid, true);
  assert.equal(good.parsedAmount, 2450);
});

test('profile, initials, recurring reminders, and backup validation work accurately', () => {
  assert.equal(getInitials('Aarav Mehta'), 'AM');
  assert.equal(getInitials('Elena'), 'EL');

  const badProfile = validateProfileInput({ fullName: 'A', email: 'not-an-email' });
  assert.equal(badProfile.valid, false);
  assert.ok(badProfile.errors.fullName);
  assert.ok(badProfile.errors.email);

  const goodProfile = validateProfileInput({
    fullName: 'Aarav Mehta',
    email: 'aarav@aurum.com',
    monthlyIncomeTarget: 280000,
    savingsGoalAmount: 200000,
  });
  assert.equal(goodProfile.valid, true);

  assert.equal(advanceRecurringDate('2026-12-02', 'Monthly'), '2027-01-02');

  const recurring: RecurringExpense[] = [
    {
      id: 'r1',
      title: 'Fiber',
      amount: 3450,
      category: 'Bills & Utilities',
      frequency: 'Monthly',
      nextDueDate: '2026-12-04',
      active: true,
    },
    {
      id: 'r2',
      title: 'Lease',
      amount: 45000,
      category: 'Rent',
      frequency: 'Monthly',
      nextDueDate: '2026-12-15',
      active: true,
    },
  ];
  const dueSoon = computeUpcomingRecurringBills(recurring, 3, new Date(2026, 11, 2));
  assert.equal(dueSoon.length, 1);
  assert.equal(dueSoon[0].daysUntil, 2);

  assert.equal(validateBackupPayload({ transactions: SAMPLE_TXS }).valid, true);
  assert.equal(validateBackupPayload({ foo: 'bar' }).valid, false);
});

test('getOrderedWeekdays and computeWeekdaySpend respect firstDayOfWeek setting', async () => {
  const { getOrderedWeekdays, computeWeekdaySpend, formatDate } = await import('./finance');
  const monOrder = getOrderedWeekdays('monday');
  const sunOrder = getOrderedWeekdays('sunday');
  assert.equal(monOrder[0].label, 'Mon');
  assert.equal(monOrder[6].label, 'Sun');
  assert.equal(sunOrder[0].label, 'Sun');
  assert.equal(sunOrder[6].label, 'Sat');

  // 2026-12-01 is Tuesday (45000), 2026-12-02 is Wednesday (15000)
  const weekdayTotals = computeWeekdaySpend(SAMPLE_TXS, '2026-12', 1, 'monday');
  assert.equal(weekdayTotals[1].label, 'Tue');
  assert.equal(weekdayTotals[1].amount, 45000);
  assert.equal(weekdayTotals[2].label, 'Wed');
  assert.equal(weekdayTotals[2].amount, 15000);

  assert.equal(formatDate('2026-12-02T14:30:00.000Z', 'DD/MM/YYYY').length, 10);
});

test('processDueRecurringExpenses auto-generates due bills, dedupes, and advances nextDueDate', async () => {
  const { processDueRecurringExpenses } = await import('./finance');
  const recurring: RecurringExpense[] = [
    {
      id: 'rec-due',
      title: 'Private Club Dues',
      amount: 12000,
      category: 'Entertainment',
      frequency: 'Monthly',
      nextDueDate: '2026-12-01',
      active: true,
    },
    {
      id: 'rec-paused',
      title: 'Paused Membership',
      amount: 5000,
      category: 'Health',
      frequency: 'Monthly',
      nextDueDate: '2026-11-15',
      active: false,
    },
    {
      id: 'rec-future',
      title: 'Future Rent',
      amount: 45000,
      category: 'Rent',
      frequency: 'Monthly',
      nextDueDate: '2026-12-10',
      active: true,
    },
  ];

  const firstRun = processDueRecurringExpenses(recurring, SAMPLE_TXS, '2026-12-02');
  assert.equal(firstRun.generatedTransactions.length, 1);
  assert.equal(firstRun.generatedTransactions[0].note, 'Private Club Dues');
  assert.equal(firstRun.generatedTransactions[0].date, '2026-12-01');
  assert.equal(firstRun.updatedRecurring[0].nextDueDate, '2027-01-01');
  assert.equal(firstRun.updatedRecurring[1].nextDueDate, '2026-11-15');
  assert.equal(firstRun.updatedRecurring[2].nextDueDate, '2026-12-10');

  // Re-running with already-generated transaction does not duplicate
  const secondRun = processDueRecurringExpenses(
    recurring,
    [...firstRun.generatedTransactions, ...SAMPLE_TXS],
    '2026-12-02'
  );
  assert.equal(secondRun.generatedTransactions.length, 0);
});

test('validateProfileInput allows blank email and getInitials handles CJK', async () => {
  assert.equal(getInitials('CJK'), 'CJ');
  const res = validateProfileInput({ fullName: 'CJK', email: '' });
  assert.equal(res.valid, true);
});

test('format.ts wrappers format currency, dates, and month cycle bounds using settings', async () => {
  const { formatCurrency: fmtCur, formatDate: fmtDate, getMonthRange } = await import('./format');
  const prefs = {
    preferences: {
      currency: 'USD' as const,
      numberFormat: 'international' as const,
      dateFormat: 'MM/DD/YYYY' as const,
      firstDayOfWeek: 'monday' as const,
      monthStartDay: 25,
      defaultTransactionType: 'expense' as const,
      defaultCategory: 'Food & Dining',
    },
  };
  assert.equal(fmtCur(2500, prefs), '$2,500');
  assert.equal(fmtDate('2026-12-02', prefs), '12/02/2026');
  const range = getMonthRange('2026-12', prefs);
  assert.equal(range.start, '2026-11-25');
  assert.equal(range.end, '2026-12-24');
});

