import {
  buildSeedRecurringExpenses,
  DEFAULT_APP_SETTINGS,
  DEFAULT_CATEGORY_DEFINITIONS,
  DEFAULT_CATEGORY_LIMITS,
  DEFAULT_OVERALL_BUDGET,
} from '../constants/categories';
import type {
  AccentPreset,
  AppearanceSettings,
  SettingsAction,
  SettingsState,
  ThemePreset,
} from '../types/finance';
import {
  loadBudgets,
  loadCategories,
  loadRecurring,
  loadSettings,
  saveBudgets,
  saveCategories,
  saveRecurring,
  saveSettings,
} from '../utils/storage';

export const SETTINGS_STORAGE_KEY = 'aurum_settings';
export const LEGACY_SETTINGS_CONTEXT_KEY = 'aurum_ledger_settings_context_v1';

export function buildDefaultSettingsState(): SettingsState {
  return {
    profile: { ...DEFAULT_APP_SETTINGS.profile },
    appearance: { ...DEFAULT_APP_SETTINGS.appearance },
    preferences: { ...DEFAULT_APP_SETTINGS.preferences },
    budget: {
      overallMonthlyLimit: DEFAULT_OVERALL_BUDGET,
      categoryLimits: { ...DEFAULT_CATEGORY_LIMITS },
      categories: DEFAULT_CATEGORY_DEFINITIONS.map((c) => ({ ...c })),
      warnThreshold: DEFAULT_APP_SETTINGS.budgetSettings.warnThreshold,
      alertThreshold: DEFAULT_APP_SETTINGS.budgetSettings.alertThreshold,
      rolloverUnused: DEFAULT_APP_SETTINGS.budgetSettings.rolloverUnused,
    },
    reminders: {
      ...DEFAULT_APP_SETTINGS.reminders,
      recurring: buildSeedRecurringExpenses(),
    },
    security: { ...DEFAULT_APP_SETTINGS.security },
    lastBackupAt: DEFAULT_APP_SETTINGS.lastBackupAt,
  };
}

export function mergeWithDefaultSettings(
  parsed: Partial<SettingsState> | null | undefined
): SettingsState {
  const fallback = buildDefaultSettingsState();
  if (!parsed || typeof parsed !== 'object') return fallback;

  return {
    profile: { ...fallback.profile, ...(parsed.profile ?? {}) },
    appearance: { ...fallback.appearance, ...(parsed.appearance ?? {}) },
    preferences: { ...fallback.preferences, ...(parsed.preferences ?? {}) },
    budget: {
      overallMonthlyLimit:
        typeof parsed.budget?.overallMonthlyLimit === 'number'
          ? parsed.budget.overallMonthlyLimit
          : fallback.budget.overallMonthlyLimit,
      categoryLimits: {
        ...fallback.budget.categoryLimits,
        ...(parsed.budget?.categoryLimits ?? {}),
      },
      categories:
        Array.isArray(parsed.budget?.categories) && parsed.budget.categories.length > 0
          ? parsed.budget.categories
          : fallback.budget.categories,
      warnThreshold:
        typeof parsed.budget?.warnThreshold === 'number'
          ? parsed.budget.warnThreshold
          : fallback.budget.warnThreshold,
      alertThreshold:
        typeof parsed.budget?.alertThreshold === 'number'
          ? parsed.budget.alertThreshold
          : fallback.budget.alertThreshold,
      rolloverUnused:
        typeof parsed.budget?.rolloverUnused === 'boolean'
          ? parsed.budget.rolloverUnused
          : fallback.budget.rolloverUnused,
    },
    reminders: {
      billRemindersEnabled:
        typeof parsed.reminders?.billRemindersEnabled === 'boolean'
          ? parsed.reminders.billRemindersEnabled
          : fallback.reminders.billRemindersEnabled,
      daysBeforeDue:
        typeof parsed.reminders?.daysBeforeDue === 'number'
          ? parsed.reminders.daysBeforeDue
          : fallback.reminders.daysBeforeDue,
      dailyLoggingReminder:
        typeof parsed.reminders?.dailyLoggingReminder === 'boolean'
          ? parsed.reminders.dailyLoggingReminder
          : fallback.reminders.dailyLoggingReminder,
      dailyReminderTime:
        parsed.reminders?.dailyReminderTime ?? fallback.reminders.dailyReminderTime,
      recurring: Array.isArray(parsed.reminders?.recurring)
        ? parsed.reminders.recurring
        : fallback.reminders.recurring,
    },
    security: { ...fallback.security, ...(parsed.security ?? {}) },
    lastBackupAt: parsed.lastBackupAt ?? null,
  };
}

