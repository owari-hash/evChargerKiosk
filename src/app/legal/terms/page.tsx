import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardBody } from '@/components/ui';
import { getTranslations } from '@/lib/i18n';
import { TERMS_OF_SERVICE } from '@/lib/terms-content';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: TERMS_OF_SERVICE.title,
    description: TERMS_OF_SERVICE.intro[0],
  };
}

export default async function TermsPage() {
  const { d } = await getTranslations();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <div className="max-w-3xl">
        <header>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">
            {TERMS_OF_SERVICE.organization}
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {TERMS_OF_SERVICE.title}
          </h1>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
            {TERMS_OF_SERVICE.intro.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </header>

        {TERMS_OF_SERVICE.summaryRows.length > 0 ? (
          <Card className="mt-8">
            <CardBody className="py-5">
              <h2 className="text-base font-semibold text-foreground">
                {TERMS_OF_SERVICE.shortTitle}
              </h2>
              <div className="mt-3 overflow-hidden rounded-xl border border-border">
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
                <p className="mt-3 text-xs text-muted">{TERMS_OF_SERVICE.summaryNote}</p>
              ) : null}
              {(() => {
                const refundTable = TERMS_OF_SERVICE.sections.find((s) => s.table)?.table;
                if (!refundTable) return null;
                return (
                  <div className="mt-4 space-y-2 rounded-xl border border-brand/30 bg-brand/5 p-3.5 sm:p-4">
                    <p className="text-xs font-semibold text-brand">{refundTable.caption}</p>
                    <div className="overflow-x-auto rounded-xl border border-border bg-surface">
                      <table className="w-full text-xs sm:text-sm">
                        <thead className="bg-surface-muted/60 text-left text-foreground">
                          <tr>
                            {refundTable.headers.map((header) => (
                              <th key={header} className="px-3 py-2 font-semibold">
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border text-muted">
                          {refundTable.rows.map((row) => (
                            <tr key={row[0]}>
                              <td className="px-3 py-2 font-medium text-foreground">{row[0]}</td>
                              <td className="px-3 py-2">{row[1]}</td>
                              <td className="px-3 py-2">{row[2]}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}
            </CardBody>
          </Card>
        ) : null}

        <Card className="mt-6">
          <CardBody className="space-y-8 py-6">
            {TERMS_OF_SERVICE.sections.map((section, index) => (
              <section key={section.heading} className="space-y-3">
                <h2 className="text-base font-semibold text-foreground sm:text-lg">
                  {index + 1}. {section.heading}
                </h2>
                <div className="space-y-3 text-sm leading-relaxed text-muted">
                  {section.paragraphs.map((paragraph, pIndex) => (
                    <p key={pIndex}>{paragraph}</p>
                  ))}
                </div>
                {section.table ? (
                  <div className="mt-4 space-y-2 rounded-xl border border-brand/30 bg-brand/5 p-3.5 sm:p-4">
                    <p className="text-xs font-semibold text-brand">{section.table.caption}</p>
                    <div className="overflow-x-auto rounded-xl border border-border bg-surface">
                      <table className="w-full text-xs sm:text-sm">
                        <thead className="bg-surface-muted/60 text-left text-foreground">
                          <tr>
                            {section.table.headers.map((header) => (
                              <th key={header} className="px-3 py-2 font-semibold">
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border text-muted">
                          {section.table.rows.map((row) => (
                            <tr key={row[0]}>
                              <td className="px-3 py-2 font-medium text-foreground">{row[0]}</td>
                              <td className="px-3 py-2">{row[1]}</td>
                              <td className="px-3 py-2">{row[2]}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : null}
              </section>
            ))}
          </CardBody>
        </Card>

        <p className="mt-6 text-sm text-muted">
          {d.terms.seeAlsoPrefix}{' '}
          <Link href="/legal/privacy" className="font-medium text-brand hover:underline">
            {d.terms.privacyLink}
          </Link>
          {d.terms.seeAlsoSuffix}
        </p>
      </div>
    </div>
  );
}
