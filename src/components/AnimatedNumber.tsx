import { useEffect, useState } from 'react';
import { animate } from 'motion/react';
import { useSettings } from '../context/SettingsContext';

interface AnimatedNumberProps {
  value: number;
  formatter: (val: number) => string;
  className?: string;
}

export function AnimatedNumber({ value, formatter, className = '' }: AnimatedNumberProps) {
  const { state } = useSettings();
  const [displayValue, setDisplayValue] = useState(value);
  const animationsEnabled = state.appearance.animationsEnabled;

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !animationsEnabled) {
      setDisplayValue(value);
      return;
    }

    const controls = animate(displayValue, value, {
      duration: 0.55,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplayValue(latest);
      },
    });

    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, animationsEnabled]);

  return <span className={`tabular-nums ${className}`}>{formatter(displayValue)}</span>;
}