export function loadInitialSettingsState(): SettingsState {
  const fallback = buildDefaultSettingsState();

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw =
        window.localStorage.getItem(SETTINGS_STORAGE_KEY) ??
        window.localStorage.getItem(LEGACY_SETTINGS_CONTEXT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SettingsState>;
        return mergeWithDefaultSettings(parsed);
      }
    }
  } catch {
    // Fall back to migrating existing storage keys
  }

  // Migrate from v1 keys if running in browser
  if (typeof window !== 'undefined' && window.localStorage) {
    const legacySettings = loadSettings();
    const legacyBudgets = loadBudgets();
    const legacyCategories = loadCategories();
    const legacyRecurring = loadRecurring();

    const migrated: SettingsState = {
      profile: legacySettings.profile,
      appearance: legacySettings.appearance,
      preferences: legacySettings.preferences,
      budget: {
        overallMonthlyLimit: legacyBudgets.overallMonthlyLimit,
        categoryLimits: legacyBudgets.categoryLimits,
        categories: legacyCategories,
        warnThreshold: legacySettings.budgetSettings.warnThreshold,
        alertThreshold: legacySettings.budgetSettings.alertThreshold,
        rolloverUnused: legacySettings.budgetSettings.rolloverUnused,
      },
      reminders: {
        ...legacySettings.reminders,
        recurring: legacyRecurring,
      },
      security: legacySettings.security,
      lastBackupAt: legacySettings.lastBackupAt,
    };
    persistSettingsState(migrated);
    return migrated;
  }

  return fallback;
}

export function persistSettingsState(state: SettingsState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const serialized = JSON.stringify(state);
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, serialized);
    window.localStorage.setItem(LEGACY_SETTINGS_CONTEXT_KEY, serialized);
    saveSettings({
      profile: state.profile,
      appearance: state.appearance,
      preferences: state.preferences,
      budgetSettings: {
        warnThreshold: state.budget.warnThreshold,
        alertThreshold: state.budget.alertThreshold,
        rolloverUnused: state.budget.rolloverUnused,
      },
      reminders: {
        billRemindersEnabled: state.reminders.billRemindersEnabled,
        daysBeforeDue: state.reminders.daysBeforeDue,
        dailyLoggingReminder: state.reminders.dailyLoggingReminder,
        dailyReminderTime: state.reminders.dailyReminderTime,
      },
      security: state.security,
      lastBackupAt: state.lastBackupAt,
    });
    saveBudgets({
      overallMonthlyLimit: state.budget.overallMonthlyLimit,
      categoryLimits: state.budget.categoryLimits,
    });
    saveCategories(state.budget.categories);
    saveRecurring(state.reminders.recurring);
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function settingsReducer(
  state: SettingsState,
  action: SettingsAction
): SettingsState {
  switch (action.type) {
    case 'UPDATE_PROFILE':
      return {
        ...state,
        profile: { ...state.profile, ...action.payload },
      };

    case 'UPDATE_APPEARANCE':
      return {
        ...state,
        appearance: { ...state.appearance, ...action.payload },
      };

    case 'UPDATE_PREFERENCES':
      return {
        ...state,
        preferences: { ...state.preferences, ...action.payload },
      };

    case 'SET_OVERALL_BUDGET':
      return {
        ...state,
        budget: {
          ...state.budget,
          overallMonthlyLimit: action.payload,
        },
      };

    case 'SET_CATEGORY_LIMIT':
      return {
        ...state,
        budget: {
          ...state.budget,
          categoryLimits: {
            ...state.budget.categoryLimits,
            [action.payload.category]: action.payload.amount,
          },
        },
      };

    case 'UPDATE_BUDGET_POLICY':
      return {
        ...state,
        budget: {
          ...state.budget,
          ...action.payload,
        },
      };

    case 'UPDATE_CATEGORIES': {
      const nextCats = action.payload.categories;
      const nextLimits = action.payload.categoryLimits ?? state.budget.categoryLimits;
      const renamed = action.payload.renamed;
      const nextRecurring = renamed
        ? state.reminders.recurring.map((r) =>
            r.category === renamed.from ? { ...r, category: renamed.to } : r
          )
        : state.reminders.recurring;

      let nextDefaultCat = state.preferences.defaultCategory;
      if (renamed && nextDefaultCat === renamed.from) {
        nextDefaultCat = renamed.to;
      } else if (!nextCats.some((c) => c.name === nextDefaultCat)) {
        nextDefaultCat = nextCats[0]?.name ?? 'Other';
      }

      return {
        ...state,
        preferences:
          nextDefaultCat !== state.preferences.defaultCategory
            ? { ...state.preferences, defaultCategory: nextDefaultCat }
            : state.preferences,
        budget: {
          ...state.budget,
          categories: nextCats,
          categoryLimits: nextLimits,
        },
        reminders: {
          ...state.reminders,
          recurring: nextRecurring,
        },
      };
    }

    case 'UPDATE_REMINDERS':
      return {
        ...state,
        reminders: {
          ...state.reminders,
          ...action.payload,
        },
      };

    case 'SET_RECURRING':
      return {
        ...state,
        reminders: {
          ...state.reminders,
          recurring: action.payload,
        },
      };

    case 'UPDATE_SECURITY':
      return {
        ...state,
        security: {
          ...state.security,
          ...action.payload,
        },
      };

    case 'SET_LAST_BACKUP':
      return {
        ...state,
        lastBackupAt: action.payload,
      };

    case 'RESTORE_STATE':
    case 'RESET_ALL':
      return action.payload;

    default:
      return state;
  }
}

