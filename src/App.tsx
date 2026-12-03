import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  LayoutDashboard,
  Lock,
  PieChart as PieChartIcon,
  Plus,
  ReceiptText,
  SlidersHorizontal,
  UserCog,
} from 'lucide-react';
import { DEFAULT_APP_SETTINGS } from './constants/categories';
import { CURRENCIES } from './constants/currencies';
import { useSettings } from './context/SettingsContext';
import { buildDefaultSettingsState } from './context/settingsReducer';
import { AvatarBadge } from './components/AvatarBadge';
import { BudgetsView } from './components/BudgetsView';
import { DashboardView } from './components/DashboardView';
import { InsightsView } from './components/InsightsView';
import { PinLockScreen } from './components/PinLockScreen';
import { SettingsView } from './components/SettingsView';
import { ToastContainer } from './components/ToastContainer';
import { TransactionModal } from './components/TransactionModal';
import { TransactionsView } from './components/TransactionsView';
import type {
  AppSettings,
  BudgetConfig,
  CategoryDefinition,
  CurrencyCode,
  PageTab,
  RecurringExpense,
  SettingsState,
  Transaction,
  TransactionCategory,
  TransactionType,
} from './types/finance';
import {
  advanceRecurringDate,
  computeCategorySpend,
  computeEffectiveBudget,
  computeMonthlySummary,
  formatDate,
  formatMonthLabel,
  generateAllTransactionsCsv,
  generateMonthCsv,
  getBudgetStatus,
  getCycleBounds,
  getCycleMonthKeyForDate,
  getFirstName,
  getTimeGreeting,
  getTodayDateString,
  processDueRecurringExpenses,
  shiftMonth,
  validateBackupPayload,
} from './utils/finance';
import {
  clearAllPersistedData,
  loadTransactions,
  saveTransactions,
} from './utils/storage';

const NAV_ITEMS: {
  id: PageTab;
  label: string;
  mobileLabel: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', mobileLabel: 'Ledger', icon: ReceiptText },
  { id: 'budgets', label: 'Budgets', mobileLabel: 'Budgets', icon: SlidersHorizontal },
  { id: 'insights', label: 'Insights', mobileLabel: 'Insights', icon: PieChartIcon },
  { id: 'settings', label: 'Profile & Settings', mobileLabel: 'Settings', icon: UserCog },
];

const PAGE_TITLES: Record<PageTab, string> = {
  dashboard: 'Executive Overview',
  transactions: 'Transaction Ledger',
  budgets: 'Budget Guardrails',
  insights: 'Wealth Insights',
  settings: 'Profile & Settings',
};

