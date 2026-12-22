'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { format, useI18n } from '@/components/i18n-provider';
import { CONNECTOR_TYPES, type ConnectorType, type Station } from '@/lib/types';
import {
  availabilityLabel,
  availabilityTone,
  cn,
  formatDistance,
  formatMoney,
  formatPowerKw,
  formatTariff,
  haversineKm,
  intlLocale,
} from '@/lib/utils';
import type { HeroMapApi, ViewBounds } from './hero-map';
import { TariffSchedule, useDynamicTariff } from './tariff-schedule';
import { trackMetaEvent } from '@/lib/meta-pixel';
import { fetchDrivingRoute, trafficDelayMinutes, type DrivingRoute } from '@/lib/route';

/**
 * Starts a route to a station on our own map. Provided by HeroMapSection so
 * the «Чиглэл» buttons deep in the sheet can reach it without prop drilling.
 */
const RouteContext = createContext<(station: MapStation) => void>(() => {});
import { toMapStations, type MapStation, type StationFreshness } from './map-station';

/**
 * Leaflet touches `window` while it is being imported, so the map is only ever
 * pulled into the client bundle — and only once the hero is on screen.
 */
const LazyHeroMap = dynamic(() => import('./hero-map').then((m) => m.HeroMap), {
  ssr: false,
  loading: () => <div className="ev-map-skeleton h-full w-full" aria-hidden />,
});

/** How often the network is re-polled while the hero is visible. */
const REFRESH_MS = 60_000;

/**
 * The sheet list is a shortcut, not the finder. Rendering every match on a large
 * network costs a row of DOM each and blocks the main thread for long enough to
 * be felt on a phone, so it stops here and points at /stations for the rest.
 */
const LIST_LIMIT = 50;

/** Ratings the network actually advertises, coarsest first on the button. */
const POWER_STEPS = [380, 240, 120, 60, 22];

/** Tariff ceilings, in ₮ per kWh. */
const PRICE_STEPS = [1000, 700, 500];

const STATUS_STEPS = ['available', 'busy', 'offline'] as const;

/** Browser storage: favourites and the driver's car ports survive a reload. */
const FAVORITES_KEY = 'eplug.favorites.v1';
const CAR_PORTS_KEY = 'eplug.car-ports.v1';
const STORAGE_EVENT = 'eplug:storage';

/** How long a short confirmation stays on screen. */
const NOTICE_MS = 3500;

const GEO_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 10_000,
  maximumAge: 5 * 60_000,
};

type GeoErrorKey = 'geoDenied' | 'geoTimeout' | 'geoFailed' | 'geoUnsupported';

function geolocationMessage(error: GeolocationPositionError): GeoErrorKey {
  if (error.code === error.PERMISSION_DENIED) return 'geoDenied';
  if (error.code === error.TIMEOUT) return 'geoTimeout';
  return 'geoFailed';
}

function subscribeToStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

/**
 * A list of strings kept in localStorage. Read through an external store, so the
 * server render and hydration agree (both see an empty list) and another tab's
 * change shows up here too. A browser that refuses storage simply forgets.
 */
function useStoredList(key: string): [string[], (next: string[]) => void] {
  const raw = useSyncExternalStore(
    subscribeToStorage,
    () => {
      try {
        return localStorage.getItem(key) ?? '';
      } catch {
        return '';
      }
    },
    () => '',
  );

  const list = useMemo(() => {
    try {
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
    } catch {
      return [];
    }
  }, [raw]);

  const save = useCallback(
    (next: string[]) => {
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage is blocked; the change lasts until the page is left.
      }
      window.dispatchEvent(new Event(STORAGE_EVENT));
    },
    [key],
  );

  return [list, save];
}

type GroupKey = 'car' | 'power' | 'current' | 'connector' | 'status' | 'price';

interface Filters {
  /** 0 means any rating. */
  minPowerKw: number;
  currentType: 'any' | 'dc' | 'ac';
  /** Empty means any plug type. */
  connector: ConnectorType | '';
  status: 'any' | (typeof STATUS_STEPS)[number];
  /** 0 means any tariff. */
  maxTariff: number;
}

const NO_FILTERS: Filters = {
  minPowerKw: 0,
  currentType: 'any',
  connector: '',
  status: 'any',
  maxTariff: 0,
};

/** Everything that decides whether a station is on the map. */
interface Criteria {
  filters: Filters;
  query: string;
  carPorts: ConnectorType[];
  favoritesOnly: boolean;
  favorites: ReadonlySet<string>;
}

function matches(station: MapStation, criteria: Criteria): boolean {
  const { filters } = criteria;
  if (filters.minPowerKw > 0 && (station.maxPowerKw ?? 0) < filters.minPowerKw) return false;
  if (filters.currentType !== 'any' && station.speed !== filters.currentType) return false;
  if (filters.connector && !station.connectorTypes.includes(filters.connector)) return false;
  if (filters.status !== 'any' && station.availability !== filters.status) return false;
  // A station with no published tariff cannot be shown to be under a ceiling.
  if (filters.maxTariff > 0 && (station.tariffPerKwh ?? Infinity) > filters.maxTariff) {
    return false;
  }

  const needle = criteria.query.trim().toLowerCase();
  if (
    needle &&
    !station.name.toLowerCase().includes(needle) &&
    !(station.address ?? '').toLowerCase().includes(needle)
  ) {
    return false;
  }

  // A station that publishes no plug types stays, marked unverified: missing
  // data is not the same as an incompatible charger.
  if (
    criteria.carPorts.length > 0 &&
    station.connectorTypes.length > 0 &&
    !station.connectorTypes.some((type) => criteria.carPorts.includes(type))
  ) {
    return false;
  }

  if (criteria.favoritesOnly && !criteria.favorites.has(station.id)) return false;
  return true;
}

/** One option inside a filter's drop-down. */
interface FilterOption {
  id: string;
  label: string;
  selected: boolean;
  apply: () => void;
}

interface FilterGroup {
  key: GroupKey;
  label: string;
  /** The current selection; the chip shows this in place of the name once set. */
  value: string;
  active: boolean;
  /** Returns this one filter to "any", leaving the others alone. */
  clear: () => void;
  options: FilterOption[];
}

/** Matches the flyout's `w-64`, so its offset can be clamped before it paints. */
const FLYOUT_WIDTH = 256;

/** The filters always on show; the rest open from the "Filters" chip. */
const PRIMARY_FILTERS: ReadonlySet<string> = new Set(['connector', 'status']);

const CHIP_SHADOW = 'shadow-[0_10px_34px_-14px_rgb(2_6_23/0.55)]';

export interface HeroMapSectionProps {
  stations: MapStation[];
  className?: string;
  /** From `?station=` — a station card's location pin opens the map on it. */
  initialSelectedId?: string | null;
}

