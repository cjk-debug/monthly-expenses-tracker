import type {
  AccentPreset,
  AppSettings,
  CategoryDefinition,
  CategoryIconKey,
  IncomeCategory,
  RecurringExpense,
  ThemePreset,
} from '../types/finance';

export const EXPENSE_CATEGORIES: string[] = [
  'Food & Dining',
  'Rent',
  'Transport',
  'Shopping',
  'Bills & Utilities',
  'Health',
  'Entertainment',
  'Travel',
  'Education',
  'Other',
];

export const INCOME_CATEGORIES: IncomeCategory[] = [
  'Salary & Retainer',
  'Investments',
  'Advisory',
  'Rental Income',
  'Other',
];

export const CATEGORY_CHART_COLORS: Record<string, string> = {
  'Food & Dining': '#E5C158',
  'Rent': '#F5E6A8',
  'Transport': '#C49A32',
  'Shopping': '#D9B382',
  'Bills & Utilities': '#9A8454',
  'Health': '#B89B5E',
  'Entertainment': '#E8D595',
  'Travel': '#A67C2E',
  'Education': '#8E7B5A',
  'Other': '#6E6658',
};

export const DEFAULT_CATEGORY_DEFINITIONS: CategoryDefinition[] = [
  { id: 'cat-food', name: 'Food & Dining', icon: 'utensils', color: '#E5C158' },
  { id: 'cat-rent', name: 'Rent', icon: 'home', color: '#F5E6A8' },
  { id: 'cat-transport', name: 'Transport', icon: 'car', color: '#C49A32' },
  { id: 'cat-shopping', name: 'Shopping', icon: 'shopping', color: '#D9B382' },
  { id: 'cat-bills', name: 'Bills & Utilities', icon: 'zap', color: '#9A8454' },
  { id: 'cat-health', name: 'Health', icon: 'heart', color: '#B89B5E' },
  { id: 'cat-entertainment', name: 'Entertainment', icon: 'clapperboard', color: '#E8D595' },
  { id: 'cat-travel', name: 'Travel', icon: 'plane', color: '#A67C2E' },
  { id: 'cat-education', name: 'Education', icon: 'graduation', color: '#8E7B5A' },
  { id: 'cat-other', name: 'Other', icon: 'more', color: '#6E6658' },
];

export const CATEGORY_ICON_CHOICES: { key: CategoryIconKey; label: string }[] = [
  { key: 'utensils', label: 'Dining' },
  { key: 'home', label: 'Residence' },
  { key: 'car', label: 'Transport' },
  { key: 'shopping', label: 'Shopping' },
  { key: 'zap', label: 'Utilities' },
  { key: 'heart', label: 'Health' },
  { key: 'clapperboard', label: 'Entertainment' },
  { key: 'plane', label: 'Travel' },
  { key: 'graduation', label: 'Education' },
  { key: 'coffee', label: 'Cafe' },
  { key: 'dumbbell', label: 'Fitness' },
  { key: 'music', label: 'Arts' },
  { key: 'shield', label: 'Insurance' },
  { key: 'sparkles', label: 'Luxury' },
  { key: 'gift', label: 'Gifts' },
  { key: 'wrench', label: 'Maintenance' },
  { key: 'book', label: 'Books' },
  { key: 'more', label: 'Other' },
];

export const CATEGORY_COLOR_SWATCHES = [
  '#E5C158',
  '#F5E6A8',
  '#C98A78',
  '#D9B382',
  '#A67C2E',
  '#9CA8B8',
  '#10B981',
  '#B89B5E',
  '#8E7B5A',
  '#6E6658',
];

