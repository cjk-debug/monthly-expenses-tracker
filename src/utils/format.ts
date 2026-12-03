import type { SettingsState } from '../types/finance';
import {
  formatCurrency as formatCurrencyPure,
  formatDate as formatDatePure,
  getCycleBounds,
  getMonthKey,
  type CycleBounds,
} from './finance';

export function formatCurrency(amount: number, settings: Pick<SettingsState, 'preferences'>): string {
  return formatCurrencyPure(
    amount,
    settings.preferences.currency,
    settings.preferences.numberFormat
  );
}

export function formatDate(
  date: Date | string,
  settings: Pick<SettingsState, 'preferences'>
): string {
  const dateStr =
    typeof date === 'string'
      ? date
      : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
          date.getDate()
        ).padStart(2, '0')}`;
  return formatDatePure(dateStr, settings.preferences.dateFormat);
}

export function getMonthRange(
  dateOrMonthKey: Date | string,
  settings: Pick<SettingsState, 'preferences'>
): CycleBounds {
  const monthKey =
    typeof dateOrMonthKey === 'string' && /^\d{4}-\d{2}$/.test(dateOrMonthKey)
      ? dateOrMonthKey
      : getMonthKey(dateOrMonthKey);
  return getCycleBounds(monthKey, settings.preferences.monthStartDay);
}
