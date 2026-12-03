import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORY_COLOR_SWATCHES,
  CATEGORY_ICON_CHOICES,
} from '../../constants/categories';
import { getCurrencyMeta } from '../../constants/currencies';
import { useSettings } from '../../context/SettingsContext';
import { renderIconByKey } from '../CategoryIcon';
import { Money } from '../Money';
import { ToggleSwitch } from '../ToggleSwitch';
import type {
  CategoryDefinition,
  CategoryIconKey,
  Transaction,
} from '../../types/finance';

interface BudgetCategoriesSectionProps {
  transactions: Transaction[];
  onRenameTransactionsCategory?: (from: string, to: string) => void;
}

export function BudgetCategoriesSection({
  transactions,
  onRenameTransactionsCategory,
}: BudgetCategoriesSectionProps) {
  const {
    state,
    setOverallBudget,
    updateBudgetPolicy,
    updateCategories,
    setRecurring,
    notify,
  } = useSettings();

  const {
    categories,
    overallMonthlyLimit,
    categoryLimits,
    warnThreshold,
    alertThreshold,
    rolloverUnused,
  } = state.budget;
  const currencyMeta = getCurrencyMeta(state.preferences.currency);

  const [overallInput, setOverallInput] = useState(String(overallMonthlyLimit));

  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catIcon, setCatIcon] = useState<CategoryIconKey>('sparkles');
  const [catColor, setCatColor] = useState(CATEGORY_COLOR_SWATCHES[0]);
  const [catLimit, setCatLimit] = useState('10000');

  // Reassignment modal/prompt state when deleting a category with transactions
  const [pendingDeleteCat, setPendingDeleteCat] = useState<CategoryDefinition | null>(null);
  const [reassignTarget, setReassignTarget] = useState<string>('');

  useEffect(() => {
    setOverallInput(String(overallMonthlyLimit));
  }, [overallMonthlyLimit]);

  const resetForm = () => {
    setEditingCatId(null);
    setCatName('');
    setCatIcon('sparkles');
    setCatColor(CATEGORY_COLOR_SWATCHES[0]);
    setCatLimit('10000');
  };

  const handleSaveOverall = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(overallInput);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      notify('Enter a valid overall budget greater than zero.', 'error');
      return;
    }
    setOverallBudget(parsed);
  };

  const handleEditStart = (cat: CategoryDefinition) => {
    setEditingCatId(cat.id);
    setCatName(cat.name);
    setCatIcon(cat.icon);
    setCatColor(cat.color);
    setCatLimit(String(categoryLimits[cat.name] ?? 0));
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = catName.trim();
    if (trimmed.length < 2) {
      notify('Category name must be at least 2 characters.', 'error');
      return;
    }

    const duplicate = categories.some(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase() && c.id !== editingCatId
    );
    if (duplicate) {
      notify('A category with that name already exists.', 'error');
      return;
    }

    const parsedLimit = Math.max(0, Number(catLimit) || 0);

    if (editingCatId) {
      const existing = categories.find((c) => c.id === editingCatId);
      const nextCats = categories.map((c) =>
        c.id === editingCatId
          ? { ...c, name: trimmed, icon: catIcon, color: catColor }
          : c
      );
      const nextLimits = { ...categoryLimits };
      if (existing && existing.name !== trimmed) {
        delete nextLimits[existing.name];
      }
      nextLimits[trimmed] = parsedLimit;

      const renamed =
        existing && existing.name !== trimmed
          ? { from: existing.name, to: trimmed }
          : undefined;

      updateCategories(nextCats, { categoryLimits: nextLimits, renamed });
      if (renamed && onRenameTransactionsCategory) {
        onRenameTransactionsCategory(renamed.from, renamed.to);
      }
    } else {
      const newCat: CategoryDefinition = {
        id: `cat-${Date.now()}`,
        name: trimmed,
        icon: catIcon,
        color: catColor,
      };
      updateCategories([...categories, newCat], {
        categoryLimits: {
          ...categoryLimits,
          [trimmed]: parsedLimit,
        },
      });
    }

    resetForm();
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= categories.length) return;
    const copy = [...categories];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    updateCategories(copy);
  };

  const finalizeDeleteCategory = (cat: CategoryDefinition, targetCategory?: string) => {
    if (targetCategory && onRenameTransactionsCategory) {
      onRenameTransactionsCategory(cat.name, targetCategory);
    }
    const nextCats = categories.filter((c) => c.id !== cat.id);
    const nextLimits = { ...categoryLimits };
    delete nextLimits[cat.name];

    if (targetCategory && state.reminders.recurring.some((r) => r.category === cat.name)) {
      setRecurring(
        state.reminders.recurring.map((r) =>
          r.category === cat.name ? { ...r, category: targetCategory } : r
        ),
        'Settings saved'
      );
    }

    updateCategories(nextCats, { categoryLimits: nextLimits });
    if (editingCatId === cat.id) resetForm();
    setPendingDeleteCat(null);
  };

  const handleDeleteCategory = (cat: CategoryDefinition) => {
    if (categories.length <= 1) {
      notify('At least one expense category is required.', 'warning');
      return;
    }

    const linkedTxCount = transactions.filter((tx) => tx.category === cat.name).length;
    if (linkedTxCount > 0) {
      const remaining = categories.filter((c) => c.id !== cat.id);
      const fallback =
        remaining.find((c) => c.name === 'Other')?.name ?? remaining[0]?.name ?? 'Other';
      setReassignTarget(fallback);
      setPendingDeleteCat(cat);
      return;
    }

    finalizeDeleteCategory(cat);
  };

  const pendingAffectedCount = pendingDeleteCat
    ? transactions.filter((tx) => tx.category === pendingDeleteCat.name).length
    : 0;

  return (
    <div className="space-y-6 compact-stack">
      {/* Budget Thresholds & Rollover */}
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 space-y-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
            Guardrails & Alerts
          </p>
          <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
            Budget Policy & Thresholds
          </h3>
        </div>

        <form onSubmit={handleSaveOverall} className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1 max-w-xs">
            <label
              htmlFor="settings-overall-budget"
              className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
            >
              Default Monthly Budget ({currencyMeta.symbol})
            </label>
            <input
              id="settings-overall-budget"
              type="number"
              min="1"
              value={overallInput}
              onChange={(e) => setOverallInput(e.target.value)}
              className="w-full h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)] tabular-nums"
            />
          </div>
          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-xl gold-gradient-bg text-xs font-semibold hover:brightness-105 whitespace-nowrap"
          >
            Save Default Budget
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-[var(--border-subtle)]">
          <div>
            <div className="flex justify-between text-xs mb-2">
              <label htmlFor="warn-threshold" className="font-medium text-[var(--text-primary)]">
                Warning Threshold (Amber)
              </label>
              <span className="text-[var(--status-warning)] font-semibold tabular-nums">
                {warnThreshold}%
              </span>
            </div>
            <input
              id="warn-threshold"
              type="range"
              min={50}
              max={95}
              step={5}
              value={warnThreshold}
              onChange={(e) => {
                const nextWarn = Number(e.target.value);
                updateBudgetPolicy({
                  warnThreshold: nextWarn,
                  alertThreshold: Math.max(nextWarn + 5, alertThreshold),
                });
              }}
              className="w-full accent-[var(--status-warning)] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-2">
              <label htmlFor="alert-threshold" className="font-medium text-[var(--text-primary)]">
                Alert Threshold (Crimson)
              </label>
              <span className="text-[var(--status-danger)] font-semibold tabular-nums">
                {alertThreshold}%
              </span>
            </div>
            <input
              id="alert-threshold"
              type="range"
              min={80}
              max={120}
              step={5}
              value={alertThreshold}
              onChange={(e) => {
                const nextAlert = Number(e.target.value);
                updateBudgetPolicy({
                  alertThreshold: Math.max(warnThreshold + 5, nextAlert),
                });
              }}
              className="w-full accent-[var(--status-danger)] cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-[var(--border-subtle)]">
          <ToggleSwitch
            id="toggle-rollover"
            label="Rollover Unused Budget"
            description="Carry over remaining monthly headroom from the previous cycle into the active month"
            checked={rolloverUnused}
            onChange={(checked) => updateBudgetPolicy({ rolloverUnused: checked })}
          />
        </div>
      </section>

      {/* Custom Category Editor */}
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
              Category Architecture
            </p>
            <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
              {editingCatId ? 'Edit Category' : 'Manage & Reorder Categories'}
            </h3>
          </div>
          {editingCatId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X size={14} />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSaveCategory} className="space-y-4 pb-5 border-b border-[var(--border-subtle)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="cat-name-input"
                className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
              >
                Category Name
              </label>
              <input
                id="cat-name-input"
                type="text"
                placeholder="e.g., Art & Patronage"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="w-full h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="cat-limit-input"
                className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
              >
                Monthly Limit ({currencyMeta.symbol})
              </label>
              <input
                id="cat-limit-input"
                type="number"
                min="0"
                value={catLimit}
                onChange={(e) => setCatLimit(e.target.value)}
                className="w-full h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-sm text-[var(--text-primary)] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2">
                Icon
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORY_ICON_CHOICES.map((choice) => {
                  const selected = catIcon === choice.key;
                  return (
                    <button
                      key={choice.key}
                      type="button"
                      title={choice.label}
                      aria-label={`Select ${choice.label} icon`}
                      onClick={() => setCatIcon(choice.key)}
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-all ${
                        selected
                          ? 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.18)]'
                          : 'border-[var(--border-strong)] bg-[var(--bg-input)] hover:border-[rgba(var(--accent-rgb),0.35)]'
                      }`}
                    >
                      {renderIconByKey(choice.key, 15, '', catColor)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2">
                Color Swatch
              </span>
              <div className="flex flex-wrap gap-2">
                {CATEGORY_COLOR_SWATCHES.map((swatch) => {
                  const selected = catColor === swatch;
                  return (
                    <button
                      key={swatch}
                      type="button"
                      aria-label={`Select color ${swatch}`}
                      onClick={() => setCatColor(swatch)}
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-transform ${
                        selected ? 'border-[var(--text-primary)] scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: swatch }}
                    >
                      {selected && <Check size={13} className="text-[var(--accent-on)]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-[40px] px-5 rounded-xl gold-gradient-bg text-xs font-semibold inline-flex items-center gap-1.5 hover:brightness-105"
            >
              {editingCatId ? <Check size={14} /> : <Plus size={14} />}
              <span>{editingCatId ? 'Update Category' : 'Add Category'}</span>
            </button>
          </div>
        </form>

        {/* Category Deletion Reassignment Prompt */}
        {pendingDeleteCat && (
          <div
            role="alertdialog"
            aria-labelledby="reassign-cat-title"
            className="rounded-2xl border border-[rgba(var(--accent-rgb),0.45)] bg-[var(--accent-soft)] p-4 sm:p-5 space-y-4"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle size={18} className="text-[var(--status-warning)] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <h4
                  id="reassign-cat-title"
                  className="text-sm font-semibold text-[var(--text-primary)]"
                >
                  Reassign {pendingAffectedCount}{' '}
                  {pendingAffectedCount === 1 ? 'transaction' : 'transactions'} from “
                  {pendingDeleteCat.name}”
                </h4>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Choose a category to inherit existing entries before deleting “
                  {pendingDeleteCat.name}”.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <label htmlFor="reassign-target-select" className="sr-only">
                Target category for reassignment
              </label>
              <select
                id="reassign-target-select"
                value={reassignTarget}
                onChange={(e) => setReassignTarget(e.target.value)}
                className="flex-1 h-10 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)]"
              >
                {categories
                  .filter((c) => c.id !== pendingDeleteCat.id)
                  .map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
              </select>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPendingDeleteCat(null)}
                  className="min-h-[40px] px-4 rounded-xl border border-[var(--border-strong)] text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => finalizeDeleteCategory(pendingDeleteCat, reassignTarget)}
                  className="min-h-[40px] px-4 rounded-xl bg-[var(--status-danger)] text-[var(--accent-on)] text-xs font-semibold hover:brightness-110"
                >
                  Reassign & Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Category Reorder & List */}
        <ul className="divide-y divide-[var(--border-subtle)]">
          {categories.map((cat, idx) => (
            <li
              key={cat.id}
              className="compact-row py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[rgba(var(--accent-rgb),0.1)] border border-[rgba(var(--accent-rgb),0.22)] flex items-center justify-center shrink-0">
                  {renderIconByKey(cat.icon, 16, '', cat.color)}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                    {cat.name}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] tabular-nums">
                    Limit <Money amount={categoryLimits[cat.name] ?? 0} />
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  aria-label={`Move ${cat.name} up`}
                  className="min-h-[34px] min-w-[34px] rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-30 flex items-center justify-center"
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  disabled={idx === categories.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  aria-label={`Move ${cat.name} down`}
                  className="min-h-[34px] min-w-[34px] rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-30 flex items-center justify-center"
                >
                  <ArrowDown size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleEditStart(cat)}
                  aria-label={`Edit ${cat.name}`}
                  className="min-h-[34px] min-w-[34px] rounded-lg text-[var(--text-muted)] hover:text-accent hover:bg-[rgba(var(--accent-rgb),0.12)] flex items-center justify-center"
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat)}
                  aria-label={`Delete ${cat.name}`}
                  className="min-h-[34px] min-w-[34px] rounded-lg text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[rgba(220,38,38,0.14)] flex items-center justify-center"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
