import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Delete, Lock } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { AvatarBadge } from './AvatarBadge';

interface PinLockScreenProps {
  onUnlock: () => void;
}

export function PinLockScreen({ onUnlock }: PinLockScreenProps) {
  const { state } = useSettings();
  const expectedPin = state.security.pinCode;
  const { fullName, avatarDataUrl } = state.profile;
  const animationsEnabled = state.appearance.animationsEnabled;

  const [entered, setEntered] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) {
        appendDigit(e.key);
      } else if (e.key === 'Backspace') {
        setEntered((prev) => prev.slice(0, -1));
        setError('');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered, expectedPin]);

  const appendDigit = (digit: string) => {
    if (entered.length >= 4) return;
    const next = entered + digit;
    setEntered(next);
    setError('');

    if (next.length === 4) {
      if (next === expectedPin) {
        onUnlock();
      } else {
        setError('Incorrect PIN. Please try again.');
        window.setTimeout(() => {
          setEntered('');
        }, 380);
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Application Locked"
      className="fixed inset-0 z-[100] bg-[var(--bg-base)]/95 backdrop-blur-2xl flex items-center justify-center p-4"
    >
      <motion.div
        initial={animationsEnabled ? { opacity: 0, scale: 0.96 } : false}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: animationsEnabled ? 0.2 : 0 }}
        className="w-full max-w-sm luxury-glass rounded-3xl p-8 text-center space-y-6"
      >
        <div className="flex flex-col items-center gap-3">
          <AvatarBadge fullName={fullName} avatarDataUrl={avatarDataUrl} size="lg" />
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-accent-strong">
            <Lock size={12} aria-hidden="true" />
            <span>Private Vault Locked</span>
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
            {fullName}
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            Enter your 4-digit security PIN to access Aurum
          </p>
        </div>

        {/* PIN dots */}
        <div className="flex items-center justify-center gap-4 py-2" aria-hidden="true">
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < entered.length;
            return (
              <span
                key={idx}
                className={`w-3.5 h-3.5 rounded-full border transition-all duration-150 ${
                  filled
                    ? 'gold-gradient-bg border-transparent scale-110'
                    : 'border-[var(--border-strong)] bg-transparent'
                }`}
              />
            );
          })}
        </div>

        {error && (
          <p role="alert" className="text-xs text-[var(--status-danger)] min-h-[16px]">
            {error}
          </p>
        )}

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-3 max-w-[240px] mx-auto">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => appendDigit(digit)}
              className="h-14 rounded-2xl luxury-glass-subtle hover:bg-[var(--bg-hover)] font-serif text-xl font-semibold text-[var(--text-primary)] transition-transform active:scale-95"
            >
              {digit}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => appendDigit('0')}
            className="h-14 rounded-2xl luxury-glass-subtle hover:bg-[var(--bg-hover)] font-serif text-xl font-semibold text-[var(--text-primary)] transition-transform active:scale-95"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => {
              setEntered((prev) => prev.slice(0, -1));
              setError('');
            }}
            aria-label="Backspace PIN digit"
            className="h-14 rounded-2xl luxury-glass-subtle hover:bg-[var(--bg-hover)] flex items-center justify-center text-[var(--text-secondary)] transition-transform active:scale-95"
          >
            <Delete size={18} />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
