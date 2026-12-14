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

        <Card className="mt-8">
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
