'use client';

import { useEffect, useState } from 'react';
import type { TariffZone } from '@/lib/types';
import type { Locale } from '@/lib/i18n/config';
import {
  cn,
  formatClockMinute,
  formatMoney,
  formatTariff,
  intlLocale,
  mnMinuteNow,
  resolveTariffNow,
} from '@/lib/utils';

interface TariffStationLike {
  tariffPerKwh?: number;
  defaultTariffPerKwh?: number;
  currentTariffZoneName?: string;
  tariffZones?: TariffZone[];
}

/**
 * Tracks the current Mongolia time (UTC+8) on the client so the displayed
 * station price and active time-of-day zone update automatically as the clock
 * crosses zone boundaries, without causing SSR hydration mismatches.
 */
export function useDynamicTariff(station: TariffStationLike) {
  const [nowMinute, setNowMinute] = useState<number | null>(null);
  const hasZones = Boolean(station.tariffZones?.length);

  useEffect(() => {
    if (!hasZones) return;
    const sync = () => setNowMinute(mnMinuteNow());
    sync();
    const timer = setInterval(sync, 30_000);
    return () => clearInterval(timer);
  }, [hasZones]);

  return {
    ...resolveTariffNow(station, nowMinute),
    isResolved: nowMinute !== null,
  };
}

/**
 * Displays every time-of-day tariff zone for a station, highlighting whichever
 * zone is in effect right now.
 */
export function TariffSchedule({
  station,
  locale,
  compact = false,
  className,
}: {
  station: TariffStationLike;
  locale?: Locale;
  compact?: boolean;
  className?: string;
}) {
  const intl = intlLocale(locale);
  const isEn = locale === 'en';
  const { activeZone, zones, defaultRate, coversFullDay, isResolved } = useDynamicTariff(station);

  if (zones.length === 0) return null;

  const nowLabel = isEn ? 'Now' : 'Одоо';
  const otherHoursLabel = isEn ? 'Other hours' : 'Бусад цаг';

  return (
    <ul className={cn('space-y-1', className)}>
      {zones.map((z) => {
        const isCurrent =
          isResolved &&
          activeZone !== null &&
          z.startMinute === activeZone.startMinute &&
          z.endMinute === activeZone.endMinute;
        return (
          <li
            key={`${z.startMinute}-${z.endMinute}`}
            className={cn(
              'flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-[11px] transition-colors',
              isCurrent
                ? 'bg-brand/12 font-semibold text-foreground ring-1 ring-brand/30'
                : 'text-muted',
            )}
          >
            <span className="flex min-w-0 items-center gap-1.5 truncate">
              <span
                aria-hidden
                className={cn(
                  'size-1.5 shrink-0 rounded-full',
                  isCurrent ? 'bg-brand animate-pulse' : 'bg-border',
                )}
              />
              <span className="tabular-nums">
                {formatClockMinute(z.startMinute)}–{formatClockMinute(z.endMinute)}
              </span>
              {z.name && <span className="truncate opacity-85">· {z.name}</span>}
              {isCurrent && (
                <span className="shrink-0 rounded bg-brand/15 px-1 py-0.2 text-[10px] font-bold text-brand">
                  {nowLabel}
                </span>
              )}
            </span>
            <span
              className={cn(
                'shrink-0 tabular-nums font-semibold',
                isCurrent ? 'text-brand' : 'text-foreground/85',
              )}
            >
              {compact ? formatMoney(z.tariffPerKwh, intl) : formatTariff(z.tariffPerKwh, intl)}
            </span>
          </li>
        );
      })}
      {defaultRate != null && !coversFullDay && (
        <li
          className={cn(
            'flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-[11px] transition-colors',
            isResolved && activeZone === null
              ? 'bg-brand/12 font-semibold text-foreground ring-1 ring-brand/30'
              : 'text-muted',
          )}
        >
          <span className="flex min-w-0 items-center gap-1.5 truncate">
            <span
              aria-hidden
              className={cn(
                'size-1.5 shrink-0 rounded-full',
                isResolved && activeZone === null ? 'bg-brand animate-pulse' : 'bg-border',
              )}
            />
            <span className="truncate">{otherHoursLabel}</span>
            {isResolved && activeZone === null && (
              <span className="shrink-0 rounded bg-brand/15 px-1 py-0.2 text-[10px] font-bold text-brand">
                {nowLabel}
              </span>
            )}
          </span>
          <span
            className={cn(
              'shrink-0 tabular-nums font-semibold',
              isResolved && activeZone === null ? 'text-brand' : 'text-foreground/85',
            )}
          >
            {compact ? formatMoney(defaultRate, intl) : formatTariff(defaultRate, intl)}
          </span>
        </li>
      )}
    </ul>
  );
}
