export type TransactionType = 'income' | 'expense';

export type ExpenseCategory =
  | 'Food & Dining'
  | 'Rent'
  | 'Transport'
  | 'Shopping'
  | 'Bills & Utilities'
  | 'Health'
  | 'Entertainment'
  | 'Travel'
  | 'Education'
  | 'Other'
  | (string & {});

export type IncomeCategory =
  | 'Salary & Retainer'
  | 'Investments'
  | 'Advisory'
  | 'Rental Income'
  | 'Other';

export type TransactionCategory = ExpenseCategory | IncomeCategory;

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SGD' | 'CHF' | 'JPY';

export type PageTab = 'dashboard' | 'transactions' | 'budgets' | 'insights' | 'settings';

export type SettingsSubTab =
  | 'profile'
  | 'appearance'
  | 'preferences'
  | 'budget-categories'
  | 'recurring'
  | 'security'
  | 'data'
  | 'about';

export type ThemePreset = 'dark-luxury' | 'ivory-light' | 'midnight-blue';
export type AccentPreset = 'champagne-gold' | 'rose-gold' | 'platinum' | 'emerald';
export type FontStylePreset = 'serif' | 'sans';
export type NumberFormatStyle = 'indian' | 'international';
export type DateFormatStyle = 'YYYY-MM-DD' | 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'MMM D, YYYY';
export type FirstDayOfWeek = 'monday' | 'sunday';
export type RecurringFrequency = 'Weekly' | 'Monthly' | 'Quarterly' | 'Yearly';

export type CategoryIconKey =
  | 'utensils'
  | 'home'
  | 'car'
  | 'shopping'
  | 'zap'
  | 'heart'
  | 'clapperboard'
  | 'plane'
  | 'graduation'
  | 'more'
  | 'coffee'
  | 'dumbbell'
  | 'music'
  | 'shield'
  | 'sparkles'
  | 'gift'
  | 'wrench'
  | 'book';

export interface CategoryDefinition {
  id: string;
  name: string;
  icon: CategoryIconKey;
  color: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: number;
}

export interface BudgetConfig {
  overallMonthlyLimit: number;
  categoryLimits: Record<string, number>;
}

export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  occupation: string;
  membershipTier: 'Gold Member' | 'Platinum Member' | 'Private Client';
  memberSince: string; // YYYY-MM-DD
  monthlyIncomeTarget: number;
  savingsGoalAmount: number;
  savingsGoalDate: string;
  avatarDataUrl: string;
}

export interface AppearanceSettings {
  theme: ThemePreset;
  accent: AccentPreset;
  fontStyle: FontStylePreset;
  animationsEnabled: boolean;
  compactMode: boolean;
  glassBlur: number; // 0 to 32
}

export interface PreferencesSettings {
  currency: CurrencyCode;
  numberFormat: NumberFormatStyle;
  dateFormat: DateFormatStyle;
  firstDayOfWeek: FirstDayOfWeek;
  monthStartDay: number; // 1..28
  defaultTransactionType: TransactionType;
  defaultCategory: string;
}

export interface BudgetSettings {
  warnThreshold: number; // e.g., 80
  alertThreshold: number; // e.g., 100
  rolloverUnused: boolean;
}

export interface RecurringExpense {
  id: string;
  title: string;
  amount: number;
  category: string;
  frequency: RecurringFrequency;
  nextDueDate: string; // YYYY-MM-DD
  active: boolean;
}

export interface ReminderSettings {
  billRemindersEnabled: boolean;
  daysBeforeDue: number;
  dailyLoggingReminder: boolean;
  dailyReminderTime: string;
}

export interface SecuritySettings {
  pinEnabled: boolean;
  pinCode: string; // 4-digit string
  hideBalances: boolean;
  autoLockMinutes: number; // 0 = never
}

export interface AppSettings {
  profile: UserProfile;
  appearance: AppearanceSettings;
  preferences: PreferencesSettings;
  budgetSettings: BudgetSettings;
  reminders: ReminderSettings;
  security: SecuritySettings;
  lastBackupAt: string | null;
}

export interface SettingsBudgetState {
  overallMonthlyLimit: number;
  categoryLimits: Record<string, number>;
  categories: CategoryDefinition[];
  warnThreshold: number;
  alertThreshold: number;
  rolloverUnused: boolean;
}

export interface SettingsRemindersState extends ReminderSettings {
  recurring: RecurringExpense[];
}

export interface SettingsState {
  profile: UserProfile;
  appearance: AppearanceSettings;
  preferences: PreferencesSettings;
  budget: SettingsBudgetState;
  reminders: SettingsRemindersState;
  security: SecuritySettings;
  lastBackupAt: string | null;
}

export type SettingsAction =
  | { type: 'UPDATE_PROFILE'; payload: Partial<UserProfile> }
  | { type: 'UPDATE_APPEARANCE'; payload: Partial<AppearanceSettings> }
  | { type: 'UPDATE_PREFERENCES'; payload: Partial<PreferencesSettings> }
  | { type: 'SET_OVERALL_BUDGET'; payload: number }
  | { type: 'SET_CATEGORY_LIMIT'; payload: { category: string; amount: number } }
  | { type: 'UPDATE_BUDGET_POLICY'; payload: Partial<BudgetSettings> }
  | {
      type: 'UPDATE_CATEGORIES';
      payload: {
        categories: CategoryDefinition[];
        categoryLimits?: Record<string, number>;
        renamed?: { from: string; to: string };
      };
    }
  | { type: 'UPDATE_REMINDERS'; payload: Partial<ReminderSettings> }
  | { type: 'SET_RECURRING'; payload: RecurringExpense[] }
  | { type: 'UPDATE_SECURITY'; payload: Partial<SecuritySettings> }
  | { type: 'SET_LAST_BACKUP'; payload: string }
  | { type: 'RESTORE_STATE'; payload: SettingsState }
  | { type: 'RESET_ALL'; payload: SettingsState };

export interface MonthlySummary {
  totalIncome: number;
  totalExpenses: number;
  remainingBalance: number;
  savingsRate: number;
}

export interface CategorySpendItem {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface DailySpendPoint {
  day: number;
  date: string;
  label: string;
  expense: number;
  cumulative: number;
}

export interface SixMonthPoint {
  monthKey: string;
  label: string;
  income: number;
  expenses: number;
  savings: number;
}

export interface SmartInsightsData {
  highestCategory: { category: string; amount: number; share: number } | null;
  averageDailySpend: number;
  projectedMonthEndSpend: number;
  daysElapsed: number;
  daysInMonth: number;
  totalExpenses: number;
}

export interface BudgetStatusInfo {
  spent: number;
  limit: number;
  ratio: number;
  percentage: number;
  state: 'healthy' | 'warning' | 'exceeded' | 'unset';
  label: string;
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'gold' | 'warning' | 'error';
}
