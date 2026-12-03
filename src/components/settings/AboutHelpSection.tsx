import { useState } from 'react';
import { ChevronDown, Send } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

const FAQS = [
  {
    q: 'Where is my financial data stored?',
    a: 'All transactions, budgets, custom categories, and profile preferences stay exclusively in your browser’s localStorage. Nothing is transmitted to external servers.',
  },
  {
    q: 'How does the custom month start date work?',
    a: 'If your salary or billing cycle begins on the 25th, setting Month Start Date to Day 25 aligns all dashboards, budgets, and insights to run from the 25th of the prior month through the 24th.',
  },
  {
    q: 'What does Budget Rollover do?',
    a: 'When enabled, any unused portion of your overall monthly budget from the previous period is added to the current period’s effective budget guardrail.',
  },
  {
    q: 'How do I transfer my ledger to another device?',
    a: 'Open Data Management and export a JSON Backup file, then import that JSON file on your new device or browser.',
  },
];

export function AboutHelpSection() {
  const { notify } = useSettings();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [topic, setTopic] = useState('Feature Request');
  const [message, setMessage] = useState('');
  const [legalTab, setLegalTab] = useState<'privacy' | 'terms'>('privacy');

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 8) {
      notify('Please share at least a brief note (8+ characters).', 'error');
      return;
    }
    setMessage('');
    notify('Thank you — your feedback has been recorded.');
  };

  return (
    <div className="space-y-6 compact-stack">
      {/* Version Card */}
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
            Application Release
          </p>
          <h3 className="font-serif text-2xl font-semibold text-[var(--text-primary)] mt-1">
            Aurum Private Ledger
          </h3>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Private-banking personal wealth, budgeting, and cashflow intelligence.
          </p>
        </div>
        <span className="font-serif text-lg font-semibold text-accent tabular-nums shrink-0">
          Version 2.0.0
        </span>
      </section>

      {/* FAQ Accordion */}
      <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 space-y-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
            Knowledge Base
          </p>
          <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
            Frequently Asked Questions
          </h3>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {FAQS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={item.q} className="py-3">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  className="w-full py-1.5 flex items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {item.q}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`text-accent-strong shrink-0 transition-transform duration-200 ${
                      expanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {expanded && (
                  <p className="mt-2 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed pr-6">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Feedback & Legal */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 space-y-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
              Concierge Desk
            </p>
            <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
              Send Feedback
            </h3>
          </div>

          <form onSubmit={handleFeedbackSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="feedback-topic"
                className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
              >
                Topic
              </label>
              <select
                id="feedback-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)]"
              >
                <option value="Feature Request">Feature Request</option>
                <option value="Design Polish">Design & Typography</option>
                <option value="Bug Report">Issue Report</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="feedback-message"
                className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2"
              >
                Message
              </label>
              <textarea
                id="feedback-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share a suggestion or request..."
                className="w-full p-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none text-xs text-[var(--text-primary)]"
              />
            </div>

            <button
              type="submit"
              className="min-h-[40px] px-5 rounded-xl gold-gradient-bg text-xs font-semibold inline-flex items-center gap-2 hover:brightness-105"
            >
              <Send size={13} aria-hidden="true" />
              <span>Submit Feedback</span>
            </button>
          </form>
        </section>

        <section className="luxury-glass compact-card rounded-2xl p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-strong">
                Governance
              </p>
              <h3 className="font-serif text-xl font-semibold text-[var(--text-primary)] mt-1">
                Privacy & Terms
              </h3>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)]">
              {(['privacy', 'terms'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setLegalTab(tab)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium capitalize ${
                    legalTab === tab
                      ? 'bg-[rgba(var(--accent-rgb),0.2)] text-accent'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {legalTab === 'privacy' ? (
            <div className="space-y-2.5 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              <p>
                Aurum Private Ledger operates on a strict local-first architecture. Your transactions, account profile, PIN lock, and budget preferences reside solely inside your browser storage.
              </p>
              <p className="text-[var(--text-muted)]">
                Clearing browser site data permanently removes local records unless you maintain an exported JSON backup.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              <p>
                Aurum Private Ledger is provided for personal financial tracking, budgeting, and visual analytics. Projections and savings rates are informational estimates based on your recorded entries.
              </p>
              <p className="text-[var(--text-muted)]">
                Always verify critical tax or accounting figures against official bank statements.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
