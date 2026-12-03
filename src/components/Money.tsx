import { useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { AnimatedNumber } from './AnimatedNumber';

interface MoneyProps {
  amount: number;
  compact?: boolean;
  showSign?: boolean;
  forceNegativeSign?: boolean;
  tapToReveal?: boolean;
  animated?: boolean;
  className?: string;
}

export function Money({
  amount,
  compact = false,
  showSign = false,
  forceNegativeSign = false,
  tapToReveal = false,
  animated = false,
  className = '',
}: MoneyProps) {
  const { settings, formatCurrency } = useSettings();
  const [revealed, setRevealed] = useState(false);

  const isHidden = settings.security.hideBalances && !(tapToReveal && revealed);

  if (isHidden) {
    if (tapToReveal) {
      return (
        <span
          role="button"
          tabIndex={0}
          onClick={(e) => {
            e.stopPropagation();
            setRevealed((prev) => !prev);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              setRevealed((prev) => !prev);
            }
          }}
          title="Tap to reveal amount"
          className={`tabular-nums tracking-widest cursor-pointer ${className}`}
        >
          ••••
        </span>
      );
    }
    return <span className={`tabular-nums tracking-widest ${className}`}>••••</span>;
  }

  const formatSigned = (val: number) => {
    const formatted = formatCurrency(Math.abs(val), { compact });
    if (forceNegativeSign || val < 0) return `-${formatted}`;
    if (showSign && val > 0) return `+${formatted}`;
    return formatted;
  };

  const content = animated ? (
    <AnimatedNumber value={amount} formatter={formatSigned} />
  ) : (
    formatSigned(amount)
  );

  if (tapToReveal && settings.security.hideBalances) {
    return (
      <span
        role="button"
        tabIndex={0}
        onClick={(e) => {
          e.stopPropagation();
          setRevealed(false);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            setRevealed(false);
          }
        }}
        title="Tap to mask amount"
        className={`tabular-nums cursor-pointer ${className}`}
      >
        {content}
      </span>
    );
  }

  return <span className={`tabular-nums ${className}`}>{content}</span>;
}
