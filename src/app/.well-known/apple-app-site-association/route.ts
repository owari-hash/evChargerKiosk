import { NextResponse } from 'next/server';

/**
 * iOS Universal Links: lets the Eplug app open `https://eplug.mn/c/…` — a
 * connector's QR sticker scanned with the camera — instead of Safari. Without
 * the app the link opens this site as before. Apple fetches this file through
 * its CDN when the app is installed, so a change can take a day to reach
 * phones. Served as JSON with no redirect, as Apple requires.
 */
export const dynamic = 'force-static';

const APP_ID = `${process.env.IOS_TEAM_ID ?? 'UAU5V428C5'}.${process.env.IOS_BUNDLE_ID ?? 'mn.zevcharger.app'}`;

export function GET() {
  return NextResponse.json(
    {
      applinks: {
        details: [
          {
            appIDs: [APP_ID],
            components: [{ '/': '/c/*', comment: 'Connector QR stickers' }],
          },
        ],
      },
    },
    { headers: { 'Cache-Control': 'public, max-age=3600' } },
  );
}
