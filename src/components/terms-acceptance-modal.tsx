'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui';
import { registerModal } from '@/lib/overlay-lock';
import { TERMS_OF_SERVICE } from '@/lib/terms-content';
import { showToast } from '@/lib/toast-store';
import type { PublicUser } from '@/lib/types';

/**
 * Non-dismissible Terms of Service acceptance modal shown to any signed-in
 * driver (new or existing) who has not yet accepted the current version.
 */
export function TermsAcceptanceModal({ user }: { user: PublicUser }) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [showFullTerms, setShowFullTerms] = useState(false);
  const [checked, setChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [dismissedAfterAccept, setDismissedAfterAccept] = useState(false);

  useEffect(() => registerModal(), []);

  useEffect(() => {
    setMounted(true);
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, []);

  if (!mounted || dismissedAfterAccept || user.termsAccepted) {
    return null;
  }

  async function handleAccept() {
    if (!checked || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch('/app-api/account/terms/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accepted: true }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showToast({
          kind: 'error',
          title: 'Алдаа',
          body: body.error ?? 'Зөвшөөрөл бүртгэхэд алдаа гарлаа',
        });
        return;
      }
      setDismissedAfterAccept(true);
      showToast({
        kind: 'info',
        title: 'Үйлчилгээний нөхцөл',
        body: 'Үйлчилгээний нөхцөлийг амжилттай зөвшөөрлөө',
      });
      router.refresh();
    } catch {
      showToast({
        kind: 'error',
        title: 'Сүлжээний алдаа',
        body: 'Дахин оролдоно уу.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch('/app-api/auth/logout', { method: 'POST' });
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return createPortal(
    <div className="modal-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-2.5 sm:p-4 backdrop-blur-md">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="terms-modal-title"
        className="modal-pop flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-surface shadow-2xl ring-1 ring-border sm:rounded-3xl"
      >
        {/* Header */}
        <div className="border-b border-border px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-brand">{TERMS_OF_SERVICE.organization}</p>
              <h2 id="terms-modal-title" className="mt-0.5 text-lg font-bold text-foreground">
                {TERMS_OF_SERVICE.shortTitle}
              </h2>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6">
          {TERMS_OF_SERVICE.summaryRows.length > 0 ? (
            <>
              <div className="overflow-hidden rounded-xl border border-border">
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-border">
                    {TERMS_OF_SERVICE.summaryRows.map(([label, value]) => (
                      <tr key={label}>
                        <td className="bg-surface-muted/40 px-4 py-2.5 text-muted">{label}</td>
                        <td className="px-4 py-2.5 text-right font-semibold text-foreground">{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {TERMS_OF_SERVICE.summaryNote ? (
                <p className="text-xs text-muted">{TERMS_OF_SERVICE.summaryNote}</p>
              ) : null}

              {(() => {
                const refundTable = TERMS_OF_SERVICE.sections.find((s) => s.table)?.table;
                if (!refundTable) return null;
                return (
                  <div className="space-y-1.5 rounded-xl border border-brand/30 bg-brand/5 p-3">
                    <p className="text-xs font-semibold text-brand">{refundTable.caption}</p>
                    <div className="overflow-x-auto rounded-lg border border-border bg-surface">
                      <table className="w-full text-xs">
                        <thead className="bg-surface-muted/60 text-left text-foreground">
                          <tr>
                            {refundTable.headers.map((header) => (
                              <th key={header} className="px-2.5 py-1.5 font-semibold">
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border text-muted">
                          {refundTable.rows.map((row) => (
                            <tr key={row[0]}>
                              <td className="px-2.5 py-1.5 font-medium text-foreground">{row[0]}</td>
                              <td className="px-2.5 py-1.5">{row[1]}</td>
                              <td className="px-2.5 py-1.5">{row[2]}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}
            </>
          ) : null}

          <button
            type="button"
            onClick={() => setShowFullTerms((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
          >
            <span>{TERMS_OF_SERVICE.readFullLabel}</span>
            <svg className={`h-4 w-4 transition-transform ${showFullTerms ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {showFullTerms ? (
            <div className="space-y-5 rounded-xl border border-border bg-surface-muted/20 p-4 text-xs leading-relaxed text-muted sm:p-5 sm:text-sm">
              <h3 className="text-sm font-bold text-foreground sm:text-base">
                {TERMS_OF_SERVICE.title}
              </h3>
              {TERMS_OF_SERVICE.intro.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
              {TERMS_OF_SERVICE.sections.map((section, index) => (
                <section key={section.heading} className="space-y-2">
                  <h4 className="font-semibold text-foreground">
                    {index + 1}. {section.heading}
                  </h4>
                  {section.paragraphs.map((paragraph, pIndex) => (
                    <p key={pIndex}>{paragraph}</p>
                  ))}
                  {section.table ? (
                    <div className="mt-2 space-y-1.5 rounded-xl border border-brand/30 bg-brand/5 p-3">
                      <p className="text-xs font-semibold text-brand">{section.table.caption}</p>
                      <div className="overflow-x-auto rounded-lg border border-border bg-surface">
                        <table className="w-full text-xs">
                          <thead className="bg-surface-muted/60 text-left text-foreground">
                            <tr>
                              {section.table.headers.map((header) => (
                                <th key={header} className="px-2.5 py-1.5 font-semibold">
                                  {header}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border text-muted">
                            {section.table.rows.map((row) => (
                              <tr key={row[0]}>
                                <td className="px-2.5 py-1.5 font-medium text-foreground">{row[0]}</td>
                                <td className="px-2.5 py-1.5">{row[1]}</td>
                                <td className="px-2.5 py-1.5">{row[2]}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : null}
                </section>
              ))}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="border-t border-border bg-surface-muted/20 px-5 py-4 sm:px-6">
          <label className="flex cursor-pointer items-start gap-3 text-sm text-foreground">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-border accent-brand"
            />
            <span className="leading-snug">{TERMS_OF_SERVICE.checkboxLabel}</span>
          </label>

          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut || submitting}
              className="text-xs font-medium text-muted hover:text-foreground disabled:opacity-50"
            >
              {loggingOut ? 'Гарч байна...' : 'Бүртгэлээс гарах'}
            </button>
            <Button
              type="button"
              onClick={handleAccept}
              disabled={!checked || submitting}
              className="w-full sm:w-auto"
            >
              {submitting ? 'Бүртгэж байна...' : TERMS_OF_SERVICE.acceptButtonLabel}
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
