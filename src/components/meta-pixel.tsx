'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { publicEnv } from '@/lib/env';
import { trackMetaEvent } from '@/lib/meta-pixel';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

function isContentPage(pathname: string | null): boolean {
  if (!pathname) return false;
  return (
    pathname.startsWith('/stations/') ||
    pathname === '/pricing' ||
    pathname === '/partners'
  );
}

function fireRouteEvents(pathname: string | null) {
  trackMetaEvent('PageView');
  if (isContentPage(pathname)) {
    trackMetaEvent('ViewContent', {
      content_name: pathname,
      content_type: pathname?.startsWith('/stations/') ? 'station' : 'page',
    });
  }
}

export function MetaPixel({ pixelId }: { pixelId?: string }) {
  const id = pixelId || publicEnv.metaPixelId;
  const pathname = usePathname();
  const scriptReadyRef = useRef(false);

  useEffect(() => {
    if (!id || !scriptReadyRef.current) return;
    fireRouteEvents(pathname);
  }, [pathname, id]);

  // Global listener for tel: and mailto: contact clicks across /contact, /help, /partners, footer
  useEffect(() => {
    if (!id) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const anchor = target?.closest?.('a[href^="tel:"], a[href^="mailto:"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') ?? '';
      trackMetaEvent('Contact', {
        contact_method: href.startsWith('tel:') ? 'phone' : 'email',
      });
    };
    document.addEventListener('click', onClick, { passive: true });
    return () => document.removeEventListener('click', onClick);
  }, [id]);

  if (!id) return null;

  return (
    <>
      <Script
        id="meta-pixel"
        strategy="afterInteractive"
        onReady={() => {
          if (!scriptReadyRef.current) {
            scriptReadyRef.current = true;
            fireRouteEvents(pathname);
          }
        }}
        dangerouslySetInnerHTML={{
          __html: `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${id}');
          `,
        }}
      />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: 'none' }}
          src={`https://www.facebook.com/tr?id=${id}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
    </>
  );
}
