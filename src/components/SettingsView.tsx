import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Database,
  HelpCircle,
  Layers,
  Palette,
  Repeat,
  Shield,
  Sliders,
  User,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { AboutHelpSection } from './settings/AboutHelpSection';
import { AppearanceSection } from './settings/AppearanceSection';
import { BudgetCategoriesSection } from './settings/BudgetCategoriesSection';
import { DataManagementSection } from './settings/DataManagementSection';
import { PreferencesSection } from './settings/PreferencesSection';
import { ProfileSection } from './settings/ProfileSection';
import { RecurringSection } from './settings/RecurringSection';
import { SecuritySection } from './settings/SecuritySection';
import type { RecurringExpense, SettingsSubTab, Transaction } from '../types/finance';

interface SettingsViewProps {
  currentMonthSavings: number;
  transactions: Transaction[];
  onRenameTransactionsCategory: (from: string, to: string) => void;
  onPostRecurringNow: (item: RecurringExpense) => void;
  onLockNow: () => void;
  onExportAllCsv: () => void;
  onExportJsonBackup: () => void;
  onImportJsonBackup: (raw: unknown) => void;
  onResetAllData: () => void;
}

const SUB_TABS: { id: SettingsSubTab; label: string; icon: typeof User }[] = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'preferences', label: 'Preferences', icon: Sliders },
  { id: 'budget-categories', label: 'Budget & Categories', icon: Layers },
  { id: 'recurring', label: 'Recurring & Reminders', icon: Repeat },
  { id: 'security', label: 'Security & Privacy', icon: Shield },
  { id: 'data', label: 'Data Management', icon: Database },
  { id: 'about', label: 'About & Help', icon: HelpCircle },
];

export function SettingsView({
  currentMonthSavings,
  transactions,
  onRenameTransactionsCategory,
  onPostRecurringNow,
  onLockNow,
  onExportAllCsv,
  onExportJsonBackup,
  onImportJsonBackup,
  onResetAllData,
}: SettingsViewProps) {
  const { settings } = useSettings();
  const [subTab, setSubTab] = useState<SettingsSubTab>('profile');
  const animationsEnabled = settings.appearance.animationsEnabled;

  const panelContent = (
    <>
      {subTab === 'profile' && (
        <ProfileSection currentMonthSavings={currentMonthSavings} />
      )}

      {subTab === 'appearance' && <AppearanceSection />}

      {subTab === 'preferences' && <PreferencesSection />}

      {subTab === 'budget-categories' && (
        <BudgetCategoriesSection
          transactions={transactions}
          onRenameTransactionsCategory={onRenameTransactionsCategory}
        />
      )}

      {subTab === 'recurring' && (
        <RecurringSection onPostRecurringNow={onPostRecurringNow} />
      )}

      {subTab === 'security' && <SecuritySection onLockNow={onLockNow} />}

      {subTab === 'data' && (
        <DataManagementSection
          transactionCount={transactions.length}
          onExportAllCsv={onExportAllCsv}
          onExportJsonBackup={onExportJsonBackup}
          onImportJsonBackup={onImportJsonBackup}
          onResetAllData={onResetAllData}
        />
      )}

      {subTab === 'about' && <AboutHelpSection />}
    </>
  );

  return (
    <div className="space-y-6 compact-stack">
      {/* Horizontal sub-tab strip */}
      <div
        role="tablist"
        aria-label="Profile and Settings Sections"
        className="luxury-glass-subtle rounded-2xl p-1.5 flex items-center lg:flex-wrap gap-1 overflow-x-auto"
      >
        {SUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className={`min-h-[38px] px-3 rounded-xl flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                active
                  ? 'bg-[rgba(var(--accent-rgb),0.18)] text-accent border border-[rgba(var(--accent-rgb),0.38)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent'
              }`}
            >
              <Icon size={14} aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active sub-tab panel with smooth non-blocking transition */}
      {animationsEnabled ? (
        <motion.div
          key={subTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        >
          {panelContent}
        </motion.div>
      ) : (
        <div key={subTab}>{panelContent}</div>
      )}
    </div>
  );
}