export const THEME_OPTIONS: {
  id: ThemePreset;
  label: string;
  description: string;
  swatchBg: string;
  swatchFg: string;
}[] = [
  {
    id: 'dark-luxury',
    label: 'Dark Luxury',
    description: 'Deep obsidian with champagne warmth',
    swatchBg: '#0B0B0F',
    swatchFg: '#F5E6A8',
  },
  {
    id: 'ivory-light',
    label: 'Ivory Light',
    description: 'Warm parchment paper and crisp ink',
    swatchBg: '#F6F3EC',
    swatchFg: '#181715',
  },
  {
    id: 'midnight-blue',
    label: 'Midnight Blue',
    description: 'Deep maritime slate with luminous gold',
    swatchBg: '#060C18',
    swatchFg: '#F1F5F9',
  },
];

export const ACCENT_OPTIONS: {
  id: AccentPreset;
  label: string;
  primary: string;
  secondary: string;
}[] = [
  { id: 'champagne-gold', label: 'Champagne Gold', primary: '#D4AF37', secondary: '#F5E6A8' },
  { id: 'rose-gold', label: 'Rose Gold', primary: '#C98A78', secondary: '#F2C9BE' },
  { id: 'platinum', label: 'Platinum', primary: '#9CA8B8', secondary: '#E2E8F0' },
  { id: 'emerald', label: 'Emerald', primary: '#10B981', secondary: '#6EE7B7' },
];

export const DEFAULT_CATEGORY_LIMITS: Record<string, number> = {
  'Food & Dining': 22000,
  'Rent': 50000,
  'Transport': 12000,
  'Shopping': 16000,
  'Bills & Utilities': 10000,
  'Health': 8000,
  'Entertainment': 10000,
  'Travel': 18000,
  'Education': 10000,
  'Other': 8000,
};

export const DEFAULT_OVERALL_BUDGET = 150000;

export const DEFAULT_APP_SETTINGS: AppSettings = {
  profile: {
    fullName: 'CJK',
    email: '',
    phone: '',
    dateOfBirth: '',
    occupation: '',
    membershipTier: 'Gold Member',
    memberSince: '2024-01-15',
    monthlyIncomeTarget: 0,
    savingsGoalAmount: 200000,
    savingsGoalDate: '2026-12-31',
    avatarDataUrl: '',
  },
  appearance: {
    theme: 'dark-luxury',
    accent: 'champagne-gold',
    fontStyle: 'serif',
    animationsEnabled: true,
    compactMode: false,
    glassBlur: 16,
  },
  preferences: {
    currency: 'INR',
    numberFormat: 'indian',
    dateFormat: 'YYYY-MM-DD',
    firstDayOfWeek: 'monday',
    monthStartDay: 1,
    defaultTransactionType: 'expense',
    defaultCategory: 'Food & Dining',
  },
  budgetSettings: {
    warnThreshold: 80,
    alertThreshold: 100,
    rolloverUnused: false,
  },
  reminders: {
    billRemindersEnabled: true,
    daysBeforeDue: 3,
    dailyLoggingReminder: false,
    dailyReminderTime: '20:30',
  },
  security: {
    pinEnabled: false,
    pinCode: '',
    hideBalances: false,
    autoLockMinutes: 5,
  },
  lastBackupAt: null,
};

export function buildSeedRecurringExpenses(referenceDate: Date = new Date()): RecurringExpense[] {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const nextMonthDate = new Date(year, month + 1, 1);
  const dueInTwoDays = new Date(referenceDate);
  dueInTwoDays.setDate(dueInTwoDays.getDate() + 2);

  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  return [
    {
      id: 'rec-1',
      title: 'Residency & Concierge Lease',
      amount: 45000,
      category: 'Rent',
      frequency: 'Monthly',
      nextDueDate: fmt(nextMonthDate),
      active: true,
    },
    {
      id: 'rec-2',
      title: 'Private Fiber & Smart Energy',
      amount: 3450,
      category: 'Bills & Utilities',
      frequency: 'Monthly',
      nextDueDate: fmt(dueInTwoDays),
      active: true,
    },
    {
      id: 'rec-3',
      title: 'Equinox Wellness Membership',
      amount: 5200,
      category: 'Health',
      frequency: 'Monthly',
      nextDueDate: fmt(new Date(year, month + 1, 5)),
      active: true,
    },
  ];
}