const THEME_TOKENS: Record<ThemePreset, Record<string, string>> = {
  'dark-luxury': {
    'color-scheme': 'dark',
    '--bg-base': '#0B0B0F',
    '--bg-mid': '#0E0E14',
    '--bg-deep': '#09090D',
    '--bg-surface': 'rgba(22, 22, 30, 0.78)',
    '--bg-surface-2': 'rgba(14, 14, 20, 0.70)',
    '--bg-subtle': 'rgba(18, 18, 25, 0.64)',
    '--bg-sidebar': 'rgba(13, 13, 18, 0.92)',
    '--bg-input': 'rgba(0, 0, 0, 0.42)',
    '--bg-hover': 'rgba(255, 255, 255, 0.035)',
    '--bg-track': 'rgba(255, 255, 255, 0.06)',
    '--bg-tooltip': 'rgba(17, 17, 24, 0.96)',
    '--glass-bg-1': 'rgba(22, 22, 30, 0.78)',
    '--glass-bg-2': 'rgba(14, 14, 20, 0.70)',
    '--glass-subtle': 'rgba(18, 18, 25, 0.64)',
    '--text-primary': '#F4F1EA',
    '--text-secondary': '#B8B2A6',
    '--text-muted': '#8C877E',
    '--border-subtle': 'rgba(255, 255, 255, 0.07)',
    '--border-strong': 'rgba(255, 255, 255, 0.12)',
    '--shadow-card': '0 18px 40px -24px rgba(0, 0, 0, 0.85)',
    '--chart-neutral': '#787266',
    '--status-danger': '#F87171',
    '--status-warning': '#FBBF24',
  },
  'midnight-blue': {
    'color-scheme': 'dark',
    '--bg-base': '#060C18',
    '--bg-mid': '#0A1324',
    '--bg-deep': '#050912',
    '--bg-surface': 'rgba(15, 25, 45, 0.80)',
    '--bg-surface-2': 'rgba(10, 17, 32, 0.72)',
    '--bg-subtle': 'rgba(14, 23, 42, 0.68)',
    '--bg-sidebar': 'rgba(8, 15, 30, 0.94)',
    '--bg-input': 'rgba(4, 9, 20, 0.55)',
    '--bg-hover': 'rgba(148, 163, 184, 0.07)',
    '--bg-track': 'rgba(148, 163, 184, 0.12)',
    '--bg-tooltip': 'rgba(10, 18, 36, 0.96)',
    '--glass-bg-1': 'rgba(15, 25, 45, 0.80)',
    '--glass-bg-2': 'rgba(10, 17, 32, 0.72)',
    '--glass-subtle': 'rgba(14, 23, 42, 0.68)',
    '--text-primary': '#F1F5F9',
    '--text-secondary': '#CBD5E1',
    '--text-muted': '#94A3B8',
    '--border-subtle': 'rgba(148, 163, 184, 0.12)',
    '--border-strong': 'rgba(148, 163, 184, 0.20)',
    '--shadow-card': '0 18px 40px -24px rgba(0, 0, 0, 0.85)',
    '--chart-neutral': '#64748B',
    '--status-danger': '#F87171',
    '--status-warning': '#FBBF24',
  },
  'ivory-light': {
    'color-scheme': 'light',
    '--bg-base': '#F6F3EC',
    '--bg-mid': '#EFECE3',
    '--bg-deep': '#EAE5DA',
    '--bg-surface': 'rgba(255, 255, 255, 0.86)',
    '--bg-surface-2': 'rgba(250, 248, 243, 0.80)',
    '--bg-subtle': 'rgba(255, 255, 255, 0.72)',
    '--bg-sidebar': 'rgba(252, 250, 246, 0.94)',
    '--bg-input': 'rgba(255, 255, 255, 0.88)',
    '--bg-hover': 'rgba(24, 23, 21, 0.04)',
    '--bg-track': 'rgba(24, 23, 21, 0.08)',
    '--bg-tooltip': 'rgba(255, 253, 249, 0.98)',
    '--glass-bg-1': 'rgba(255, 255, 255, 0.86)',
    '--glass-bg-2': 'rgba(250, 248, 243, 0.80)',
    '--glass-subtle': 'rgba(255, 255, 255, 0.72)',
    '--text-primary': '#181715',
    '--text-secondary': '#4A463F',
    '--text-muted': '#706B61',
    '--border-subtle': 'rgba(24, 23, 21, 0.09)',
    '--border-strong': 'rgba(24, 23, 21, 0.16)',
    '--shadow-card': '0 16px 36px -22px rgba(42, 36, 24, 0.16)',
    '--chart-neutral': '#7C7466',
    '--status-danger': '#DC2626',
    '--status-warning': '#B45309',
  },
};

