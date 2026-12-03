import type { Transaction } from '../types/finance';
import { getMonthKey, shiftMonth } from '../utils/finance';

function dayInMonth(monthKey: string, day: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const maxDay = new Date(y, m, 0).getDate();
  const clamped = Math.min(Math.max(1, day), maxDay);
  return `${monthKey}-${String(clamped).padStart(2, '0')}`;
}

export function buildSeedTransactions(referenceDate: Date = new Date()): Transaction[] {
  const currentMonth = getMonthKey(referenceDate);
  const currentDay = Math.max(2, referenceDate.getDate());
  const m1 = shiftMonth(currentMonth, -1);
  const m2 = shiftMonth(currentMonth, -2);
  const m3 = shiftMonth(currentMonth, -3);
  const m4 = shiftMonth(currentMonth, -4);
  const m5 = shiftMonth(currentMonth, -5);

  let seq = 1;
  const tx = (
    monthKey: string,
    day: number,
    type: 'income' | 'expense',
    amount: number,
    category: Transaction['category'],
    note: string
  ): Transaction => ({
    id: `seed-${seq++}`,
    type,
    amount,
    category,
    date: dayInMonth(monthKey, day),
    note,
    createdAt: 1700000000000 + seq * 1000,
  });

  return [
    // Current month (populated up to currentDay so month-to-date looks natural)
    tx(currentMonth, 1, 'income', 245000, 'Salary & Retainer', 'Executive Advisory Retainer'),
    tx(currentMonth, 1, 'income', 38500, 'Investments', 'Treasury & Sovereign Dividend'),
    tx(currentMonth, 1, 'expense', 45000, 'Rent', 'Residency & Concierge Lease'),
    tx(currentMonth, 1, 'expense', 6400, 'Food & Dining', 'The Oberoi Tasting Menu'),
    tx(currentMonth, 1, 'expense', 4200, 'Transport', 'Chauffeur Airport Transfer'),
    tx(currentMonth, 1, 'expense', 3450, 'Bills & Utilities', 'Private Fiber & Smart Energy'),
    tx(currentMonth, Math.min(currentDay, 2), 'expense', 16800, 'Shopping', 'Bespoke Cashmere & Tailoring'),
    tx(currentMonth, Math.min(currentDay, 2), 'expense', 5200, 'Health', 'Equinox Wellness & Spa'),
    tx(currentMonth, Math.min(currentDay, 2), 'expense', 4850, 'Food & Dining', 'Artisanal Roastery & Patisserie'),
    tx(currentMonth, Math.min(currentDay, 2), 'expense', 3900, 'Entertainment', 'Chamber Symphony Box Seats'),
    tx(currentMonth, Math.min(currentDay, 2), 'expense', 8400, 'Travel', 'Boutique Weekend Villa Deposit'),
    tx(currentMonth, Math.min(currentDay, 2), 'expense', 3600, 'Education', 'Private Wealth Briefing & Books'),

    // Month -1
    tx(m1, 1, 'income', 245000, 'Salary & Retainer', 'Executive Advisory Retainer'),
    tx(m1, 12, 'income', 42000, 'Advisory', 'Board Strategy Consultation'),
    tx(m1, 2, 'expense', 45000, 'Rent', 'Residency & Concierge Lease'),
    tx(m1, 5, 'expense', 18400, 'Food & Dining', 'Client Luncheons & Dining'),
    tx(m1, 9, 'expense', 24500, 'Travel', 'Udaipur Heritage Retreat'),
    tx(m1, 14, 'expense', 16200, 'Shopping', 'Timepiece Strap & Leather Goods'),
    tx(m1, 19, 'expense', 8900, 'Transport', 'Private Cab & Fuel'),
    tx(m1, 22, 'expense', 6100, 'Bills & Utilities', 'Utilities & Concierge Services'),
    tx(m1, 26, 'expense', 7400, 'Health', 'Preventive Diagnostics'),

    // Month -2
    tx(m2, 1, 'income', 245000, 'Salary & Retainer', 'Executive Advisory Retainer'),
    tx(m2, 15, 'income', 29000, 'Investments', 'Quarterly Coupon Payout'),
    tx(m2, 2, 'expense', 45000, 'Rent', 'Residency & Concierge Lease'),
    tx(m2, 7, 'expense', 19800, 'Food & Dining', 'Fine Dining & Sommelier Tasting'),
    tx(m2, 11, 'expense', 11200, 'Entertainment', 'Gallery Gala & Opera'),
    tx(m2, 18, 'expense', 13500, 'Shopping', 'Autumn Wardrobe Refresh'),
    tx(m2, 24, 'expense', 9400, 'Bills & Utilities', 'Energy & Maintenance'),
    tx(m2, 27, 'expense', 6800, 'Transport', 'Chauffeur & Metro'),

    // Month -3
    tx(m3, 1, 'income', 235000, 'Salary & Retainer', 'Executive Advisory Retainer'),
    tx(m3, 18, 'income', 31000, 'Rental Income', 'Studio Portfolio Yield'),
    tx(m3, 2, 'expense', 45000, 'Rent', 'Residency & Concierge Lease'),
    tx(m3, 8, 'expense', 21000, 'Travel', 'Coorg Estate Weekend'),
    tx(m3, 14, 'expense', 15600, 'Food & Dining', 'Hospitality & Dining'),
    tx(m3, 20, 'expense', 8200, 'Education', 'Executive Leadership Seminar'),
    tx(m3, 25, 'expense', 7100, 'Health', 'Dental & Wellness'),

    // Month -4
    tx(m4, 1, 'income', 235000, 'Salary & Retainer', 'Executive Advisory Retainer'),
    tx(m4, 2, 'expense', 45000, 'Rent', 'Residency & Concierge Lease'),
    tx(m4, 6, 'expense', 14900, 'Food & Dining', 'Dining & Coffee'),
    tx(m4, 13, 'expense', 22400, 'Shopping', 'Home Study Furnishings'),
    tx(m4, 21, 'expense', 8900, 'Bills & Utilities', 'Utilities & Subscriptions'),
    tx(m4, 26, 'expense', 6500, 'Transport', 'City Transfers'),

    // Month -5
    tx(m5, 1, 'income', 230000, 'Salary & Retainer', 'Executive Advisory Retainer'),
    tx(m5, 10, 'income', 24000, 'Investments', 'Dividend Distribution'),
    tx(m5, 2, 'expense', 45000, 'Rent', 'Residency & Concierge Lease'),
    tx(m5, 9, 'expense', 17300, 'Food & Dining', 'Private Club & Dining'),
    tx(m5, 16, 'expense', 19500, 'Travel', 'Business Flight Upgrade'),
    tx(m5, 23, 'expense', 7800, 'Entertainment', 'Private Screening & Arts'),
    tx(m5, 28, 'expense', 6400, 'Other', 'Charitable Patronage'),
  ];
}
