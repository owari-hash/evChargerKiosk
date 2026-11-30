import { createHash } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { publicEnv, serverEnv } from '@/lib/env';
import { getCurrentUser } from '@/lib/driver-api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const GRAPH_API_VERSION = 'v21.0';

function sha256(value: string): string {
  return createHash('sha256').update(value.trim().toLowerCase()).digest('hex');
}

function normalizePhone(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (!digits) return '';
  // Default country code 976 (Mongolia) for 8-digit local numbers
  return digits.length === 8 ? `976${digits}` : digits;
}

interface CapiPayload {
  eventName?: string;
  eventId?: string;
  eventSourceUrl?: string;
  customData?: Record<string, unknown>;
  userData?: {
    email?: string;
    phone?: string;
    firstName?: string;
    city?: string;
    region?: string;
    country?: string;
    externalId?: string;
  };
}

export async function POST(req: NextRequest) {
  const accessToken = serverEnv.metaCapiAccessToken();
  const pixelId = publicEnv.metaPixelId;

  if (!accessToken || !pixelId) {
    return NextResponse.json({ ok: false, skipped: 'missing_config' }, { status: 200 });
  }

  let body: CapiPayload;
  try {
    body = (await req.json()) as CapiPayload;
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 });
  }

  const eventName = typeof body.eventName === 'string' ? body.eventName.trim() : '';
  const eventId = typeof body.eventId === 'string' ? body.eventId.trim() : '';
  if (!eventName || !eventId) {
    return NextResponse.json({ ok: false, error: 'missing_event_fields' }, { status: 400 });
  }

  const forwarded = req.headers.get('x-forwarded-for');
  const clientIp = forwarded?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || undefined;
  const userAgent = req.headers.get('user-agent') || undefined;
  const fbp = req.cookies.get('_fbp')?.value;
  const fbc = req.cookies.get('_fbc')?.value;

  // Enrich with signed-in driver info (hashed with SHA-256) for higher Event Match Quality
  const sessionUser = await getCurrentUser().catch(() => null);
  const email = body.userData?.email || sessionUser?.email;
  const phone = body.userData?.phone || sessionUser?.phone;
  const firstName =
    body.userData?.firstName || (sessionUser?.name ? sessionUser.name.trim().split(/\s+/)[0] : undefined);
  const city = body.userData?.city || 'ulaanbaatar';
  const region = body.userData?.region || 'ulaanbaatar';
  const country = body.userData?.country || 'mn';
  const externalId = body.userData?.externalId || sessionUser?.id;

  const normalizedPhone = phone ? normalizePhone(phone) : '';

  const userData: Record<string, unknown> = {
    ...(clientIp ? { client_ip_address: clientIp } : {}),
    ...(userAgent ? { client_user_agent: userAgent } : {}),
    ...(fbp ? { fbp } : {}),
    ...(fbc ? { fbc } : {}),
    ...(email ? { em: [sha256(email)] } : {}),
    ...(normalizedPhone ? { ph: [sha256(normalizedPhone)] } : {}),
    ...(firstName ? { fn: [sha256(firstName)] } : {}),
    ...(city ? { ct: [sha256(city)] } : {}),
    ...(region ? { st: [sha256(region)] } : {}),
    ...(country ? { country: [sha256(country)] } : {}),
    ...(externalId ? { external_id: [sha256(externalId)] } : {}),
  };

  const event: Record<string, unknown> = {
    event_name: eventName,
    event_time: Math.floor(Date.now() / 1000),
    event_id: eventId,
    action_source: 'website',
    ...(body.eventSourceUrl ? { event_source_url: body.eventSourceUrl } : {}),
    user_data: userData,
    ...(body.customData && Object.keys(body.customData).length > 0
      ? { custom_data: body.customData }
      : {}),
  };

  const testEventCode = serverEnv.metaCapiTestEventCode();
  const payload = {
    data: [event],
    ...(testEventCode ? { test_event_code: testEventCode } : {}),
  };

  try {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_API_VERSION}/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
    );

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.warn('[meta-capi] Graph API error:', res.status, errText.slice(0, 300));
      return NextResponse.json({ ok: false, status: res.status }, { status: 200 });
    }

    const result = await res.json().catch(() => ({}));
    return NextResponse.json({ ok: true, result });
  } catch (err) {
    console.warn('[meta-capi] request failed:', err instanceof Error ? err.message : err);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