const ACCENT_TOKENS: Record<
  AccentPreset,
  {
    primary: string;
    light: string;
    rgb: string;
    on: string;
    lightThemeText: string;
    lightThemeStrong: string;
    lightGradStart: string;
    lightGradMid: string;
    lightGradEnd: string;
  }
> = {
  'champagne-gold': {
    primary: '#D4AF37',
    light: '#F5E6A8',
    rgb: '212, 175, 55',
    on: '#0B0B0F',
    lightThemeText: '#8C6A12',
    lightThemeStrong: '#8F6D14',
    lightGradStart: '#8F6F16',
    lightGradMid: '#B98E23',
    lightGradEnd: '#7C5F11',
  },
  'rose-gold': {
    primary: '#C98A78',
    light: '#F2C9BE',
    rgb: '201, 138, 120',
    on: '#0B0B0F',
    lightThemeText: '#9A5544',
    lightThemeStrong: '#834233',
    lightGradStart: '#9A5544',
    lightGradMid: '#B46A58',
    lightGradEnd: '#834233',
  },
  platinum: {
    primary: '#9CA8B8',
    light: '#E2E8F0',
    rgb: '156, 168, 184',
    on: '#0B0B0F',
    lightThemeText: '#334155',
    lightThemeStrong: '#475569',
    lightGradStart: '#334155',
    lightGradMid: '#475569',
    lightGradEnd: '#1E293B',
  },
  emerald: {
    primary: '#10B981',
    light: '#6EE7B7',
    rgb: '16, 185, 129',
    on: '#052218',
    lightThemeText: '#047857',
    lightThemeStrong: '#059669',
    lightGradStart: '#047857',
    lightGradMid: '#059669',
    lightGradEnd: '#065F46',
  },
};

export function buildRootCssVariables(
  appearance: AppearanceSettings
): Record<string, string> {
  const themeMap = THEME_TOKENS[appearance.theme] ?? THEME_TOKENS['dark-luxury'];
  const accentMap = ACCENT_TOKENS[appearance.accent] ?? ACCENT_TOKENS['champagne-gold'];
  const isLight = appearance.theme === 'ivory-light';

  const sansStack =
    '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  const serifStack =
    '"Playfair Display", Georgia, Cambria, "Times New Roman", Times, serif';
  const displayFont = appearance.fontStyle === 'sans' ? sansStack : serifStack;
  const gradStart = isLight ? accentMap.lightGradStart : accentMap.primary;
  const gradMid = isLight ? accentMap.lightGradMid : accentMap.light;
  const gradEnd = isLight ? accentMap.lightGradEnd : accentMap.primary;

  return {
    ...themeMap,
    '--bg': themeMap['--bg-base'],
    '--surface': themeMap['--bg-surface'],
    '--surface-2': themeMap['--bg-surface-2'],
    '--text': themeMap['--text-primary'],
    '--border': themeMap['--border-subtle'],
    '--bg-overlay': isLight ? 'rgba(24, 23, 21, 0.45)' : 'rgba(0, 0, 0, 0.75)',
    '--accent': accentMap.primary,
    '--accent-light': accentMap.light,
    '--accent-soft': `rgba(${accentMap.rgb}, 0.14)`,
    '--accent-gradient': `linear-gradient(135deg, ${gradStart}, ${gradMid})`,
    '--accent-rgb': accentMap.rgb,
    '--accent-on': accentMap.on,
    '--accent-text': isLight ? accentMap.lightThemeText : accentMap.light,
    '--accent-strong': isLight ? accentMap.lightThemeStrong : accentMap.primary,
    '--accent-grad-start': gradStart,
    '--accent-grad-mid': gradMid,
    '--accent-grad-end': gradEnd,
    '--blur': `${appearance.glassBlur}px`,
    '--glass-blur': `${appearance.glassBlur}px`,
    '--font-heading': displayFont,
    '--font-body': sansStack,
    '--display-font': displayFont,
    '--font-serif': displayFont,
  };
}
