import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  AppearanceSettings,
  BudgetSettings,
  CategoryDefinition,
  CurrencyCode,
  PreferencesSettings,
  RecurringExpense,
  ReminderSettings,
  SecuritySettings,
  SettingsAction,
  SettingsState,
  ToastItem,
  UserProfile,
} from '../types/finance';
import {
  formatCompactCurrency as formatCompactCurrencyPure,
  formatCurrency as formatCurrencyPure,
  formatDate as formatDatePure,
} from '../utils/finance';
import {
  buildDefaultSettingsState,
  buildRootCssVariables,
  loadInitialSettingsState,
  persistSettingsState,
  settingsReducer,
} from './settingsReducer';

export type SettingsSection =
  | 'profile'
  | 'appearance'
  | 'preferences'
  | 'budget'
  | 'reminders'
  | 'security';

interface SettingsContextValue {
  settings: SettingsState;
  state: SettingsState;
  dispatch: React.Dispatch<SettingsAction>;
  updateSettings: <K extends SettingsSection>(
    section: K,
    partial: Partial<SettingsState[K]>
  ) => void;
  resetSettings: () => void;
  toasts: ToastItem[];
  notify: (message: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;
  formatCurrency: (
    amount: number,
    options?: { compact?: boolean; maskable?: boolean; showSign?: boolean }
  ) => string;
  formatCompactCurrency: (amount: number, maskable?: boolean) => string;
  formatDate: (dateStr: string) => string;
  updateProfile: (patch: Partial<UserProfile>, silent?: boolean) => void;
  updateAppearance: (patch: Partial<AppearanceSettings>) => void;
  updatePreferences: (patch: Partial<PreferencesSettings>) => void;
  setCurrency: (currency: CurrencyCode) => void;
  setOverallBudget: (amount: number) => void;
  setCategoryLimit: (category: string, amount: number) => void;
  updateBudgetPolicy: (patch: Partial<BudgetSettings>) => void;
  updateCategories: (
    categories: CategoryDefinition[],
    options?: {
      categoryLimits?: Record<string, number>;
      renamed?: { from: string; to: string };
      silent?: boolean;
    }
  ) => void;
  updateReminders: (patch: Partial<ReminderSettings>) => void;
  setRecurring: (items: RecurringExpense[], message?: string) => void;
  updateSecurity: (patch: Partial<SecuritySettings>, message?: string) => void;
  setLastBackup: (isoTimestamp: string) => void;
  restoreState: (next: SettingsState) => void;
  resetAllSettings: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(
    settingsReducer,
    undefined,
    loadInitialSettingsState
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastTimersRef = useRef<Record<string, number>>({});
  const savedDebounceRef = useRef<number | null>(null);

  // Synchronously persist every state change and apply CSS variables on <html>
  useLayoutEffect(() => {
    persistSettingsState(state);

    const root = document.documentElement;
    root.setAttribute('data-theme', state.appearance.theme);
    root.setAttribute('data-accent', state.appearance.accent);
    root.setAttribute('data-font-style', state.appearance.fontStyle);
    root.setAttribute('data-compact', state.appearance.compactMode ? 'true' : 'false');
    root.setAttribute(
      'data-animations',
      state.appearance.animationsEnabled ? 'true' : 'false'
    );

    const cssVars = buildRootCssVariables(state.appearance);
    for (const [key, value] of Object.entries(cssVars)) {
      if (key === 'color-scheme') {
        root.style.colorScheme = value;
      } else {
        root.style.setProperty(key, value);
      }
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimersRef.current[id];
    if (timer) {
      window.clearTimeout(timer);
      delete toastTimersRef.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: ToastItem['tone'] = 'gold') => {
      setToasts((prev) => {
        const existing = prev.find((t) => t.message === message && t.tone === tone);
        if (existing) {
          if (toastTimersRef.current[existing.id]) {
            window.clearTimeout(toastTimersRef.current[existing.id]);
          }
          toastTimersRef.current[existing.id] = window.setTimeout(() => {
            dismissToast(existing.id);
          }, 3200);
          return prev;
        }

        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        toastTimersRef.current[id] = window.setTimeout(() => {
          dismissToast(id);
        }, 3200);
        return [...prev.slice(-2), { id, message, tone }];
      });
    },
    [dismissToast]
  );

  const notifySavedDebounced = useCallback(
    (message = 'Settings saved') => {
      if (savedDebounceRef.current) {
        window.clearTimeout(savedDebounceRef.current);
      }
      savedDebounceRef.current = window.setTimeout(() => {
        notify(message);
        savedDebounceRef.current = null;
      }, 150);
    },
    [notify]
  );

  const formatCurrency = useCallback(
    (
      amount: number,
      options?: { compact?: boolean; maskable?: boolean; showSign?: boolean }
    ) => {
      if (options?.maskable && state.security.hideBalances) {
        return '••••';
      }
      const { currency, numberFormat } = state.preferences;
      if (options?.compact) {
        return formatCompactCurrencyPure(amount, currency, numberFormat);
      }
      const formatted = formatCurrencyPure(amount, currency, numberFormat);
      if (options?.showSign && amount > 0) {
        return `+${formatted}`;
      }
      return formatted;
    },
    [state.preferences, state.security.hideBalances]
  );

  const formatCompactCurrency = useCallback(
    (amount: number, maskable = false) => {
      if (maskable && state.security.hideBalances) {
        return '••••';
      }
      return formatCompactCurrencyPure(
        amount,
        state.preferences.currency,
        state.preferences.numberFormat
      );
    },
    [state.preferences.currency, state.preferences.numberFormat, state.security.hideBalances]
  );

  const formatDate = useCallback(
    (dateStr: string) => formatDatePure(dateStr, state.preferences.dateFormat),
    [state.preferences.dateFormat]
  );

  const updateSettings = useCallback(
    <K extends SettingsSection>(section: K, partial: Partial<SettingsState[K]>) => {
      switch (section) {
        case 'profile':
          dispatch({ type: 'UPDATE_PROFILE', payload: partial as Partial<UserProfile> });
          break;
        case 'appearance':
          dispatch({ type: 'UPDATE_APPEARANCE', payload: partial as Partial<AppearanceSettings> });
          break;
        case 'preferences':
          dispatch({ type: 'UPDATE_PREFERENCES', payload: partial as Partial<PreferencesSettings> });
          break;
        case 'budget': {
          const b = partial as Partial<SettingsState['budget']>;
          if (typeof b.overallMonthlyLimit === 'number') {
            dispatch({ type: 'SET_OVERALL_BUDGET', payload: b.overallMonthlyLimit });
          }
          if (b.categories || b.categoryLimits) {
            dispatch({
              type: 'UPDATE_CATEGORIES',
              payload: {
                categories: b.categories ?? state.budget.categories,
                categoryLimits: b.categoryLimits,
              },
            });
          }
          dispatch({
            type: 'UPDATE_BUDGET_POLICY',
            payload: {
              ...(typeof b.warnThreshold === 'number' ? { warnThreshold: b.warnThreshold } : {}),
              ...(typeof b.alertThreshold === 'number' ? { alertThreshold: b.alertThreshold } : {}),
              ...(typeof b.rolloverUnused === 'boolean' ? { rolloverUnused: b.rolloverUnused } : {}),
            },
          });
          break;
        }
        case 'reminders': {
          const r = partial as Partial<SettingsState['reminders']>;
          if (r.recurring) {
            dispatch({ type: 'SET_RECURRING', payload: r.recurring });
          }
          dispatch({ type: 'UPDATE_REMINDERS', payload: r });
          break;
        }
        case 'security':
          dispatch({ type: 'UPDATE_SECURITY', payload: partial as Partial<SecuritySettings> });
          break;
      }
      notifySavedDebounced('Settings saved');
    },
    [notifySavedDebounced, state.budget.categories]
  );

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>, silent = false) => {
      dispatch({ type: 'UPDATE_PROFILE', payload: patch });
      if (!silent) notifySavedDebounced('Settings saved');
    },
    [notifySavedDebounced]
  );

  const updateAppearance = useCallback(
    (patch: Partial<AppearanceSettings>) => {
      dispatch({ type: 'UPDATE_APPEARANCE', payload: patch });
      notifySavedDebounced('Settings saved');
    },
    [notifySavedDebounced]
  );

  const updatePreferences = useCallback(
    (patch: Partial<PreferencesSettings>) => {
      dispatch({ type: 'UPDATE_PREFERENCES', payload: patch });
      notifySavedDebounced('Settings saved');
    },
    [notifySavedDebounced]
  );

  const setCurrency = useCallback(
    (currency: CurrencyCode) => {
      dispatch({ type: 'UPDATE_PREFERENCES', payload: { currency } });
      notifySavedDebounced('Settings saved');
    },
    [notifySavedDebounced]
  );

  const setOverallBudget = useCallback(
    (amount: number) => {
      dispatch({ type: 'SET_OVERALL_BUDGET', payload: amount });
      notifySavedDebounced('Settings saved');
    },
    [notifySavedDebounced]
  );

  const setCategoryLimit = useCallback(
    (category: string, amount: number) => {
      dispatch({ type: 'SET_CATEGORY_LIMIT', payload: { category, amount } });
      notifySavedDebounced('Settings saved');
    },
    [notifySavedDebounced]
  );

  const updateBudgetPolicy = useCallback(
    (patch: Partial<BudgetSettings>) => {
      dispatch({ type: 'UPDATE_BUDGET_POLICY', payload: patch });
      notifySavedDebounced('Settings saved');
    },
    [notifySavedDebounced]
  );

  const updateCategories = useCallback(
    (
      categories: CategoryDefinition[],
      options?: {
        categoryLimits?: Record<string, number>;
        renamed?: { from: string; to: string };
        silent?: boolean;
      }
    ) => {
      dispatch({
        type: 'UPDATE_CATEGORIES',
        payload: {
          categories,
          categoryLimits: options?.categoryLimits,
          renamed: options?.renamed,
        },
      });
      if (!options?.silent) notifySavedDebounced('Settings saved');
    },
    [notifySavedDebounced]
  );

  const updateReminders = useCallback(
    (patch: Partial<ReminderSettings>) => {
      dispatch({ type: 'UPDATE_REMINDERS', payload: patch });
      notifySavedDebounced('Settings saved');
    },
    [notifySavedDebounced]
  );

  const setRecurring = useCallback(
    (items: RecurringExpense[], message = 'Settings saved') => {
      dispatch({ type: 'SET_RECURRING', payload: items });
      if (message === 'Settings saved') {
        notifySavedDebounced(message);
      } else {
        notify(message);
      }
    },
    [notify, notifySavedDebounced]
  );

  const updateSecurity = useCallback(
    (patch: Partial<SecuritySettings>, message = 'Settings saved') => {
      dispatch({ type: 'UPDATE_SECURITY', payload: patch });
      if (message === 'Settings saved') {
        notifySavedDebounced(message);
      } else {
        notify(message);
      }
    },
    [notify, notifySavedDebounced]
  );

  const setLastBackup = useCallback((isoTimestamp: string) => {
    dispatch({ type: 'SET_LAST_BACKUP', payload: isoTimestamp });
  }, []);

  const restoreState = useCallback((next: SettingsState) => {
    dispatch({ type: 'RESTORE_STATE', payload: next });
  }, []);

  const resetAllSettings = useCallback(() => {
    dispatch({ type: 'RESET_ALL', payload: buildDefaultSettingsState() });
  }, []);

  return (
    <SettingsContext.Provider
      value={{
        settings: state,
        state,
        dispatch,
        updateSettings,
        resetSettings: resetAllSettings,
        toasts,
        notify,
        dismissToast,
        formatCurrency,
        formatCompactCurrency,
        formatDate,
        updateProfile,
        updateAppearance,
        updatePreferences,
        setCurrency,
        setOverallBudget,
        setCategoryLimit,
        updateBudgetPolicy,
        updateCategories,
        updateReminders,
        setRecurring,
        updateSecurity,
        setLastBackup,
        restoreState,
        resetAllSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return ctx;
}
