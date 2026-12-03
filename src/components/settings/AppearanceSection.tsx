import { Check } from 'lucide-react';
import { ACCENT_OPTIONS, THEME_OPTIONS } from '../../constants/categories';
import { useSettings } from '../../context/SettingsContext';
import { ToggleSwitch } from '../ToggleSwitch';

export function AppearanceSection() {
  const { state, updateAppearance } = useSettings();
  const { appearance } = state;

  return (
    <div className="space-y-6 compact-stack">
      {/* Theme Selection */}
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 space-y-5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
            Surface Atmosphere
          </p>
          <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
            Visual Theme
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {THEME_OPTIONS.map((theme) => {
            const active = appearance.theme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                aria-pressed={active}
                onClick={() => updateAppearance({ theme: theme.id })}
                className={`rounded-2xl p-4 text-left border transition-all ${
                  active
                    ? 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.09)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-input)] hover:border-[rgba(var(--accent-rgb),0.4)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div
                    className="w-10 h-10 rounded-xl border border-[var(--border-strong)] flex items-center justify-center font-serif font-bold text-sm"
                    style={{ backgroundColor: theme.swatchBg, color: theme.swatchFg }}
                  >
                    Aa
                  </div>
                  {active && (
                    <span className="w-6 h-6 rounded-full gold-gradient-bg flex items-center justify-center">
                      <Check size={13} />
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{theme.label}</p>
                <p className="text-xs text-[var(--text-muted)] mt-1">{theme.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Accent Color & Typography */}
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 space-y-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
            Metal & Typography
          </p>
          <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
            Accent Finish & Font Pairing
          </h3>
        </div>

        <div>
          <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-3">
            Accent Color
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {ACCENT_OPTIONS.map((acc) => {
              const active = appearance.accent === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateAppearance({ accent: acc.id })}
                  className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border flex items-center gap-3 text-left transition-all ${
                    active
                      ? 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.12)]'
                      : 'border-[var(--border-strong)] bg-[var(--bg-input)] hover:border-[rgba(var(--accent-rgb),0.35)]'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-full shrink-0 border border-[var(--border-strong)]"
                    style={{
                      background: `linear-gradient(135deg, ${acc.primary}, ${acc.secondary})`,
                    }}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                    {acc.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-3">
            Display & Numeral Font Style
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
            <button
              type="button"
              aria-pressed={appearance.fontStyle === 'serif'}
              onClick={() => updateAppearance({ fontStyle: 'serif' })}
              className={`min-h-[54px] px-4 py-3 rounded-xl border text-left transition-all ${
                appearance.fontStyle === 'serif'
                  ? 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.12)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-input)]'
              }`}
            >
              <span
                className="block text-base font-semibold text-[var(--text-primary)]"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                Serif Editorial (Playfair)
              </span>
              <span className="text-xs text-[var(--text-muted)]">
                Classic private-banking numerals
              </span>
            </button>
            <button
              type="button"
              aria-pressed={appearance.fontStyle === 'sans'}
              onClick={() => updateAppearance({ fontStyle: 'sans' })}
              className={`min-h-[54px] px-4 py-3 rounded-xl border text-left transition-all ${
                appearance.fontStyle === 'sans'
                  ? 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.12)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-input)]'
              }`}
            >
              <span className="block font-sans text-base font-semibold text-[var(--text-primary)]">
                Modern Sans
              </span>
              <span className="text-xs text-[var(--text-muted)]">
                Geometric minimalist clarity
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Motion, Density & Glass Blur */}
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 space-y-5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
            Refinement Controls
          </p>
          <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
            Motion, Density & Glassmorphism
          </h3>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          <ToggleSwitch
            id="toggle-animations"
            label="Micro-Animations & Transitions"
            description="Smooth count-ups, month glides, and hover elevation"
            checked={appearance.animationsEnabled}
            onChange={(checked) => updateAppearance({ animationsEnabled: checked })}
          />
          <ToggleSwitch
            id="toggle-compact"
            label="Compact Mode"
            description="Tighter card padding and denser transaction rows"
            checked={appearance.compactMode}
            onChange={(checked) => updateAppearance({ compactMode: checked })}
          />
        </div>

        <div className="pt-2">
          <div className="flex items-center justify-between gap-4 mb-2">
            <label
              htmlFor="glass-blur-slider"
              className="text-sm font-medium text-[var(--text-primary)]"
            >
              Glass Blur Intensity
            </label>
            <span className="text-xs font-medium text-accent tabular-nums">
              {appearance.glassBlur}px
            </span>
          </div>
          <input
            id="glass-blur-slider"
            type="range"
            min={0}
            max={32}
            step={2}
            value={appearance.glassBlur}
            onChange={(e) => updateAppearance({ glassBlur: Number(e.target.value) })}
            className="w-full accent-[var(--accent)] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-[var(--text-muted)] mt-1">
            <span>Crisp Flat (0px)</span>
            <span>Balanced (20px)</span>
            <span>Deep Frosted (32px)</span>
          </div>
        </div>
      </section>
    </div>
  );
}
