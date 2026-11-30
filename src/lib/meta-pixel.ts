'use client';

export interface MetaUserDataInput {
  email?: string;
  phone?: string;
  firstName?: string;
  city?: string;
  region?: string;
  country?: string;
  externalId?: string;
}

export function generateMetaEventId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export function sendCapiEvent(params: {
  eventName: string;
  eventId: string;
  customData?: Record<string, unknown>;
  userData?: MetaUserDataInput;
}): void {
  if (typeof window === 'undefined') return;
  try {
    const body = JSON.stringify({
      eventName: params.eventName,
      eventId: params.eventId,
      eventSourceUrl: window.location.href,
      customData: params.customData,
      userData: params.userData,
    });
    fetch('/api/meta-capi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Ignore network errors so tracking never affects UX
  }
}

/**
 * Fires a Meta Pixel browser event AND a matching Conversions API server event
 * sharing the exact same `eventId` so Meta deduplicates them accurately.
 */
export function trackMetaEvent(
  eventName: string,
  customData?: Record<string, unknown>,
  userData?: MetaUserDataInput,
): void {
  if (typeof window === 'undefined') return;
  const eventId = generateMetaEventId();

  if (typeof window.fbq === 'function') {
    if (customData && Object.keys(customData).length > 0) {
      window.fbq('track', eventName, customData, { eventID: eventId });
    } else {
      window.fbq('track', eventName, {}, { eventID: eventId });
    }
  }

  sendCapiEvent({ eventName, eventId, customData, userData });
}