export default function App() {
  const {
    state,
    toasts,
    notify,
    dismissToast,
    setCurrency,
    setRecurring,
    updateSecurity,
    setLastBackup,
    restoreState,
    resetAllSettings,
  } = useSettings();

  const [activeTab, setActiveTab] = useState<PageTab>('dashboard');
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    getCycleMonthKeyForDate(getTodayDateString(), state.preferences.monthStartDay)
  );
  const [monthDirection, setMonthDirection] = useState<number>(1);

  const [transactions, setTransactions] = useState<Transaction[]>(() => loadTransactions());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  // Engage PIN lock immediately on startup/reload when PIN lock is enabled
  const [isLocked, setIsLocked] = useState<boolean>(() =>
    Boolean(state.security.pinEnabled && /^\d{4}$/.test(state.security.pinCode))
  );

  const idleTimerRef = useRef<number | null>(null);
  const checkedDueRecurringRef = useRef(false);

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  // Auto-generate transactions for any recurring expenses due on or before today on startup
  useEffect(() => {
    if (checkedDueRecurringRef.current) return;
    checkedDueRecurringRef.current = true;
    const todayStr = getTodayDateString();
    const { generatedTransactions, updatedRecurring } = processDueRecurringExpenses(
      state.reminders.recurring,
      transactions,
      todayStr
    );
    if (generatedTransactions.length > 0) {
      setTransactions((prev) => [...generatedTransactions, ...prev]);
      setRecurring(
        updatedRecurring,
        `Auto-logged ${generatedTransactions.length} due recurring ${
          generatedTransactions.length === 1 ? 'bill' : 'bills'
        }.`
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep active cycle aligned when monthStartDay changes
  useEffect(() => {
    setSelectedMonth(
      getCycleMonthKeyForDate(getTodayDateString(), state.preferences.monthStartDay)
    );
  }, [state.preferences.monthStartDay]);

  // Inactivity auto-lock timer
  useEffect(() => {
    const { pinEnabled, autoLockMinutes, pinCode } = state.security;
    if (!pinEnabled || !pinCode || autoLockMinutes <= 0 || isLocked) {
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      return;
    }

    const resetIdleTimer = () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        setIsLocked(true);
      }, autoLockMinutes * 60 * 1000);
    };

    resetIdleTimer();
    const events = ['mousedown', 'keydown', 'touchstart', 'scroll'];
    events.forEach((evt) => window.addEventListener(evt, resetIdleTimer, { passive: true }));
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      events.forEach((evt) => window.removeEventListener(evt, resetIdleTimer));
    };
  }, [state.security, isLocked]);

  const handleMonthStep = (delta: number) => {
    setMonthDirection(delta);
    setSelectedMonth((prev) => shiftMonth(prev, delta));
  };

  const handleOpenAddModal = () => {
    setEditingTx(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setIsModalOpen(true);
  };

  const handleSaveTransaction = (payload: {
    id?: string;
    type: TransactionType;
    amount: number;
    category: TransactionCategory;
    date: string;
    note: string;
  }) => {
    const nextTransactions: Transaction[] = payload.id
      ? transactions.map((tx) =>
          tx.id === payload.id
            ? {
                ...tx,
                type: payload.type,
                amount: payload.amount,
                category: payload.category,
                date: payload.date,
                note: payload.note,
              }
            : tx
        )
      : [
          {
            id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            type: payload.type,
            amount: payload.amount,
            category: payload.category,
            date: payload.date,
            note: payload.note,
            createdAt: Date.now(),
          },
          ...transactions,
        ];

    setTransactions(nextTransactions);

    const txMonth = getCycleMonthKeyForDate(
      payload.date,
      state.preferences.monthStartDay
    );

    if (payload.id) {
      notify('Transaction updated.');
    } else {
      if (txMonth !== selectedMonth) {
        setSelectedMonth(txMonth);
      }
      notify(
        payload.type === 'income' ? 'Income entry recorded.' : 'Expense entry recorded.'
      );
    }

    if (payload.type === 'expense') {
      const { warnThreshold, alertThreshold, overallMonthlyLimit, rolloverUnused, categoryLimits } =
        state.budget;
      const prevSummary = computeMonthlySummary(
        transactions,
        txMonth,
        state.preferences.monthStartDay
      );
      const nextSummary = computeMonthlySummary(
        nextTransactions,
        txMonth,
        state.preferences.monthStartDay
      );
      const prevEffective = computeEffectiveBudget(
        overallMonthlyLimit,
        transactions,
        txMonth,
        state.preferences.monthStartDay,
        rolloverUnused
      ).effectiveLimit;
      const nextEffective = computeEffectiveBudget(
        overallMonthlyLimit,
        nextTransactions,
        txMonth,
        state.preferences.monthStartDay,
        rolloverUnused
      ).effectiveLimit;

      const prevOverall = getBudgetStatus(
        prevSummary.totalExpenses,
        prevEffective,
        warnThreshold,
        alertThreshold
      );
      const nextOverall = getBudgetStatus(
        nextSummary.totalExpenses,
        nextEffective,
        warnThreshold,
        alertThreshold
      );

      if (nextOverall.state === 'exceeded' && prevOverall.state !== 'exceeded') {
        notify(
          `Monthly budget alert: spending reached ${nextOverall.percentage}% of limit.`,
          'error'
        );
      } else if (nextOverall.state === 'warning' && prevOverall.state === 'healthy') {
        notify(
          `Monthly budget notice: spending reached ${nextOverall.percentage}% of limit.`,
          'warning'
        );
      } else {
        const catLimit = categoryLimits[payload.category] ?? 0;
        if (catLimit > 0) {
          const prevCatSpend =
            computeCategorySpend(
              transactions,
              txMonth,
              state.preferences.monthStartDay,
              state.budget.categories
            ).find((c) => c.category === payload.category)?.amount ?? 0;
          const nextCatSpend =
            computeCategorySpend(
              nextTransactions,
              txMonth,
              state.preferences.monthStartDay,
              state.budget.categories
            ).find((c) => c.category === payload.category)?.amount ?? 0;
          const prevCat = getBudgetStatus(
            prevCatSpend,
            catLimit,
            warnThreshold,
            alertThreshold
          );
          const nextCat = getBudgetStatus(
            nextCatSpend,
            catLimit,
            warnThreshold,
            alertThreshold
          );
          if (nextCat.state === 'exceeded' && prevCat.state !== 'exceeded') {
            notify(
              `${payload.category} budget exceeded (${nextCat.percentage}%).`,
              'error'
            );
          } else if (nextCat.state === 'warning' && prevCat.state === 'healthy') {
            notify(
              `${payload.category} reached ${nextCat.percentage}% of category limit.`,
              'warning'
            );
          }
        }
      }
    }

    setIsModalOpen(false);
    setEditingTx(null);
  };

  const handleDeleteTransaction = (tx: Transaction) => {
    setTransactions((prev) => prev.filter((item) => item.id !== tx.id));
    notify(`Removed "${tx.note || tx.category}".`);
  };

  const handleRenameTransactionsCategory = (from: string, to: string) => {
    setTransactions((prev) =>
      prev.map((tx) => (tx.category === from ? { ...tx, category: to } : tx))
    );
  };

  const handlePostRecurringNow = (item: RecurringExpense) => {
    const today = getTodayDateString();
    const newTx: Transaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'expense',
      amount: item.amount,
      category: item.category,
      date: today,
      note: item.title,
      createdAt: Date.now(),
    };
    setTransactions((prev) => [newTx, ...prev]);
    setRecurring(
      state.reminders.recurring.map((r) =>
        r.id === item.id
          ? { ...r, nextDueDate: advanceRecurringDate(r.nextDueDate, r.frequency) }
          : r
      ),
      `Logged "${item.title}" to ledger.`
    );
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportMonthCsv = () => {
    const csv = generateMonthCsv(
      transactions,
      selectedMonth,
      state.preferences.currency,
      state.preferences.monthStartDay,
      state.preferences.dateFormat
    );
    downloadFile(csv, `aurum-ledger-${selectedMonth}.csv`, 'text/csv;charset=utf-8;');
    notify(`Exported ${formatMonthLabel(selectedMonth)} statement.`);
  };

  const handleExportAllCsv = () => {
    const csv = generateAllTransactionsCsv(
      transactions,
      state.preferences.currency,
      state.preferences.dateFormat
    );
    downloadFile(
      csv,
      `aurum-ledger-all-${getTodayDateString()}.csv`,
      'text/csv;charset=utf-8;'
    );
    setLastBackup(new Date().toISOString());
    notify('Exported full CSV ledger.');
  };

  const handleExportJsonBackup = () => {
    const legacySettings: AppSettings = {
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
    };

    const payload = {
      version: '2.0.0',
      exportedAt: new Date().toISOString(),
      transactions,
      budgets: {
        overallMonthlyLimit: state.budget.overallMonthlyLimit,
        categoryLimits: state.budget.categoryLimits,
      },
      categories: state.budget.categories,
      recurring: state.reminders.recurring,
      settings: legacySettings,
      contextState: state,
    };
    downloadFile(
      JSON.stringify(payload, null, 2),
      `aurum-backup-${getTodayDateString()}.json`,
      'application/json'
    );
    setLastBackup(new Date().toISOString());
    notify('JSON backup exported.');
  };

  const handleImportJsonBackup = (raw: unknown) => {
    const check = validateBackupPayload(raw);
    if (!check.valid) {
      notify(check.error ?? 'Invalid backup file.', 'error');
      return;
    }
    const data = raw as {
      transactions: Transaction[];
      budgets?: BudgetConfig;
      categories?: CategoryDefinition[];
      recurring?: RecurringExpense[];
      settings?: AppSettings;
      contextState?: SettingsState;
    };

    const fallback = buildDefaultSettingsState();
    setTransactions(data.transactions);

    if (data.contextState) {
      restoreState({
        ...fallback,
        ...data.contextState,
        profile: { ...fallback.profile, ...data.contextState.profile },
        appearance: { ...fallback.appearance, ...data.contextState.appearance },
        preferences: { ...fallback.preferences, ...data.contextState.preferences },
        budget: { ...fallback.budget, ...data.contextState.budget },
        reminders: { ...fallback.reminders, ...data.contextState.reminders },
        security: { ...fallback.security, ...data.contextState.security },
      });
    } else {
      const s = data.settings;
      restoreState({
        profile: { ...DEFAULT_APP_SETTINGS.profile, ...(s?.profile ?? {}) },
        appearance: { ...DEFAULT_APP_SETTINGS.appearance, ...(s?.appearance ?? {}) },
        preferences: { ...DEFAULT_APP_SETTINGS.preferences, ...(s?.preferences ?? {}) },
        budget: {
          overallMonthlyLimit:
            data.budgets?.overallMonthlyLimit ?? fallback.budget.overallMonthlyLimit,
          categoryLimits: {
            ...fallback.budget.categoryLimits,
            ...(data.budgets?.categoryLimits ?? {}),
          },
          categories:
            Array.isArray(data.categories) && data.categories.length > 0
              ? data.categories
              : fallback.budget.categories,
          warnThreshold:
            s?.budgetSettings?.warnThreshold ?? fallback.budget.warnThreshold,
          alertThreshold:
            s?.budgetSettings?.alertThreshold ?? fallback.budget.alertThreshold,
          rolloverUnused:
            s?.budgetSettings?.rolloverUnused ?? fallback.budget.rolloverUnused,
        },
        reminders: {
          ...fallback.reminders,
          ...(s?.reminders ?? {}),
          recurring: Array.isArray(data.recurring)
            ? data.recurring
            : fallback.reminders.recurring,
        },
        security: { ...DEFAULT_APP_SETTINGS.security, ...(s?.security ?? {}) },
        lastBackupAt: s?.lastBackupAt ?? new Date().toISOString(),
      });
    }
    notify(`Restored ${data.transactions.length} transactions from backup.`);
  };

  const handleResetAllData = () => {
    clearAllPersistedData();
    setTransactions([]);
    resetAllSettings();
    setIsLocked(false);
    setActiveTab('dashboard');
    notify('All local data and profile settings have been reset.');
  };

  const greeting = `${getTimeGreeting()}, ${getFirstName(state.profile.fullName)}`;
  const monthLabel = formatMonthLabel(selectedMonth);
  const cycleBounds = getCycleBounds(selectedMonth, state.preferences.monthStartDay);
  const currentMonthSummary = computeMonthlySummary(
    transactions,
    selectedMonth,
    state.preferences.monthStartDay
  );

  const activeViewContent = (
    <>
      {activeTab === 'dashboard' && (
        <DashboardView
          transactions={transactions}
          monthKey={selectedMonth}
          onNavigate={setActiveTab}
          onAddTransaction={handleOpenAddModal}
          onEditTransaction={handleOpenEditModal}
        />
      )}

      {activeTab === 'transactions' && (
        <TransactionsView
          transactions={transactions}
          monthKey={selectedMonth}
          onEdit={handleOpenEditModal}
          onDelete={handleDeleteTransaction}
          onAddNew={handleOpenAddModal}
          onExportCsv={handleExportMonthCsv}
        />
      )}

      {activeTab === 'budgets' && (
        <BudgetsView
          transactions={transactions}
          monthKey={selectedMonth}
        />
      )}

      {activeTab === 'insights' && (
        <InsightsView
          transactions={transactions}
          monthKey={selectedMonth}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsView
          currentMonthSavings={currentMonthSummary.remainingBalance}
          transactions={transactions}
          onRenameTransactionsCategory={handleRenameTransactionsCategory}
          onPostRecurringNow={handlePostRecurringNow}
          onLockNow={() => setIsLocked(true)}
          onExportAllCsv={handleExportAllCsv}
          onExportJsonBackup={handleExportJsonBackup}
          onImportJsonBackup={handleImportJsonBackup}
          onResetAllData={handleResetAllData}
        />
      )}
    </>
  );

  return (
    <MotionConfig
      reducedMotion={state.appearance.animationsEnabled ? 'user' : 'always'}
    >
      <div className="min-h-screen flex flex-col lg:flex-row text-[var(--text-primary)]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between border-r border-[rgba(var(--accent-rgb),0.16)] bg-[var(--bg-sidebar)] backdrop-blur-xl px-5 py-7 sticky top-0 h-screen">
          <div className="space-y-8">
            <div className="px-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl gold-gradient-bg flex items-center justify-center font-serif font-bold text-lg shadow-[0_0_20px_-4px_rgba(var(--accent-rgb),0.45)]">
                  A
                </div>
                <span className="font-serif text-xl font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
                  Aurum
                </span>
              </div>
            </div>

            <nav aria-label="Main Navigation" className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-[rgba(var(--accent-rgb),0.15)] text-accent border border-[rgba(var(--accent-rgb),0.32)] shadow-[0_8px_20px_-12px_rgba(var(--accent-rgb),0.45)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] border border-transparent'
                    }`}
                  >
                    <Icon
                      size={18}
                      className={isActive ? 'text-accent-strong' : 'text-[var(--text-muted)]'}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-4 pt-6 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="w-full p-2.5 rounded-xl bg-[var(--bg-hover)] hover:bg-[rgba(var(--accent-rgb),0.09)] border border-[var(--border-subtle)] flex items-center gap-3 text-left transition-colors"
            >
              <AvatarBadge
                fullName={state.profile.fullName}
                avatarDataUrl={state.profile.avatarDataUrl}
                size="sm"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {state.profile.fullName}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] truncate">
                  {state.profile.occupation || state.profile.membershipTier}
                </p>
              </div>
            </button>

            <div>
              <label
                htmlFor="desktop-currency-select"
                className="block text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--text-muted)] mb-2 px-1"
              >
                Reporting Currency
              </label>
              <select
                id="desktop-currency-select"
                value={state.preferences.currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-xs font-medium text-[var(--text-primary)]"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.symbol} {c.code} · {c.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleExportMonthCsv}
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-[rgba(var(--accent-rgb),0.28)] bg-[rgba(var(--accent-rgb),0.08)] hover:bg-[rgba(var(--accent-rgb),0.16)] text-xs font-medium text-accent flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Download size={14} aria-hidden="true" />
              <span>Export Month CSV</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0 pb-24 lg:pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-5 sm:pt-7 space-y-7">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    aria-label="Open profile and settings"
                    className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] shrink-0"
                  >
                    <AvatarBadge
                      fullName={state.profile.fullName}
                      avatarDataUrl={state.profile.avatarDataUrl}
                      size="md"
                    />
                  </button>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent-strong truncate">
                      {greeting}
                      {state.profile.occupation ? ` · ${state.profile.occupation}` : ''}
                    </p>
                    <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-0.5 tracking-tight truncate">
                      {PAGE_TITLES[activeTab]}
                    </h1>
                    {state.preferences.monthStartDay !== 1 && (
                      <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                        Cycle {formatDate(cycleBounds.start, state.preferences.dateFormat)} –{' '}
                        {formatDate(cycleBounds.end, state.preferences.dateFormat)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Mobile quick currency */}
                <div className="lg:hidden shrink-0">
                  <label htmlFor="mobile-currency-select" className="sr-only">
                    Currency
                  </label>
                  <select
                    id="mobile-currency-select"
                    value={state.preferences.currency}
                    onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                    className="h-10 px-2.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-xs font-medium text-accent"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.symbol} {c.code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-2 sm:gap-2.5">
                {/* Privacy / Lock quick toggles */}
                <button
                  type="button"
                  onClick={() =>
                    updateSecurity({ hideBalances: !state.security.hideBalances })
                  }
                  aria-label={
                    state.security.hideBalances ? 'Show balances' : 'Hide balances'
                  }
                  title={
                    state.security.hideBalances ? 'Show balances' : 'Hide balances'
                  }
                  className="min-h-[42px] min-w-[42px] rounded-xl luxury-glass-subtle flex items-center justify-center text-[var(--text-secondary)] hover:text-accent transition-colors shrink-0"
                >
                  {state.security.hideBalances ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>

                {state.security.pinEnabled && (
                  <button
                    type="button"
                    onClick={() => setIsLocked(true)}
                    aria-label="Lock application"
                    title="Lock application"
                    className="min-h-[42px] min-w-[42px] rounded-xl luxury-glass-subtle flex items-center justify-center text-[var(--text-secondary)] hover:text-accent transition-colors shrink-0"
                  >
                    <Lock size={16} />
                  </button>
                )}

                {/* Month / Year Selector */}
                <div
                  aria-label="Month selector"
                  className="luxury-glass-subtle rounded-xl p-1 flex items-center gap-0.5 sm:gap-1"
                >
                  <button
                    type="button"
                    onClick={() => handleMonthStep(-1)}
                    aria-label="Previous month"
                    className="min-h-[36px] min-w-[34px] sm:min-w-[38px] rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-accent flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  <div className="w-24 sm:w-36 text-center overflow-hidden">
                    {state.appearance.animationsEnabled ? (
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={selectedMonth}
                          initial={{ opacity: 0, x: monthDirection * 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: monthDirection * -12 }}
                          transition={{ duration: 0.18 }}
                          className="block text-xs sm:text-sm font-medium text-[var(--text-primary)] whitespace-nowrap"
                        >
                          {monthLabel}
                        </motion.span>
                      </AnimatePresence>
                    ) : (
                      <span className="block text-xs sm:text-sm font-medium text-[var(--text-primary)] whitespace-nowrap">
                        {monthLabel}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleMonthStep(1)}
                    aria-label="Next month"
                    className="min-h-[36px] min-w-[34px] sm:min-w-[38px] rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-accent flex items-center justify-center transition-colors"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="min-h-[44px] px-3 sm:px-5 rounded-xl gold-gradient-bg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 sm:gap-2 hover:brightness-105 active:scale-[0.99] transition-all whitespace-nowrap shadow-[0_8px_24px_-8px_rgba(var(--accent-rgb),0.55)]"
                >
                  <Plus size={16} strokeWidth={2.25} aria-hidden="true" />
                  <span className="hidden sm:inline">Add Transaction</span>
                  <span className="sm:hidden">Add</span>
                </button>
              </div>
            </header>

            <main>
              {state.appearance.animationsEnabled ? (
                <motion.div
                  key={`${activeTab}-${selectedMonth}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  {activeViewContent}
                </motion.div>
              ) : (
                <div key={`${activeTab}-${selectedMonth}`}>{activeViewContent}</div>
              )}
            </main>
          </div>
        </div>

        {/* Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[var(--bg-sidebar)] backdrop-blur-xl border-t border-[rgba(var(--accent-rgb),0.2)] grid grid-cols-5 items-center px-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
                  isActive
                    ? 'text-accent'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon
                  size={19}
                  className={isActive ? 'text-accent-strong' : ''}
                  aria-hidden="true"
                />
                <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </nav>

        <TransactionModal
          isOpen={isModalOpen}
          editingTransaction={editingTx}
          defaultMonthKey={selectedMonth}
          onClose={() => {
            setIsModalOpen(false);
            setEditingTx(null);
          }}
          onSave={handleSaveTransaction}
        />

        {isLocked && state.security.pinEnabled && (
          <PinLockScreen onUnlock={() => setIsLocked(false)} />
        )}

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    </MotionConfig>
  );
}
