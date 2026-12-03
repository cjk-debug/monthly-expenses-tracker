import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownLeft, ArrowUpRight, PiggyBank, Wallet } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { AnimatedNumber } from './AnimatedNumber';
import { Money } from './Money';
import type { MonthlySummary } from '../types/finance';

interface SummaryCardsProps {
  summary: MonthlySummary;
  overallBudgetLimit: number;
}

export function SummaryCards({ summary, overallBudgetLimit }: SummaryCardsProps) {
  const { state } = useSettings();
  const hideBalances = state.security.hideBalances;
  const animationsEnabled = state.appearance.animationsEnabled;
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const toggleReveal = (id: string) => {
    if (!hideBalances) return;
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const cards = [
    {
      id: 'income',
      label: 'Total Income',
      value: summary.totalIncome,
      isPercent: false,
      caption: 'Gross monthly inflows',
      icon: ArrowDownLeft,
      accentClass: 'text-accent',
    },
    {
      id: 'expenses',
      label: 'Total Expenses',
      value: summary.totalExpenses,
      isPercent: false,
      caption:
        overallBudgetLimit > 0
          ? `${Math.round((summary.totalExpenses / overallBudgetLimit) * 100)}% of monthly cap`
          : 'Monthly outflows',
      icon: ArrowUpRight,
      accentClass: 'text-[var(--text-primary)]',
    },
    {
      id: 'balance',
      label: 'Remaining Balance',
      value: summary.remainingBalance,
      isPercent: false,
      caption: summary.remainingBalance >= 0 ? 'Net liquidity retained' : 'Monthly deficit',
      icon: Wallet,
      accentClass:
        summary.remainingBalance >= 0
          ? 'gold-gradient-text'
          : 'text-[var(--status-danger)]',
    },
    {
      id: 'savings',
      label: 'Savings Rate',
      value: summary.savingsRate,
      isPercent: true,
      caption:
        summary.savingsRate >= 30
          ? 'Strong capital retention'
          : summary.totalIncome === 0
            ? 'Awaiting inflows'
            : 'Moderate retention',
      icon: PiggyBank,
      accentClass: 'text-accent-strong',
    },
  ];

  return (
    <section
      aria-label="Monthly Financial Summary"
      className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-5"
    >
      {cards.map((card, index) => {
        const Icon = card.icon;
        const isMasked = hideBalances && !revealedIds[card.id] && !card.isPercent;
        return (
          <motion.div
            key={card.id}
            initial={animationsEnabled ? { opacity: 0, y: 12 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={
              animationsEnabled
                ? { duration: 0.35, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }
                : { duration: 0 }
            }
            whileHover={animationsEnabled ? { y: -3, transition: { duration: 0.18 } } : undefined}
            onClick={() => toggleReveal(card.id)}
            className={`luxury-glass compact-card rounded-2xl p-4 sm:p-6 transition-colors duration-200 hover:border-[rgba(var(--accent-rgb),0.38)] ${
              hideBalances && !card.isPercent ? 'cursor-pointer' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2 sm:gap-3 mb-3 sm:mb-4">
              <span className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[var(--text-muted)]">
                {card.label}
              </span>
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[rgba(var(--accent-rgb),0.12)] border border-[rgba(var(--accent-rgb),0.24)] flex items-center justify-center shrink-0">
                <Icon size={14} className="text-accent-strong" aria-hidden="true" />
              </span>
            </div>

            <div
              className={`font-serif text-xl sm:text-3xl lg:text-[32px] font-semibold tracking-tight leading-none ${card.accentClass}`}
            >
              {card.isPercent ? (
                <AnimatedNumber value={card.value} formatter={(v) => `${v.toFixed(1)}%`} />
              ) : isMasked ? (
                <Money amount={Math.round(card.value)} />
              ) : (
                <Money amount={Math.round(card.value)} animated />
              )}
            </div>

            <p className="mt-2.5 sm:mt-3 text-[11px] sm:text-xs text-[var(--text-muted)] tabular-nums truncate">
              {isMasked ? 'Tap to reveal' : card.caption}
            </p>
          </motion.div>
        );
      })}
    </section>
  );
}