export function HeroMapSection({
  stations: initialStations,
  className,
  initialSelectedId = null,
}: HeroMapSectionProps) {
  const { d, locale } = useI18n();
  const intl = intlLocale(locale);
  const t = d.home.map;

  const [stations, setStations] = useState(initialStations);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    const t = setTimeout(() => {
      trackMetaEvent('Search', { search_string: trimmed });
    }, 800);
    return () => clearTimeout(t);
  }, [query]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [openGroup, setOpenGroup] = useState<GroupKey | null>(null);
  const [flyoutLeft, setFlyoutLeft] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId);
  const [listOpen, setListOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  // The phone's sheet starts collapsed because it is a summary bar over the
  // map; the column has the room to start open, so it is its own state rather
  // than a shared one the breakpoint would have to reinterpret.
  const [columnOpen, setColumnOpen] = useState(true);
  const [origin, setOrigin] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<GeoErrorKey | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [fitNonce, setFitNonce] = useState(0);
  const [view, setView] = useState<ViewBounds | null>(null);

  // Directions on our own map, with traffic when the backend has Google.
  const [route, setRoute] = useState<DrivingRoute | null>(null);
  const [routeTo, setRouteTo] = useState<MapStation | null>(null);
  /** Epoch ms the driver would arrive, fixed when the route came back. */
  const [arrivesAt, setArrivesAt] = useState<number | null>(null);
  const [routeState, setRouteState] = useState<'idle' | 'loading' | 'failed'>('idle');
  const routeAbort = useRef<AbortController | null>(null);

  const endRoute = useCallback(() => {
    routeAbort.current?.abort();
    setRoute(null);
    setRouteTo(null);
    setRouteState('idle');
  }, []);

  const startRoute = useCallback(
    (station: MapStation) => {
      routeAbort.current?.abort();
      const abort = new AbortController();
      routeAbort.current = abort;
      setRouteTo(station);
      setRoute(null);
      setRouteState('loading');
      // The sheet would cover the line; the trip card names the station.
      setSelectedId(null);

      const go = (from: { lat: number; lng: number }) => {
        fetchDrivingRoute(from, { lat: station.lat, lng: station.lng }, abort.signal).then(
          (r) => {
            if (abort.signal.aborted) return;
            setRoute(r);
            setArrivesAt(Date.now() + r.durationSeconds * 1000);
            setRouteState('idle');
          },
          () => {
            if (!abort.signal.aborted) setRouteState('failed');
          },
        );
      };

      if (origin) {
        go(origin);
        return;
      }
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        setRouteState('failed');
        setGeoError('geoUnsupported');
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const here = { lat: position.coords.latitude, lng: position.coords.longitude };
          setOrigin(here);
          go(here);
        },
        (err) => {
          setRouteState('failed');
          setGeoError(geolocationMessage(err));
        },
        GEO_OPTIONS,
      );
    },
    [origin],
  );

  useEffect(() => () => routeAbort.current?.abort(), []);

  // A location hint is read once; it shouldn't sit on the map for good.
  useEffect(() => {
    if (!geoError) return;
    const timer = setTimeout(() => setGeoError(null), 10_000);
    return () => clearTimeout(timer);
  }, [geoError]);

  const [favoriteIds, saveFavorites] = useStoredList(FAVORITES_KEY);
  const [storedPorts, saveCarPorts] = useStoredList(CAR_PORTS_KEY);
  const favorites = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const carPorts = useMemo(
    () =>
      storedPorts.filter((port): port is ConnectorType =>
        (CONNECTOR_TYPES as readonly string[]).includes(port),
      ),
    [storedPorts],
  );

  const controlsRef = useRef<HTMLDivElement>(null);
  const chipRowRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);

  // The mobile results launcher is fixed/portalled, so it would otherwise
  // keep floating over whatever comes after this section once the driver
  // scrolls past the map — hide it once the map itself is off-screen.
  const [mapInView, setMapInView] = useState(true);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setMapInView(entry.isIntersecting), {
      threshold: 0,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The zoom buttons sit in this page's own control rail rather than in
  // the map library's, so the map hands its controls over once it has mounted.
  const mapApi = useRef<HeroMapApi | null>(null);
  const [tilt, setTilt] = useState<'3d' | '2d'>('3d');
  const handleMapReady = useCallback((api: HeroMapApi) => {
    mapApi.current = api;
  }, []);

  const handleViewChange = useCallback((next: ViewBounds) => setView(next), []);

  // A station added in the admin console shows up here without a page reload.
  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      if (document.visibilityState !== 'visible') return;
      try {
        const res = await fetch('/app-api/stations', { cache: 'no-store' });
        if (!res.ok) return;
        const payload = (await res.json()) as { stations?: Station[] };
        if (cancelled || !payload.stations) return;
        setStations(toMapStations(payload.stations));
      } catch {
        // A failed poll simply leaves the last good snapshot on the map.
      }
    }

    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  // A confirmation clears itself.
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  // An open drop-down closes on Escape or on a click anywhere else — including
  // on the map, which would otherwise be steered from behind the panel — and on
  // a scroll of the chip row, which would leave it pointing at the wrong chip.
  useEffect(() => {
    if (!openGroup) return;

    const close = () => setOpenGroup(null);
    const onPointerDown = (event: PointerEvent) => {
      if (!controlsRef.current?.contains(event.target as Node)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };

    const row = chipRowRef.current;
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    row?.addEventListener('scroll', close);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      row?.removeEventListener('scroll', close);
    };
  }, [openGroup]);

  const criteria = useMemo<Criteria>(
    () => ({ filters, query, carPorts, favoritesOnly, favorites }),
    [filters, query, carPorts, favoritesOnly, favorites],
  );

  const located = useMemo(() => {
    if (!origin) return stations;
    return stations.map((station) => ({
      ...station,
      distanceKm: haversineKm(origin, { lat: station.lat, lng: station.lng }),
    }));
  }, [stations, origin]);

  const visible = useMemo(() => {
    const matched = located.filter((station) => matches(station, criteria));

    return matched.sort((a, b) => {
      if (origin) return (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity);
      const rank = { available: 0, busy: 1, unknown: 2, offline: 3 } as const;
      if (rank[a.availability] !== rank[b.availability]) {
        return rank[a.availability] - rank[b.availability];
      }
      return a.name.localeCompare(b.name);
    });
  }, [located, criteria, origin]);

  // The panel lists what is on screen, so panning the map narrows the list.
  const inView = useMemo(() => {
    if (!view) return visible;
    return visible.filter(
      (station) =>
        station.lat >= view.south &&
        station.lat <= view.north &&
        station.lng >= view.west &&
        station.lng <= view.east,
    );
  }, [visible, view]);

  const set = useCallback(<K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setOpenGroup(null);
  }, []);

  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const groups = useMemo<FilterGroup[]>(() => {
    const anyOption = (isSelected: boolean, apply: () => void): FilterOption => ({
      id: 'any',
      label: t.optionAny,
      selected: isSelected,
      apply,
    });

    return [
      {
        key: 'power',
        label: t.groupPower,
        value:
          filters.minPowerKw > 0
            ? format(t.powerAtLeast, { power: formatPowerKw(filters.minPowerKw, intl) })
            : t.optionAny,
        active: filters.minPowerKw > 0,
        clear: () => set('minPowerKw', 0),
        options: [
          anyOption(filters.minPowerKw === 0, () => set('minPowerKw', 0)),
          ...POWER_STEPS.map((kw) => ({
            id: String(kw),
            label: format(t.powerAtLeast, { power: formatPowerKw(kw, intl) }),
            selected: filters.minPowerKw === kw,
            apply: () => set('minPowerKw', kw),
          })),
        ],
      },
      {
        key: 'current',
        label: t.groupCurrent,
        value:
          filters.currentType === 'dc'
            ? t.currentDc
            : filters.currentType === 'ac'
              ? t.currentAc
              : t.optionAny,
        active: filters.currentType !== 'any',
        clear: () => set('currentType', 'any'),
        options: [
          anyOption(filters.currentType === 'any', () => set('currentType', 'any')),
          {
            id: 'dc',
            label: t.currentDc,
            selected: filters.currentType === 'dc',
            apply: () => set('currentType', 'dc'),
          },
          {
            id: 'ac',
            label: t.currentAc,
            selected: filters.currentType === 'ac',
            apply: () => set('currentType', 'ac'),
          },
        ],
      },
      {
        key: 'connector',
        label: t.groupConnector,
        value: filters.connector || t.optionAny,
        active: filters.connector !== '',
        clear: () => set('connector', ''),
        options: [
          anyOption(filters.connector === '', () => set('connector', '')),
          ...CONNECTOR_TYPES.map((type) => ({
            id: type,
            label: type,
            selected: filters.connector === type,
            apply: () => set('connector', type),
          })),
        ],
      },
      {
        key: 'status',
        label: t.groupStatus,
        value:
          filters.status === 'any' ? t.optionAny : availabilityLabel(filters.status, locale),
        active: filters.status !== 'any',
        clear: () => set('status', 'any'),
        options: [
          anyOption(filters.status === 'any', () => set('status', 'any')),
          ...STATUS_STEPS.map((status) => ({
            id: status,
            label: availabilityLabel(status, locale),
            selected: filters.status === status,
            apply: () => set('status', status),
          })),
        ],
      },
      {
        key: 'price',
        label: t.groupPrice,
        value:
          filters.maxTariff > 0
            ? format(t.priceUpTo, { price: formatMoney(filters.maxTariff, intl) })
            : t.optionAny,
        active: filters.maxTariff > 0,
        clear: () => set('maxTariff', 0),
        options: [
          anyOption(filters.maxTariff === 0, () => set('maxTariff', 0)),
          ...PRICE_STEPS.map((price) => ({
            id: String(price),
            label: format(t.priceUpTo, { price: formatMoney(price, intl) }),
            selected: filters.maxTariff === price,
            apply: () => set('maxTariff', price),
          })),
        ],
      },
    ];
  }, [filters, t, intl, locale, set]);

  /** Filters set behind the "Filters" chip; while any is on, they stay shown. */
  const hiddenActive =
    groups.filter((group) => !PRIMARY_FILTERS.has(group.key) && group.active).length +
    (favoritesOnly ? 1 : 0);
  const moreFiltersShown = showMoreFilters || hiddenActive > 0;

  const activeCount =
    groups.filter((group) => group.active).length + (query ? 1 : 0) + (favoritesOnly ? 1 : 0);
  const filterCount =
    groups.filter((group) => group.active).length + (favoritesOnly ? 1 : 0);
  const open = groups.find((group) => group.key === openGroup) ?? null;

  // A station filtered out from under the selection stops counting as selected.
  // Deriving that here rather than clearing the state from an effect avoids a
  // cascading render, and brings the detail back if the filter is widened again.
  const selected = visible.find((station) => station.id === selectedId) ?? null;
  const activeId = selected?.id ?? null;

  const select = useCallback((id: string | null) => setSelectedId(id), []);

  const toggleFavorite = useCallback(
    (id: string) => {
      const saved = favorites.has(id);
      saveFavorites(saved ? favoriteIds.filter((favorite) => favorite !== id) : [...favoriteIds, id]);
      setNotice(saved ? t.favoriteRemoved : t.favoriteSaved);
    },
    [favorites, favoriteIds, saveFavorites, t],
  );

  function clearAll() {
    setFilters(NO_FILTERS);
    saveCarPorts([]);
    setQuery('');
    setFavoritesOnly(false);
    setOpenGroup(null);
  }

  // The flyout is a sibling of the chip row rather than a child, because a
  // sideways-scrolling row clips anything hanging out of it. So its offset is
  // read off the chip once, on open, and clamped to keep the panel on screen.
  const toggleFilter = useCallback(
    (key: GroupKey) => {
      if (openGroup === key) {
        setOpenGroup(null);
        return;
      }
      const row = chipRowRef.current;
      const chip = row?.querySelector<HTMLElement>(`[data-group="${key}"]`);
      if (row && chip) {
        const limit = Math.max(0, row.clientWidth - FLYOUT_WIDTH);
        setFlyoutLeft(Math.min(Math.max(0, chip.offsetLeft - row.scrollLeft), limit));
      }
      setOpenGroup(key);
    },
    [openGroup],
  );

  function locate() {
    setGeoError(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoError('geoUnsupported');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        const here = { lat: position.coords.latitude, lng: position.coords.longitude };
        setOrigin(here);

        // Knowing where the driver is, open the nearest station they could use.
        let nearest: MapStation | null = null;
        let best = Infinity;
        for (const station of stations) {
          if (!matches(station, criteria)) continue;
          const km = haversineKm(here, { lat: station.lat, lng: station.lng });
          if (km < best) {
            best = km;
            nearest = station;
          }
        }
        if (nearest) setSelectedId(nearest.id);
        setNotice(nearest ? t.nearestSelected : t.distanceUpdated);
      },
      (err) => {
        setLocating(false);
        setGeoError(geolocationMessage(err));
      },
      GEO_OPTIONS,
    );
  }

  function resetView() {
    setSelectedId(null);
    setFitNonce((n) => n + 1);
  }

  return (
    <RouteContext.Provider value={startRoute}>
    <div ref={sectionRef} className={cn('relative isolate w-full', className)}>
      <LazyHeroMap
        route={route}
        stations={visible}
        selectedId={activeId}
        onSelect={select}
        onViewChange={handleViewChange}
        origin={origin}
        fitNonce={fitNonce}
        onReady={handleMapReady}
        className="ev-map absolute inset-0 h-full w-full"
      />

      {/* One column holds everything that floats over the map: the filter chips
          across the top, then the results and the map rail sharing the space
          underneath. Keeping them in a single flow means the panel never has to
          guess how tall the chip row ended up. */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col gap-2 p-3 pb-7 sm:gap-3 sm:p-4 sm:pb-7 lg:p-6 lg:pb-8">
        {/* Filters read as labelled chips rather than bare icons: the name — and
            the chosen value once there is one — stays on screen, so nothing
            depends on a hover tooltip that a touchscreen never shows. The row
            scrolls sideways when it outgrows a narrow phone. */}
        <div ref={controlsRef} className="relative z-10 w-full shrink-0">
          {/* Mobile Search + Filter Trigger Row */}
          <div className="pointer-events-auto flex items-center gap-2 sm:hidden">
            <label
              className={cn(
                'flex h-11 flex-1 min-w-0 items-center gap-2 rounded-full bg-surface pl-3 pr-1.5 ring-1 ring-border transition focus-within:ring-2 focus-within:ring-brand',
                CHIP_SHADOW,
              )}
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="size-[18px] shrink-0 text-muted"
              >
                <circle cx="11" cy="11" r="6.5" />
                <path strokeLinecap="round" d="m20 20-4.2-4.2" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="auth-plain-input min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted/80 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.clearSearch}
                  className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition hover:bg-surface-muted hover:text-foreground"
                >
                  <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4">
                    <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
              )}
            </label>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              aria-expanded={mobileFiltersOpen}
              aria-label={t.filterLabel}
              className={cn(
                'inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-3 text-sm font-semibold ring-1 transition',
                CHIP_SHADOW,
                mobileFiltersOpen || filterCount > 0
                  ? 'bg-brand text-brand-contrast ring-brand'
                  : 'bg-surface text-foreground ring-border hover:bg-surface-muted',
              )}
            >
              <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              {filterCount > 0 && (
                <span
                  className={cn(
                    'grid size-5 place-items-center rounded-full text-xs font-bold tabular-nums',
                    mobileFiltersOpen || filterCount > 0
                      ? 'bg-brand-contrast/20 text-brand-contrast'
                      : 'bg-surface-muted text-muted',
                  )}
                >
                  {filterCount}
                </span>
              )}
            </button>
          </div>

          {/* Mobile Active Filter Badges */}
          {filterCount > 0 && !mobileFiltersOpen && (
            <div className="pointer-events-auto mt-2 flex flex-wrap items-center gap-1.5 sm:hidden">
              {favoritesOnly && (
                <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-foreground shadow-sm ring-1 ring-border">
                  <StarIcon filled className="size-3 text-amber-400" />
                  <span>{t.favorites}</span>
                  <button
                    type="button"
                    onClick={() => setFavoritesOnly(false)}
                    aria-label={t.clearFilter ? format(t.clearFilter, { name: t.favorites }) : t.clearAll}
                    className="ml-0.5 text-muted hover:text-foreground"
                  >
                    ×
                  </button>
                </span>
              )}
              {groups
                .filter((g) => g.active)
                .map((group) => (
                  <span
                    key={group.key}
                    className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-foreground shadow-sm ring-1 ring-border"
                  >
                    <span>{group.value}</span>
                    <button
                      type="button"
                      onClick={group.clear}
                      aria-label={t.clearFilter ? format(t.clearFilter, { name: group.label }) : t.clearAll}
                      className="ml-0.5 text-muted hover:text-foreground"
                    >
                      ×
                    </button>
                  </span>
                ))}
              <button
                type="button"
                onClick={clearAll}
                className="px-1 text-xs font-medium text-brand hover:underline"
              >
                {t.clearAll}
              </button>
            </div>
          )}

          {/* Mobile Filter List Panel */}
          {mobileFiltersOpen && (
            <>
              <div
                className="fixed inset-0 z-20 sm:hidden"
                onClick={() => setMobileFiltersOpen(false)}
                aria-hidden="true"
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-label={t.filterLabel}
                className="pointer-events-auto relative z-30 mt-1.5 flex max-h-[44svh] flex-col overflow-hidden rounded-2xl bg-surface shadow-[0_20px_60px_-15px_rgb(2_6_23/0.7)] ring-1 ring-border sm:hidden"
              >
                {/* Fixed Header */}
                <div className="flex shrink-0 items-center justify-between border-b border-border px-3 py-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-foreground">{t.filterLabel}</h3>
                    <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
                      {format(t.count, { count: visible.length })}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {filterCount > 0 && (
                      <button
                        type="button"
                        onClick={clearAll}
                        className="mr-1 text-[11px] font-semibold text-brand hover:underline"
                      >
                        {t.clearAll}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen(false)}
                      aria-label={d.common.close}
                      className="grid size-7 place-items-center rounded-full text-muted hover:bg-surface-muted hover:text-foreground"
                    >
                      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-3.5">
                        <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Scrollable Filters Body */}
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-1 divide-y divide-border/60">
                  {/* Favorites Switch Row */}
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-1.5">
                      <StarIcon filled={favoritesOnly} className="size-4 text-amber-400" />
                      <span className="text-xs font-semibold text-foreground">{t.favorites}</span>
                      {favoriteIds.length > 0 && (
                        <span className="rounded-full bg-surface-muted px-1.5 py-0.5 text-[10px] text-muted tabular-nums">
                          {favoriteIds.length}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={favoritesOnly}
                      onClick={() => setFavoritesOnly((v) => !v)}
                      className={cn(
                        'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none',
                        favoritesOnly ? 'bg-brand' : 'bg-surface-muted ring-1 ring-border',
                      )}
                    >
                      <span
                        className={cn(
                          'pointer-events-none inline-block size-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
                          favoritesOnly ? 'translate-x-4' : 'translate-x-0',
                        )}
                      />
                    </button>
                  </div>

                  {/* Filter Groups List */}
                  {groups.map((group) => (
                    <div key={group.key} className="py-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                          {group.label}
                        </span>
                        {group.active && (
                          <button
                            type="button"
                            onClick={group.clear}
                            className="text-[11px] text-brand hover:underline"
                          >
                            {t.clearAll}
                          </button>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {group.options.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            onClick={option.apply}
                            className={cn(
                              'h-7 rounded-full px-2.5 text-[11px] font-medium ring-1 transition',
                              option.selected
                                ? 'bg-brand text-brand-contrast ring-brand'
                                : 'bg-surface-muted text-muted ring-border hover:text-foreground',
                            )}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Fixed Solid Footer */}
                <div className="shrink-0 border-t border-border bg-surface p-2.5">
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="flex h-9 w-full items-center justify-center rounded-xl bg-brand text-xs font-semibold text-brand-contrast shadow-sm hover:bg-brand-strong transition active:scale-[0.99]"
                  >
                    {format(t.count, { count: visible.length })}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Desktop Filter Row */}
          <div
            ref={chipRowRef}
            role="group"
            aria-label={t.filterLabel}
            className="ev-chip-row pointer-events-auto hidden w-full overflow-x-auto pb-1 sm:block"
          >
            <div className="mx-auto flex w-max gap-2">
              <label
                className={cn(
                  'flex h-11 w-48 shrink-0 items-center gap-2 rounded-full bg-surface pl-3.5 pr-1.5 ring-1 ring-border transition focus-within:ring-2 focus-within:ring-brand sm:w-56',
                  CHIP_SHADOW,
                )}
              >
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="size-[18px] shrink-0 text-muted"
                >
                  <circle cx="11" cy="11" r="6.5" />
                  <path strokeLinecap="round" d="m20 20-4.2-4.2" />
                </svg>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                  className="auth-plain-input min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted/80 [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={t.clearSearch}
                    className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition hover:bg-surface-muted hover:text-foreground"
                  >
                    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4">
                      <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                )}
              </label>

              {/* Plug type and availability are what most drivers filter by;
                  the rest waits behind one "Filters" chip so a first visit
                  is not a wall of seven choices. */}
              {groups
                .filter((group) => PRIMARY_FILTERS.has(group.key) || moreFiltersShown)
                .map((group) => (
                  <FilterChip
                    key={group.key}
                    group={group}
                    open={openGroup === group.key}
                    onToggle={() => toggleFilter(group.key)}
                  />
                ))}

              {!moreFiltersShown || hiddenActive === 0 ? (
                <button
                  type="button"
                  onClick={() => setShowMoreFilters((v) => !v)}
                  aria-expanded={moreFiltersShown}
                  className={cn(
                    'inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-3.5 text-sm font-semibold ring-1 transition',
                    CHIP_SHADOW,
                    'bg-surface text-foreground ring-border hover:bg-surface-muted',
                  )}
                >
                  <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4">
                    <path strokeLinecap="round" d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" />
                    <circle cx="16" cy="6" r="2" />
                    <circle cx="10" cy="12" r="2" />
                    <circle cx="18" cy="18" r="2" />
                  </svg>
                  <span className="whitespace-nowrap">{moreFiltersShown ? t.fewerFilters : t.filterLabel}</span>
                  {!moreFiltersShown && hiddenActive > 0 && (
                    <span className="grid size-5 place-items-center rounded-full bg-brand text-xs font-bold text-brand-contrast tabular-nums">
                      {hiddenActive}
                    </span>
                  )}
                </button>
              ) : null}

              {moreFiltersShown && (
              <button
                type="button"
                onClick={() => setFavoritesOnly((value) => !value)}
                aria-pressed={favoritesOnly}
                className={cn(
                  'inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-3.5 text-sm font-semibold ring-1 transition',
                  CHIP_SHADOW,
                  favoritesOnly
                    ? 'bg-brand text-brand-contrast ring-brand'
                    : 'bg-surface text-foreground ring-border hover:bg-surface-muted',
                )}
              >
                <StarIcon filled={favoritesOnly} className="size-[18px] shrink-0" />
                <span className="whitespace-nowrap">{t.favorites}</span>
                {favoriteIds.length > 0 && (
                  <span
                    className={cn(
                      'rounded-full px-1.5 text-xs tabular-nums',
                      favoritesOnly ? 'bg-brand-contrast/20' : 'bg-surface-muted text-muted',
                    )}
                  >
                    {favoriteIds.length}
                  </span>
                )}
              </button>
              )}

              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  title={t.clearAllHint}
                  className={cn(
                    'inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-surface px-4',
                    'text-sm font-semibold text-muted ring-1 ring-border transition hover:text-foreground',
                    CHIP_SHADOW,
                  )}
                >
                  <svg
                    aria-hidden
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="size-4"
                  >
                    <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
                  </svg>
                  {t.clearAll}
                </button>
              )}
            </div>
          </div>

          {open && (
            <div
              id={`hero-filter-${open.key}`}
              role="listbox"
              aria-label={open.label}
              aria-multiselectable={open.key === 'car' || undefined}
              style={{ left: flyoutLeft }}
              className={cn(
                'pointer-events-auto absolute top-full mt-1 hidden w-64 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-surface p-3 sm:block',
                'shadow-[0_16px_44px_-18px_rgb(2_6_23/0.6)] ring-1 ring-border',
              )}
            >
              <div className="flex items-center justify-between px-1 pb-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  {open.label}
                </p>
                <button
                  type="button"
                  onClick={() => setOpenGroup(null)}
                  aria-label={d.common.close}
                  className="grid size-6 place-items-center rounded-full text-muted transition hover:bg-surface-muted hover:text-foreground"
                >
                  <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-3.5">
                    <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>
              {open.key === 'car' && (
                <p className="px-1 pb-2.5 text-xs leading-relaxed text-muted">{t.carHint}</p>
              )}
              <div className="grid grid-cols-2 gap-2">
                {open.options.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="option"
                    aria-selected={option.selected}
                    onClick={option.apply}
                    className={cn(
                      'h-9 rounded-full px-3 text-xs font-semibold ring-1 transition',
                      option.selected
                        ? 'bg-brand text-brand-contrast ring-brand'
                        : 'bg-surface-muted text-muted ring-border hover:text-foreground',
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {geoError && (
          <div
            role="alert"
            className="pointer-events-auto flex w-full max-w-md shrink-0 items-start gap-2 self-center rounded-2xl bg-surface px-4 py-3 text-sm leading-snug text-foreground shadow-sm ring-1 ring-border"
          >
            <span aria-hidden className="mt-0.5 text-danger">●</span>
            <p className="flex-1">{d.stations[geoError]}</p>
            <button
              type="button"
              onClick={() => setGeoError(null)}
              aria-label={d.common.close}
              className="-mr-1 rounded-full px-2 text-muted hover:text-foreground"
            >
              ✕
            </button>
          </div>
        )}

        {routeTo && (
          <TripCard
            station={routeTo}
            route={route}
            arrivesAt={arrivesAt}
            state={routeState}
            intl={intl}
            onEnd={endRoute}
            onRetry={() => startRoute(routeTo)}
          />
        )}

        {notice && (
          <p
            role="status"
            className="pointer-events-auto w-fit shrink-0 self-center rounded-full bg-surface px-4 py-2 text-xs font-medium text-foreground shadow-sm ring-1 ring-border"
          >
            {notice}
          </p>
        )}

        {/* From `sm` up the results stand in a column down the right edge, under
            the chips, and the map rail takes the bottom-left corner. A phone has
            no room for that, so the two stack against the bottom edge instead,
            the rail above the sheet. */}
        <div className="flex min-h-0 flex-1 flex-col items-end justify-end gap-3 sm:flex-row sm:items-end sm:justify-between">
          <Sheet
            stations={inView}
            total={visible.length}
            selected={selected}
            mapInView={mapInView}
            open={listOpen}
            onToggle={() => setListOpen((value) => !value)}
            columnOpen={columnOpen}
            onToggleColumn={() => setColumnOpen((value) => !value)}
            onSelect={select}
            onClearSelection={() => setSelectedId(null)}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            carPorts={carPorts}
            intl={intl}
            locale={locale}
            className="order-2 self-start sm:order-2"
          />

          <div className="pointer-events-none order-1 flex flex-col gap-2 sm:order-1">
            <div className="pointer-events-auto hidden flex-col overflow-hidden rounded-2xl bg-surface shadow-[0_10px_34px_-14px_rgb(2_6_23/0.55)] ring-1 ring-border sm:flex">
              <RailButton label={t.zoomIn} onClick={() => mapApi.current?.zoomIn()}>
                <path strokeLinecap="round" d="M12 5v14M5 12h14" />
              </RailButton>
              <span aria-hidden className="h-px bg-border" />
              <RailButton label={t.zoomOut} onClick={() => mapApi.current?.zoomOut()}>
                <path strokeLinecap="round" d="M5 12h14" />
              </RailButton>
            </div>

            {/* 3D ⇄ 2D: the tilted view is the default, but a flat map is easier
                for some drivers to read — one tap, labelled with what it does. */}
            <button
              type="button"
              onClick={() => {
                const mode = mapApi.current?.toggleTilt?.();
                if (mode) setTilt(mode);
              }}
              aria-label={tilt === '3d' ? '2D харагдац' : '3D харагдац'}
              title={tilt === '3d' ? '2D харагдац' : '3D харагдац'}
              className={cn(
                'pointer-events-auto grid size-11 place-items-center rounded-2xl text-[13px] font-extrabold tracking-tight transition',
                'shadow-[0_10px_34px_-14px_rgb(2_6_23/0.55)] ring-1 bg-surface text-foreground ring-border hover:bg-surface-muted',
              )}
            >
              {tilt === '3d' ? '2D' : '3D'}
            </button>

            <button
              type="button"
              onClick={locate}
              disabled={locating}
              aria-label={locating ? t.locating : t.locate}
              title={locating ? t.locating : t.locate}
              className={cn(
                'pointer-events-auto grid size-11 place-items-center rounded-2xl transition',
                'shadow-[0_10px_34px_-14px_rgb(2_6_23/0.55)] ring-1 disabled:opacity-60',
                origin
                  ? 'bg-brand text-brand-contrast ring-brand'
                  : 'bg-surface text-foreground ring-border hover:bg-surface-muted',
              )}
            >
              {locating ? (
                <span
                  aria-hidden
                  className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                />
              ) : (
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="size-5"
                >
                  <circle cx="12" cy="12" r="3.2" />
                  <path strokeLinecap="round" d="M12 2v3m0 14v3M2 12h3m14 0h3" />
                </svg>
              )}
            </button>

            <button
              type="button"
              onClick={resetView}
              aria-label={t.resetView}
              title={t.resetView}
              className="pointer-events-auto grid size-11 place-items-center rounded-2xl bg-surface text-foreground shadow-[0_10px_34px_-14px_rgb(2_6_23/0.55)] ring-1 ring-border transition hover:bg-surface"
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="size-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 9V5h4M20 9V5h-4M4 15v4h4m12-4v4h-4"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
    </RouteContext.Provider>
  );
}

/**
 * The trip on our own map: where to, arrival time, minutes and kilometres,
 * how much the traffic adds, and Google Maps as an optional hand-off.
 */
function TripCard({
  station,
  route,
  arrivesAt,
  state,
  intl,
  onEnd,
  onRetry,
}: {
  station: MapStation;
  route: DrivingRoute | null;
  arrivesAt: number | null;
  state: 'idle' | 'loading' | 'failed';
  intl: string;
  onEnd: () => void;
  onRetry: () => void;
}) {
  const { d } = useI18n();
  const t = d.home.map;
  const delay = route ? trafficDelayMinutes(route) : 0;
  const arrival = arrivesAt
    ? new Date(arrivesAt).toLocaleTimeString(intl, {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    : '—';

  return (
    <div
      role="status"
      className="ev-trip-card pointer-events-auto w-full max-w-md shrink-0 self-center overflow-hidden rounded-3xl bg-surface/80 p-3 shadow-xl ring-1 ring-border backdrop-blur-xl"
    >
      <div className="flex items-start gap-3 px-1">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-brand-contrast shadow-[0_0_16px_rgba(16,185,129,0.55)]">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="m12 21 8-18-18 8 7 3 3 7Z" />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-foreground">{station.name}</p>
          <p className="truncate text-xs text-muted">
            {state === 'loading'
              ? t.routeLoading
              : state === 'failed'
                ? t.routeFailed
                : delay > 0
                  ? null
                  : route && route.traffic.length === 0
                    ? t.routeNoTraffic
                    : station.address}
          </p>
          {state === 'idle' && delay > 0 && (
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-red-500">
              <span className="size-2 rounded-full bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.8)]" />
              {format(t.routeTrafficDelay, { min: delay })}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onEnd}
          aria-label={t.routeEnd}
          title={t.routeEnd}
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-muted text-muted ring-1 ring-border transition hover:text-foreground"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4" aria-hidden>
            <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      {state === 'loading' && (
        <div className="mx-1 mt-3 h-1 overflow-hidden rounded-full bg-surface-muted">
          <div className="ev-route-progress h-full w-1/3 rounded-full bg-brand" />
        </div>
      )}

      {state === 'idle' && route && (
        <div className="mt-3 grid grid-cols-3 divide-x divide-border rounded-2xl bg-surface-muted/70 py-2.5 text-center ring-1 ring-border">
          <div>
            <p className="text-base font-bold tabular-nums text-foreground">{arrival}</p>
            <p className="text-[11px] text-muted">{t.routeArrival}</p>
          </div>
          <div>
            <p className="text-base font-bold tabular-nums text-foreground">
              {Math.max(1, Math.round(route.durationSeconds / 60))}
            </p>
            <p className="text-[11px] text-muted">{t.routeMinutes}</p>
          </div>
          <div>
            <p className="text-base font-bold tabular-nums text-foreground">
              {(route.distanceMeters / 1000).toFixed(1)}
            </p>
            <p className="text-[11px] text-muted">{t.routeKm}</p>
          </div>
        </div>
      )}

      <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
        {state === 'failed' ? (
          <button type="button" onClick={onRetry} className="text-xs font-semibold text-brand hover:underline">
            {d.common.retry}
          </button>
        ) : (
          <span />
        )}
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${station.lat},${station.lng}`}
          target="_blank"
          rel="noreferrer"
          className="text-xs font-medium text-muted underline-offset-2 hover:text-foreground hover:underline"
        >
          {t.routeOpenGoogle} ↗
        </a>
      </div>
    </div>
  );
}

const GROUP_ICON_PATHS: Record<GroupKey, ReactNode> = {
  car: (
    <>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 16.5V13l1.8-4.6A2 2 0 0 1 7.7 7h8.6a2 2 0 0 1 1.9 1.4L20 13v3.5M4 13h16M6 16.5V19M18 16.5V19M4 16.5h16"
      />
      <circle cx="7.5" cy="13.8" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="16.5" cy="13.8" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  power: <path strokeLinecap="round" strokeLinejoin="round" d="M13 3 4 14h6l-1 7 9-11h-6z" />,
  current: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h3l2-6 4 12 2-6h3M19 12h2" />
  ),
  connector: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 2.5v4M15 2.5v4M7 6.5h10V11a5 5 0 0 1-5 5 5 5 0 0 1-5-5V6.5ZM12 16v5.5"
    />
  ),
  status: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m8.5 12.2 2.4 2.4 4.6-5" />
    </>
  ),
  price: (
    <>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11.6 3H19a2 2 0 0 1 2 2v7.4a2 2 0 0 1-.6 1.4l-8 8a2 2 0 0 1-2.8 0l-6-6a2 2 0 0 1 0-2.8l8-8A2 2 0 0 1 11.6 3Z"
      />
      <circle cx="16" cy="8" r="1.15" fill="currentColor" stroke="none" />
    </>
  ),
};

function StarIcon({ filled, className = 'size-5' }: { filled: boolean; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.9l-5.25 2.7 1-5.8L3.5 9.7l5.9-.9z" />
    </svg>
  );
}

/**
 * A filter reads as a pill: its icon, then its name — or, once it is set, the
 * value itself with an ✕ that clears just this one. The clear button sits beside
 * the trigger rather than inside it, since a button cannot nest in a button.
 */
function FilterChip({
  group,
  open,
  onToggle,
}: {
  group: FilterGroup;
  open: boolean;
  onToggle: () => void;
}) {
  const { d } = useI18n();

  return (
    <div
      className={cn(
        'flex shrink-0 items-center rounded-full ring-1 transition',
        CHIP_SHADOW,
        group.active
          ? 'bg-brand text-brand-contrast ring-brand'
          : 'bg-surface text-foreground ring-border',
      )}
    >
      <button
        type="button"
        data-group={group.key}
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`hero-filter-${group.key}`}
        className={cn(
          'flex h-11 items-center gap-2 rounded-full pl-3.5 text-sm font-semibold transition',
          group.active ? 'pr-1.5' : 'pr-3.5 hover:bg-surface-muted',
        )}
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="size-[18px] shrink-0"
        >
          {GROUP_ICON_PATHS[group.key]}
        </svg>
        <span className="whitespace-nowrap">{group.active ? group.value : group.label}</span>
        {!group.active && (
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className={cn('size-4 shrink-0 text-muted transition-transform', open && 'rotate-180')}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
          </svg>
        )}
      </button>

      {group.active && (
        <button
          type="button"
          onClick={group.clear}
          aria-label={format(d.home.map.clearFilter, { name: group.label })}
          className="mr-1.5 grid size-8 shrink-0 place-items-center rounded-full transition hover:bg-brand-strong"
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="size-4"
          >
            <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      )}
    </div>
  );
}

function RailButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid size-11 place-items-center text-foreground transition hover:bg-surface-muted"
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="size-5"
      >
        {children}
      </svg>
    </button>
  );
}

interface SheetProps {
  /** The matching stations inside the visible map area. */
  stations: MapStation[];
  /** Every matching station, on screen or not. */
  total: number;
  selected: MapStation | null;
  /** False once the map itself has scrolled out of view — the mobile
   *  launcher is fixed/portalled, so it must hide itself rather than keep
   *  floating over whatever content comes after this section. */
  mapInView: boolean;
  open: boolean;
  onToggle: () => void;
  columnOpen: boolean;
  onToggleColumn: () => void;
  onSelect: (id: string) => void;
  onClearSelection: () => void;
  favorites: ReadonlySet<string>;
  onToggleFavorite: (id: string) => void;
  carPorts: ConnectorType[];
  intl: string;
  locale: string;
  className?: string;
}

/**
 * One surface for the results, standing as a column beside the map from `sm` up
 * and collapsing to a sheet on the bottom edge below it. The two are the same
 * markup switched by breakpoint rather than two components, so the list has a
 * single definition; what changes is that the column has nothing to collapse,
 * so its summary bar is a heading instead of a toggle. Picking a pin swaps the
 * surface to that station's detail, so the map is never under two panels.
 */
function Sheet({
  stations,
  total,
  selected,
  mapInView,
  open,
  onToggle,
  columnOpen,
  onToggleColumn,
  onSelect,
  onClearSelection,
  favorites,
  onToggleFavorite,
  carPorts,
  intl,
  locale,
  className,
}: SheetProps) {
  const startRoute = useContext(RouteContext);
  const { d } = useI18n();
  const t = d.home.map;
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollDown, setCanScrollDown] = useState(false);
  // The drawer is portalled straight to <body>: nested this deep, a `relative
  // z-*` ancestor (the chip row, the map overlay) would cap its stacking
  // context no matter how high its own z-index is, trapping it under the
  // sticky site header.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    setCanScrollDown(!!el && el.scrollHeight - el.scrollTop - el.clientHeight > 4);
  }, []);

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', checkScroll);
    window.addEventListener('resize', checkScroll);
    return () => {
      el.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [checkScroll, selected]);

  const summary = (
    <>
      <span
        aria-hidden
        className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
          <path d="M13 2 4.5 13.2a.6.6 0 0 0 .48.96H10l-1 8.84 8.5-11.2a.6.6 0 0 0-.48-.96H12z" />
        </svg>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-foreground">
          {format(t.inArea, { count: stations.length })}
        </span>
        <span className="block truncate text-xs text-muted">{format(t.ofTotal, { total })}</span>
      </span>
    </>
  );

  return (
    <div
      className={cn(
        'pointer-events-auto relative w-[calc(100vw-1.5rem)] max-w-sm overflow-hidden rounded-2xl sm:rounded-3xl bg-surface',
        'shadow-[0_20px_60px_-24px_rgb(2_6_23/0.6)] ring-1 ring-border',
        'sm:flex sm:max-h-full sm:w-[320px] sm:flex-col',
        // The list view's mobile trigger and panel live in the portal below
        // instead (a fixed, vertically-centred launcher), so this card has
        // nothing to show on a phone unless it's the detail view.
        !selected && 'hidden sm:flex',
        className,
      )}
    >
      {/* Reads as a sheet rather than a card on a phone. */}
      <div className="flex justify-center pt-2 sm:hidden">
        <span aria-hidden className="h-1 w-10 rounded-full bg-border" />
      </div>

      {selected ? (
        <>
          <div
            ref={scrollRef}
            className="max-h-[72svh] overflow-y-auto sm:max-h-none sm:min-h-0 sm:flex-auto"
          >
            <div className="flex items-start gap-1.5 sm:gap-2 px-2.5 sm:px-3 pb-1 pt-3">
              <button
                type="button"
                onClick={onClearSelection}
                aria-label={d.common.back}
                className="grid size-8 sm:size-9 shrink-0 place-items-center rounded-lg sm:rounded-xl text-muted transition hover:bg-surface-muted hover:text-foreground"
              >
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="size-5"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <div className="min-w-0 flex-1 pt-0.5">
                <h3 className="truncate text-base font-bold text-foreground">{selected.name}</h3>
                <p className="truncate text-xs text-muted">
                  {selected.address || d.stations.addressMissing}
                </p>
              </div>
              <button
                type="button"
                onClick={() => startRoute(selected)}
                className="inline-flex size-8 sm:size-9 shrink-0 items-center justify-center rounded-lg sm:rounded-xl bg-brand/10 ring-1 ring-brand/30 text-brand transition hover:bg-brand/20 active:scale-95"
                aria-label={t.directions}
                title={t.directions}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m12 21 8-18-18 8 7 3 3 7Z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => onToggleFavorite(selected.id)}
                aria-pressed={favorites.has(selected.id)}
                aria-label={favorites.has(selected.id) ? t.removeFavorite : t.addFavorite}
                title={favorites.has(selected.id) ? t.removeFavorite : t.addFavorite}
                className={cn(
                  'grid size-8 sm:size-9 shrink-0 place-items-center rounded-lg sm:rounded-xl transition hover:bg-surface-muted',
                  favorites.has(selected.id) ? 'text-amber-400' : 'text-muted hover:text-foreground',
                )}
              >
                <StarIcon filled={favorites.has(selected.id)} />
              </button>
            </div>
            <StationDetail station={selected} carPorts={carPorts} intl={intl} locale={locale} />
          </div>

          {canScrollDown && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-surface via-surface/80 to-transparent pb-1.5 pt-6"
            >
              <span className="grid size-6 animate-bounce place-items-center rounded-full bg-surface text-muted ring-1 ring-border">
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="size-3.5"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </div>
          )}
        </>
      ) : (
        <>
          {/* The same summary line, as the column's own toggle — it tracks
              `columnOpen` rather than the sheet's state, so collapsing one does
              not collapse the other when the window crosses the breakpoint. */}
          <button
            type="button"
            onClick={onToggleColumn}
            aria-expanded={columnOpen}
            aria-controls="hero-map-list"
            title={columnOpen ? t.hideList : format(t.showList, { count: stations.length })}
            className="hidden w-full shrink-0 items-center gap-3 px-4 py-3 text-left transition hover:bg-surface-muted/50 sm:flex"
          >
            {summary}
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className={cn(
                'size-5 shrink-0 text-muted transition-transform',
                columnOpen && 'rotate-180',
              )}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {/* The column's own in-place panel, from `sm` up — shown or hidden
              by whichever toggle owns that breakpoint. */}
          <div
            className={cn(
              'hidden px-3 pb-3 sm:min-h-0 sm:flex-auto sm:flex-col',
              columnOpen ? 'sm:flex' : 'sm:hidden',
            )}
          >
            <StationRows
              id="hero-map-list"
              stations={stations}
              favorites={favorites}
              onSelect={onSelect}
              emptyLabel={t.noResults}
              intl={intl}
            />
            <Legend />
          </div>

          {/* On a phone the whole list lives in a fixed, centre-left launcher
              instead of the bottom edge — the bottom-left corner is where the
              map's own floating controls (and the assistant launcher) already
              sit. Open, it takes the full height. Portalled straight to
              <body>, so its stacking isn't capped by a `relative z-*` ancestor
              (the chip row, the map overlay) sitting under the sticky header. */}
          {mounted &&
            mapInView &&
            createPortal(
              <>
                <div
                  aria-hidden={!open}
                  onClick={open ? onToggle : undefined}
                  className={cn(
                    'fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 sm:hidden',
                    open ? 'opacity-100' : 'pointer-events-none opacity-0',
                  )}
                />

                {!open && (
                  <button
                    type="button"
                    onClick={onToggle}
                    aria-expanded={open}
                    aria-controls="hero-map-list-mobile"
                    title={format(t.showList, { count: stations.length })}
                    className="fixed left-3 top-1/2 z-[60] grid size-14 -translate-y-1/2 place-items-center rounded-full bg-surface shadow-[0_20px_60px_-24px_rgb(2_6_23/0.6)] ring-1 ring-border sm:hidden"
                  >
                    <svg viewBox="0 0 24 24" className="size-5 text-brand" fill="currentColor" aria-hidden>
                      <path d="M13 2 4.5 13.2a.6.6 0 0 0 .48.96H10l-1 8.84 8.5-11.2a.6.6 0 0 0-.48-.96H12z" />
                    </svg>
                    {stations.length > 0 && (
                      <span
                        aria-hidden
                        className="absolute -right-1 -top-1 grid min-w-[1.25rem] place-items-center rounded-full bg-brand px-1 text-[11px] font-bold leading-[1.25rem] text-brand-contrast"
                      >
                        {stations.length}
                      </span>
                    )}
                  </button>
                )}

                <div
                  className={cn(
                    'fixed inset-y-0 left-0 z-[60] flex w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden bg-surface/90 shadow-2xl ring-1 ring-border backdrop-blur-2xl transition-transform duration-300 ease-out sm:hidden',
                    open ? 'translate-x-0' : '-translate-x-full pointer-events-none',
                  )}
                >
                  <div className="flex shrink-0 items-center gap-3 border-b border-border/70 px-4 py-4">
                    <span
                      aria-hidden
                      className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand"
                    >
                      <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
                        <path d="M13 2 4.5 13.2a.6.6 0 0 0 .48.96H10l-1 8.84 8.5-11.2a.6.6 0 0 0-.48-.96H12z" />
                      </svg>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-foreground">
                        {format(t.inArea, { count: stations.length })}
                      </p>
                      <p className="truncate text-xs text-muted">{format(t.ofTotal, { total })}</p>
                    </div>
                    <button
                      type="button"
                      onClick={onToggle}
                      aria-label={t.hideList}
                      title={t.hideList}
                      className="grid size-9 shrink-0 place-items-center rounded-full text-muted ring-1 ring-border transition hover:bg-surface-muted hover:text-foreground"
                    >
                      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4">
                        <path strokeLinecap="round" d="M18 6 6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <div
                    className="min-h-0 flex-1 overflow-y-auto px-3 pb-3 pt-3"
                    style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
                  >
                    <StationRows
                      id="hero-map-list-mobile"
                      stations={stations}
                      favorites={favorites}
                      onSelect={onSelect}
                      emptyLabel={t.noResults}
                      intl={intl}
                    />
                    <Legend />
                  </div>
                </div>
              </>,
              document.body,
            )}
        </>
      )}
    </div>
  );
}

function Legend() {
  const { d } = useI18n();

  return (
    <ul className="mt-2 flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-t border-border px-1 pt-2.5 text-[11px] text-muted">
      {(['available', 'offline'] as const).map((tone) => (
        <li key={tone} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className={cn('inline-block size-2 rounded-full', availabilityTone(tone))}
          />
          {d.status.availability[tone]}
        </li>
      ))}
    </ul>
  );
}

interface StationRowsProps {
  id: string;
  stations: MapStation[];
  favorites: ReadonlySet<string>;
  onSelect: (id: string) => void;
  emptyLabel: string;
  intl: string;
}

function StationRows({ id, stations, favorites, onSelect, emptyLabel, intl }: StationRowsProps) {
  const { d } = useI18n();
  const shown = stations.length > LIST_LIMIT ? stations.slice(0, LIST_LIMIT) : stations;

  if (stations.length === 0) {
    return (
      <p id={id} className="rounded-2xl bg-surface-muted px-3 py-6 text-center text-sm text-muted">
        {emptyLabel}
      </p>
    );
  }

  return (
    <ul
      id={id}
      className="-mr-1 space-y-1.5 overflow-y-auto pr-1 sm:min-h-0 sm:flex-auto"
    >
      {shown.map((station, i) => (
        <li
          key={station.id}
          className="station-row-in"
          // Only the first few stagger; a long list shouldn't wait to appear.
          style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}
        >
          <button
            type="button"
            data-station={station.id}
            onClick={() => onSelect(station.id)}
            className="w-full rounded-2xl bg-surface-muted/60 px-3 py-2.5 text-left ring-1 ring-transparent transition hover:bg-surface-muted hover:ring-border"
          >
            <div className="flex items-start gap-2">
              <span
                aria-hidden
                className={cn(
                  'mt-1.5 inline-block size-2 shrink-0 rounded-full',
                  availabilityTone(station.availability),
                )}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{station.name}</p>
                <p className="truncate text-xs text-muted">
                  {station.address || d.stations.addressMissing}
                </p>
              </div>
              {favorites.has(station.id) && (
                <StarIcon filled className="mt-0.5 size-3.5 shrink-0 text-amber-400" />
              )}
              {station.distanceKm !== undefined && (
                <span className="shrink-0 text-[11px] font-medium text-muted">
                  {formatDistance(station.distanceKm, intl)}
                </span>
              )}
            </div>
            <p className="mt-1 pl-4 text-[11px] text-muted">
              {format(d.stations.free, {
                available: station.availableConnectors,
                total: station.totalConnectors,
              })}
              {station.maxPowerKw ? ` · ${formatPowerKw(station.maxPowerKw, intl)}` : ''}
            </p>
            {station.charging && <ChargingStrip charging={station.charging} />}
          </button>
        </li>
      ))}

      {shown.length < stations.length && (
        <li className="px-3 pb-1 pt-2 text-center text-[11px] text-muted">
          {format(d.home.map.listCapped, { shown: shown.length, total: stations.length })}{' '}
          <Link href="/stations" className="font-semibold text-brand hover:underline">
            {d.home.map.seeAllList} →
          </Link>
        </li>
      )}
    </ul>
  );
}

function StationDetail({
  station,
  carPorts,
  intl,
  locale,
}: {
  station: MapStation;
  carPorts: ConnectorType[];
  intl: string;
  locale: string;
}) {
  const startRoute = useContext(RouteContext);
  const { d } = useI18n();
  const t = d.home.map;
  const { currentPrice, activeZoneName, zones } = useDynamicTariff(station);

  // The station's plugs that fit the car the driver picked, if they picked one.
  const fits = station.connectorTypes.filter((type) => carPorts.includes(type));

  return (
    <div className="px-4 pb-4">
      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
          <span
            aria-hidden
            className={cn(
              'inline-block size-2.5 rounded-full',
              availabilityTone(station.availability),
            )}
          />
          {availabilityLabel(station.availability, locale)}
        </span>
        <span className="text-muted">
          ·{' '}
          {format(d.stations.free, {
            available: station.availableConnectors,
            total: station.totalConnectors,
          })}
        </span>
        {station.distanceKm !== undefined && (
          <span className="text-muted">· {formatDistance(station.distanceKm, intl)}</span>
        )}
      </div>

      {carPorts.length > 0 && (
        <p
          className={cn(
            'mt-2.5 rounded-xl px-3 py-2 text-xs font-medium',
            fits.length > 0 ? 'bg-brand-soft text-brand-strong' : 'bg-surface-muted text-muted',
          )}
        >
          {fits.length > 0 ? `${t.carMatch} · ${fits.join(', ')}` : t.carUnverified}
        </p>
      )}

      <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-border pt-3 text-sm">
        <div className="min-w-0">
          <dt className="truncate text-xs text-muted">{d.stations.maxPower}</dt>
          <dd className="truncate whitespace-nowrap font-semibold text-foreground">
            {station.maxPowerKw ? formatPowerKw(station.maxPowerKw, intl) : '—'}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="flex items-center gap-1.5 truncate text-xs text-muted">
            <span className="truncate">{d.stations.price}</span>
            {activeZoneName && (
              <span className="truncate text-[10px] font-medium text-brand">· {activeZoneName}</span>
            )}
          </dt>
          <dd className="truncate whitespace-nowrap font-semibold text-foreground">
            {formatTariff(currentPrice, intl)}
          </dd>
        </div>
      </dl>

      {zones.length > 0 && (
        <div className="mt-2.5 rounded-xl bg-surface-muted/50 p-2 ring-1 ring-border/70">
          <TariffSchedule station={station} locale={locale === 'en' ? 'en' : 'mn'} compact />
        </div>
      )}

      {station.connectorTypes.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {station.connectorTypes.map((type) => (
            <span
              key={type}
              className="rounded-lg bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-muted ring-1 ring-border"
            >
              {type}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center gap-2">
        <Link
          href={`/stations/${encodeURIComponent(station.id)}`}
          className="inline-flex h-11 flex-1 items-center justify-center rounded-2xl bg-brand px-4 text-sm font-semibold text-brand-contrast transition hover:bg-brand-strong"
        >
          {d.stations.viewStation}
        </Link>
        <button
          type="button"
          onClick={() => startRoute(station)}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand/10 ring-1 ring-brand/30 text-brand transition hover:bg-brand/20 active:scale-95"
          aria-label={t.directions}
          title={t.directions}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="m12 21 8-18-18 8 7 3 3 7Z" />
          </svg>
        </button>
      </div>
    </div>
  );
}

/** "Charging now" line on a list card: count, time left, and a live bar. */
function ChargingStrip({ charging }: { charging: NonNullable<MapStation['charging']> }) {
  const { locale } = useI18n();
  const mn = locale !== 'en';
  const label = mn ? `${charging.count} цэнэглэж байна` : `${charging.count} charging`;
  const left =
    charging.soonestMin !== undefined
      ? mn
        ? `~${charging.soonestMin} мин үлдсэн`
        : `~${charging.soonestMin} min left`
      : null;
  // The battery level, when the charger reports one (DC units do). Without it
  // the bar runs as "in progress" instead of pretending to know a number.
  const soc =
    typeof charging.socPercent === 'number' && Number.isFinite(charging.socPercent)
      ? Math.round(Math.max(0, Math.min(100, charging.socPercent)))
      : null;

  return (
    <div className="mt-2 pl-4">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1 font-semibold text-brand">
          <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden>
            <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
          </svg>
          {label}
        </span>
        <span className="flex items-center gap-2 tabular-nums">
          {left && <span className="font-medium text-muted">{left}</span>}
          {soc !== null && (
            <span
              className="rounded-md bg-brand/15 px-1.5 py-0.5 text-sm font-extrabold text-brand-strong"
              aria-label={mn ? `Батерей ${soc}%` : `Battery ${soc}%`}
            >
              {soc}%
            </span>
          )}
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-border/60">
        {soc !== null ? (
          <div
            className="station-charge-bar h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-[width] duration-700"
            style={{ width: `${Math.max(4, soc)}%` }}
          />
        ) : (
          <div className="ev-charge-indeterminate h-full w-1/3 rounded-full bg-gradient-to-r from-emerald-500/0 via-emerald-500 to-teal-400/0" />
        )}
      </div>
    </div>
  );
}
