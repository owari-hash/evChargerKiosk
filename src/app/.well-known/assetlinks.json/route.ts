import { NextResponse } from 'next/server';

/**
 * Android App Links: lets the Eplug app open `https://eplug.mn/c/…` — a
 * connector's QR sticker scanned with the phone camera — instead of the
 * browser. Without the app installed the link opens this site as before.
 *
 * Android only trusts the app if one of these SHA-256 fingerprints matches the
 * certificate the installed APK is signed with. For a Play Store build that
 * is the *app signing key* (Play Console → Setup → App signing), not the
 * upload key. Set ANDROID_APP_SHA256_FINGERPRINTS to a comma-separated list,
 * e.g. "AB:CD:…,12:34:…" (add the debug key too to test local builds).
 */
export const dynamic = 'force-dynamic';

const PACKAGE_NAME = process.env.ANDROID_APP_PACKAGE ?? 'mn.zevcharger.app';

export function GET() {
  const fingerprints = (process.env.ANDROID_APP_SHA256_FINGERPRINTS ?? '')
    .split(',')
    .map((f) => f.trim().toUpperCase())
    .filter(Boolean);

  const body = fingerprints.length
    ? [
        {
          relation: ['delegate_permission/common.handle_all_urls'],
          target: {
            namespace: 'android_app',
            package_name: PACKAGE_NAME,
            sha256_cert_fingerprints: fingerprints,
          },
        },
      ]
    : [];

  return NextResponse.json(body, {
    headers: { 'Cache-Control': 'public, max-age=3600' },
  });
}
