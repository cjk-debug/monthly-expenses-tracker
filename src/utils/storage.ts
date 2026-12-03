import {
  buildSeedRecurringExpenses,
  DEFAULT_APP_SETTINGS,
  DEFAULT_CATEGORY_DEFINITIONS,
  DEFAULT_CATEGORY_LIMITS,
  DEFAULT_OVERALL_BUDGET,
} from '../constants/categories';
import { buildSeedTransactions } from '../data/seedData';
import type {
  AppSettings,
  BudgetConfig,
  CategoryDefinition,
  CurrencyCode,
  RecurringExpense,
  Transaction,
} from '../types/finance';

const STORAGE_KEYS = {
  transactions: 'aurum_ledger_transactions_v1',
  budgets: 'aurum_ledger_budgets_v1',
  currency: 'aurum_ledger_currency_v1',
  settings: 'aurum_ledger_settings_v1',
  settingsContext: 'aurum_ledger_settings_context_v1',
  aurumSettings: 'aurum_settings',
  categories: 'aurum_ledger_categories_v1',
  recurring: 'aurum_ledger_recurring_v1',
} as const;

export function loadTransactions(): Transaction[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.transactions);
    if (!raw) {
      const seeded = buildSeedTransactions();
      saveTransactions(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Fallback to seed data if storage is unreadable
  }
  return buildSeedTransactions();
}

export function saveTransactions(transactions: Transaction[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function loadBudgets(): BudgetConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.budgets);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.overallMonthlyLimit === 'number' && parsed.categoryLimits) {
        return {
          overallMonthlyLimit: parsed.overallMonthlyLimit,
          categoryLimits: {
            ...DEFAULT_CATEGORY_LIMITS,
            ...parsed.categoryLimits,
          },
        };
      }
    }
  } catch {
    // Fallback
  }

  const initial: BudgetConfig = {
    overallMonthlyLimit: DEFAULT_OVERALL_BUDGET,
    categoryLimits: { ...DEFAULT_CATEGORY_LIMITS },
  };
  saveBudgets(initial);
  return initial;
}

export function saveBudgets(budgets: BudgetConfig): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(budgets));
  } catch {
    // Ignore
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.settings);
    const legacyCurrency = window.localStorage.getItem(STORAGE_KEYS.currency) as CurrencyCode | null;
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      return {
        profile: { ...DEFAULT_APP_SETTINGS.profile, ...(parsed.profile ?? {}) },
        appearance: { ...DEFAULT_APP_SETTINGS.appearance, ...(parsed.appearance ?? {}) },
        preferences: {
          ...DEFAULT_APP_SETTINGS.preferences,
          ...(parsed.preferences ?? {}),
          ...(legacyCurrency && !parsed.preferences?.currency ? { currency: legacyCurrency } : {}),
        },
        budgetSettings: { ...DEFAULT_APP_SETTINGS.budgetSettings, ...(parsed.budgetSettings ?? {}) },
        reminders: { ...DEFAULT_APP_SETTINGS.reminders, ...(parsed.reminders ?? {}) },
        security: { ...DEFAULT_APP_SETTINGS.security, ...(parsed.security ?? {}) },
        lastBackupAt: parsed.lastBackupAt ?? null,
      };
    }
    if (legacyCurrency) {
      const migrated: AppSettings = {
        ...DEFAULT_APP_SETTINGS,
        preferences: {
          ...DEFAULT_APP_SETTINGS.preferences,
          currency: legacyCurrency,
        },
      };
      saveSettings(migrated);
      return migrated;
    }
  } catch {
    // Fallback
  }
  saveSettings(DEFAULT_APP_SETTINGS);
  return DEFAULT_APP_SETTINGS;
}

export function saveSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    window.localStorage.setItem(STORAGE_KEYS.currency, settings.preferences.currency);
  } catch {
    // Ignore
  }
}

export function loadCategories(): CategoryDefinition[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.categories);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback
  }
  saveCategories(DEFAULT_CATEGORY_DEFINITIONS);
  return DEFAULT_CATEGORY_DEFINITIONS;
}

export function saveCategories(categories: CategoryDefinition[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
  } catch {
    // Ignore
  }
}

export function loadRecurring(): RecurringExpense[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.recurring);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Fallback
  }
  const seeded = buildSeedRecurringExpenses();
  saveRecurring(seeded);
  return seeded;
}

export function saveRecurring(items: RecurringExpense[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.recurring, JSON.stringify(items));
  } catch {
    // Ignore
  }
}

export function clearAllPersistedData(): void {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Ignore
  }
}
