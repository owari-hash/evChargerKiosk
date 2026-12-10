import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { AssistantWidget } from '@/components/assistant-widget';
import { WalletWatcher } from '@/components/wallet-watcher';
import { SessionWatcher } from '@/components/session-watcher';
import { ToastHost } from '@/components/toast-host';
import { TopUpResultOverlay } from '@/components/wallet/topup-result-overlay';
import { UserScope } from '@/components/user-scope';
import { AnnouncementModal } from '@/components/announcement-modal';
import { TermsAcceptanceModal } from '@/components/terms-acceptance-modal';
import { AnalyticsTracker } from '@/components/analytics-tracker';
import { GoogleAnalytics, GoogleTagManager, GoogleTagManagerNoscript } from '@/components/google-analytics';
import { MetaPixel } from '@/components/meta-pixel';
import { I18nProvider } from '@/components/i18n-provider';
import { getCurrentUser } from '@/lib/driver-api';
import { getLocale } from '@/lib/i18n';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

/** The product name shown in the header and browser tab; the footer/legal pages
 *  use the registered company name from `publicEnv.brandName` instead. */
const PRODUCT_NAME = 'Eplug';

export const metadata: Metadata = {
  metadataBase: new URL('https://eplug.mn'),
  title: {
    default: `${PRODUCT_NAME} — цахилгаан машины цэнэглэх сүлжээ`,
    template: `%s · ${PRODUCT_NAME}`,
  },
  description:
    'Монгол дахь цахилгаан машины хамгийн том цэнэглэх сүлжээ. Ойролцоох цэнэглэх станцуудын байршил, 120kW+ хурдан цэнэглэгчдийн сул байдлыг шууд харж, цэнэглэлтээ хялбар удирдаарай.',
  keywords: [
    'цахилгаан машин цэнэглэгч',
    'EV charger Ulaanbaatar',
    'eplug',
    'цэнэглэх станц',
    'хурдан цэнэглэгч',
    'BYD цэнэглэгч',
    'Tesla цэнэглэгч',
    'Монгол цахилгаан машин',
    'EV charging station Mongolia',
  ],
  alternates: {
    canonical: 'https://eplug.mn',
  },
  icons: {
    icon: [{ url: '/icon.png', type: 'image/png' }],
    apple: [{ url: '/apple-icon.png' }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f8f6' },
    { media: '(prefers-color-scheme: dark)', color: '#060b12' },
  ],
};

/**
 * Applied before paint so a stored theme choice does not flash the wrong palette
 * on first load.
 */
const THEME_BOOTSTRAP = `try{var t=localStorage.getItem('evapp-theme');if(t){document.documentElement.dataset.theme=t}}catch(e){}`;

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const [user, locale] = await Promise.all([getCurrentUser(), getLocale()]);

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
      suppressHydrationWarning
    >
      <head suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
      </head>
      <body className="glass-scope flex min-h-screen flex-col">
        <GoogleTagManagerNoscript />
        <I18nProvider locale={locale}>
          {/* First tab stop: lets keyboard and screen-reader users skip the header. */}
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-brand-contrast focus:shadow-lg"
          >
            {locale === 'en' ? 'Skip to content' : 'Үндсэн агуулга руу шилжих'}
          </a>
          <SiteHeader user={user} />
          <main id="main" tabIndex={-1} className="flex-1 min-w-0 max-w-full outline-none">{children}</main>
          <SiteFooter />
          {/* Everything below that keeps per-driver state is keyed by the user
              id, so signing out or switching drivers starts it afresh. */}
          <UserScope userId={user?.id ?? null} />
          <AssistantWidget key={`assistant-${user?.id ?? 'guest'}`} userId={user?.id ?? null} />
          {user ? (
            <>
              <WalletWatcher key={`wallet-${user.id}`} userId={user.id} />
              <SessionWatcher key={`sessions-${user.id}`} />
            </>
          ) : null}
          <AnnouncementModal key={`news-${user?.id ?? 'guest'}`} userId={user?.id ?? null} />
          {user && !user.termsAccepted ? (
            <TermsAcceptanceModal key={`terms-${user.id}`} user={user} />
          ) : null}
          <AnalyticsTracker />
          <GoogleAnalytics />
          <GoogleTagManager />
          <MetaPixel />
          <ToastHost />
          <TopUpResultOverlay />
        </I18nProvider>
      </body>
    </html>
  );
}
