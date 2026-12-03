import { useEffect, useRef, useState } from 'react';
import { Award, Camera, Pencil, Trash2 } from 'lucide-react';
import { getCurrencyMeta } from '../../constants/currencies';
import { useSettings } from '../../context/SettingsContext';
import { validateProfileInput } from '../../utils/finance';
import { AvatarBadge } from '../AvatarBadge';
import { Money } from '../Money';
import type { UserProfile } from '../../types/finance';

interface ProfileSectionProps {
  currentMonthSavings: number;
}

export function ProfileSection({ currentMonthSavings }: ProfileSectionProps) {
  const { state, formatDate, updateProfile, notify } = useSettings();
  const profile = state.profile;
  const currencyMeta = getCurrencyMeta(state.preferences.currency);

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [errors, setErrors] = useState<Partial<Record<keyof UserProfile, string>>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const activeProfile = isEditing ? draft : profile;
  const goalTarget = Math.max(0, activeProfile.savingsGoalAmount);
  const retained = Math.max(0, currentMonthSavings);
  const goalPct = goalTarget > 0 ? Math.min(100, Math.round((retained / goalTarget) * 100)) : 0;

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (goalPct / 100) * circumference;

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Please select a valid image file.', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      notify('Image must be smaller than 2 MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const nextUrl = reader.result;
        setDraft((prev) => ({ ...prev, avatarDataUrl: nextUrl }));
        if (!isEditing) {
          updateProfile({ avatarDataUrl: nextUrl });
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setDraft((prev) => ({ ...prev, avatarDataUrl: '' }));
    if (!isEditing) {
      updateProfile({ avatarDataUrl: '' });
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateProfileInput(draft);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    updateProfile({
      ...draft,
      fullName: draft.fullName.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      occupation: draft.occupation.trim(),
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-6 compact-stack">
      {/* Header Identity & Savings Goal Ring */}
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative">
              <AvatarBadge
                fullName={activeProfile.fullName}
                avatarDataUrl={activeProfile.avatarDataUrl}
                size="lg"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="sr-only"
                aria-label="Upload profile avatar"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Change profile photo"
                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full gold-gradient-bg flex items-center justify-center shadow-lg hover:brightness-105 transition-all"
              >
                <Camera size={14} />
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-accent-strong font-medium">
                <Award size={14} aria-hidden="true" />
                <span>{activeProfile.membershipTier}</span>
                <span aria-hidden="true" className="text-[var(--text-muted)]">
                  ·
                </span>
                <span className="text-[var(--text-muted)]">
                  Member since {formatDate(activeProfile.memberSince)}
                </span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
                {activeProfile.fullName}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                {activeProfile.occupation || 'Private Wealth Client'}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Upload Photo
                </button>
                {activeProfile.avatarDataUrl && (
                  <>
                    <span aria-hidden="true" className="text-[var(--text-muted)]">
                      ·
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="inline-flex items-center gap-1 text-xs text-[var(--status-danger)] hover:underline"
                    >
                      <Trash2 size={12} aria-hidden="true" />
                      <span>Use Initials</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Savings Goal Progress Ring */}
          <div className="flex items-center gap-5 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)] lg:pl-7">
            <div className="relative w-24 h-24 shrink-0">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="var(--bg-track)"
                  strokeWidth="7"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-serif text-lg font-semibold text-[var(--text-primary)] tabular-nums">
                  {goalPct}%
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent-strong">
                Savings Goal
              </p>
              <p className="font-serif text-xl font-semibold text-[var(--text-primary)] tabular-nums">
                <Money amount={retained} />
              </p>
              <p className="text-xs text-[var(--text-muted)] tabular-nums">
                Target <Money amount={goalTarget} /> · By{' '}
                {formatDate(activeProfile.savingsGoalDate)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Personal & Financial Details Form */}
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
              Client Dossier
            </p>
            <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
              Personal & Financial Profile
            </h3>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="min-h-[40px] px-4 rounded-xl border border-[rgba(var(--accent-rgb),0.35)] bg-[rgba(var(--accent-rgb),0.1)] hover:bg-[rgba(var(--accent-rgb),0.18)] text-xs font-semibold text-accent inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Pencil size={14} aria-hidden="true" />
              <span>Edit Profile</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSave} noValidate className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="profile-fullname"
                className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
              >
                Full Name
              </label>
              <input
                id="profile-fullname"
                type="text"
                disabled={!isEditing}
                value={draft.fullName}
                onChange={(e) => {
                  setDraft((p) => ({ ...p, fullName: e.target.value }));
                  if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                }}
                className="w-full h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)] disabled:opacity-75"
              />
              {errors.fullName && (
                <p role="alert" className="mt-1 text-xs text-[var(--status-danger)]">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
              >
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                disabled={!isEditing}
                value={draft.email}
                onChange={(e) => {
                  setDraft((p) => ({ ...p, email: e.target.value }));
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                className="w-full h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)] disabled:opacity-75"
              />
              {errors.email && (
                <p role="alert" className="mt-1 text-xs text-[var(--status-danger)]">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-phone"
                className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
              >
                Phone Number
              </label>
              <input
                id="profile-phone"
                type="tel"
                disabled={!isEditing}
                value={draft.phone}
                onChange={(e) => setDraft((p) => ({ ...p, phone: e.target.value }))}
                className="w-full h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)] disabled:opacity-75 tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="profile-dob"
                className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
              >
                Date of Birth
              </label>
              <input
                id="profile-dob"
                type="date"
                disabled={!isEditing}
                value={draft.dateOfBirth}
                onChange={(e) => setDraft((p) => ({ ...p, dateOfBirth: e.target.value }))}
                className="w-full h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)] disabled:opacity-75 tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="profile-occupation"
                className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
              >
                Occupation
              </label>
              <input
                id="profile-occupation"
                type="text"
                disabled={!isEditing}
                value={draft.occupation}
                onChange={(e) => setDraft((p) => ({ ...p, occupation: e.target.value }))}
                className="w-full h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)] disabled:opacity-75"
              />
            </div>

            <div>
              <label
                htmlFor="profile-tier"
                className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
              >
                Membership Tier
              </label>
              <select
                id="profile-tier"
                disabled={!isEditing}
                value={draft.membershipTier}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    membershipTier: e.target.value as UserProfile['membershipTier'],
                  }))
                }
                className="w-full h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)] disabled:opacity-75"
              >
                <option value="Gold Member">Gold Member</option>
                <option value="Platinum Member">Platinum Member</option>
                <option value="Private Client">Private Client</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-income"
                className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
              >
                Target Monthly Income ({currencyMeta.symbol})
              </label>
              <input
                id="profile-income"
                type="number"
                min="0"
                disabled={!isEditing}
                value={draft.monthlyIncomeTarget}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    monthlyIncomeTarget: Number(e.target.value) || 0,
                  }))
                }
                className="w-full h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)] disabled:opacity-75 tabular-nums"
              />
              {errors.monthlyIncomeTarget && (
                <p role="alert" className="mt-1 text-xs text-[var(--status-danger)]">
                  {errors.monthlyIncomeTarget}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-goal-amount"
                className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
              >
                Monthly Savings Goal ({currencyMeta.symbol})
              </label>
              <input
                id="profile-goal-amount"
                type="number"
                min="0"
                disabled={!isEditing}
                value={draft.savingsGoalAmount}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    savingsGoalAmount: Number(e.target.value) || 0,
                  }))
                }
                className="w-full h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)] disabled:opacity-75 tabular-nums"
              />
              {errors.savingsGoalAmount && (
                <p role="alert" className="mt-1 text-xs text-[var(--status-danger)]">
                  {errors.savingsGoalAmount}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-goal-date"
                className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
              >
                Savings Target Date
              </label>
              <input
                id="profile-goal-date"
                type="date"
                disabled={!isEditing}
                value={draft.savingsGoalDate}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, savingsGoalDate: e.target.value }))
                }
                className="w-full h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)] disabled:opacity-75 tabular-nums"
              />
            </div>
          </div>

          {isEditing && (
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDraft(profile);
                  setErrors({});
                  setIsEditing(false);
                }}
                className="min-h-[42px] px-5 rounded-xl border border-[var(--border-strong)] text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-6 rounded-xl gold-gradient-bg text-sm font-semibold hover:brightness-105 transition-all"
              >
                Save Profile
              </button>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
