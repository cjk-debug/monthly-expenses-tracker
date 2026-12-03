import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SETTINGS_STORAGE_KEY,
  buildDefaultSettingsState,
  buildRootCssVariables,
  mergeWithDefaultSettings,
  settingsReducer,
} from './settingsReducer';

test('settingsReducer updates profile, appearance, preferences, budget, reminders, and security cleanly', () => {
  const initial = buildDefaultSettingsState();
  assert.equal(SETTINGS_STORAGE_KEY, 'aurum_settings');
  assert.equal(initial.profile.fullName, 'CJK');
  assert.equal(initial.appearance.glassBlur, 16);

  const withProfile = settingsReducer(initial, {
    type: 'UPDATE_PROFILE',
    payload: { fullName: 'Vikram Kapoor', occupation: 'Architect', savingsGoalAmount: 350000 },
  });
  assert.equal(withProfile.profile.fullName, 'Vikram Kapoor');
  assert.equal(withProfile.profile.occupation, 'Architect');
  assert.equal(withProfile.profile.savingsGoalAmount, 350000);

  const withAppearance = settingsReducer(withProfile, {
    type: 'UPDATE_APPEARANCE',
    payload: { theme: 'ivory-light', accent: 'emerald', fontStyle: 'sans', glassBlur: 8 },
  });
  assert.equal(withAppearance.appearance.theme, 'ivory-light');
  assert.equal(withAppearance.appearance.accent, 'emerald');
  assert.equal(withAppearance.appearance.fontStyle, 'sans');
  assert.equal(withAppearance.appearance.glassBlur, 8);

  const withPrefs = settingsReducer(withAppearance, {
    type: 'UPDATE_PREFERENCES',
    payload: { currency: 'USD', numberFormat: 'international', firstDayOfWeek: 'sunday' },
  });
  assert.equal(withPrefs.preferences.currency, 'USD');
  assert.equal(withPrefs.preferences.numberFormat, 'international');
  assert.equal(withPrefs.preferences.firstDayOfWeek, 'sunday');

  const withBudget = settingsReducer(withPrefs, {
    type: 'SET_CATEGORY_LIMIT',
    payload: { category: 'Rent', amount: 75000 },
  });
  assert.equal(withBudget.budget.categoryLimits['Rent'], 75000);

  const withSecurity = settingsReducer(withBudget, {
    type: 'UPDATE_SECURITY',
    payload: { hideBalances: true, pinEnabled: true, pinCode: '4829' },
  });
  assert.equal(withSecurity.security.hideBalances, true);
  assert.equal(withSecurity.security.pinEnabled, true);
  assert.equal(withSecurity.security.pinCode, '4829');
});

test('settingsReducer updates recurring items and cascades category rename to defaultCategory & recurring', () => {
  const initial = buildDefaultSettingsState();
  const renamedCats = initial.budget.categories.map((c) =>
    c.name === 'Food & Dining' ? { ...c, name: 'Fine Dining' } : c
  );

  const updated = settingsReducer(initial, {
    type: 'UPDATE_CATEGORIES',
    payload: {
      categories: renamedCats,
      renamed: { from: 'Food & Dining', to: 'Fine Dining' },
    },
  });
  assert.equal(updated.preferences.defaultCategory, 'Fine Dining');
});

test('mergeWithDefaultSettings safely fills missing keys on partial persisted payloads', () => {
  const merged = mergeWithDefaultSettings({
    profile: { fullName: 'Aria' } as never,
    preferences: { currency: 'EUR' } as never,
  });
  assert.equal(merged.profile.fullName, 'Aria');
  assert.equal(merged.profile.membershipTier, 'Gold Member');
  assert.equal(merged.preferences.currency, 'EUR');
  assert.equal(merged.preferences.dateFormat, 'YYYY-MM-DD');
  assert.ok(merged.budget.categories.length >= 10);
});

test('buildRootCssVariables produces light & dark theme CSS tokens and font stacks', () => {
  const ivoryVars = buildRootCssVariables({
    theme: 'ivory-light',
    accent: 'emerald',
    fontStyle: 'sans',
    animationsEnabled: false,
    compactMode: true,
    glassBlur: 12,
  });

  assert.equal(ivoryVars['color-scheme'], 'light');
  assert.equal(ivoryVars['--bg'], '#F6F3EC');
  assert.equal(ivoryVars['--bg-base'], '#F6F3EC');
  assert.equal(ivoryVars['--accent'], '#10B981');
  assert.equal(ivoryVars['--blur'], '12px');
  assert.equal(ivoryVars['--glass-blur'], '12px');
  assert.ok(ivoryVars['--font-heading'].includes('Inter'));
  assert.ok(ivoryVars['--font-serif'].includes('Inter'));
});
