import type { ConnectorType, Station, StationAvailability, TariffZone } from '@/lib/types';

/**
 * Charging speed class, derived once on the server so the map can filter without
 * shipping the connector arrays to the browser.
 */
export type StationSpeed = 'dc' | 'ac' | 'unknown';

/** How recent the station's reported status is. */
export type StationFreshness = 'live' | 'hour' | 'stale' | 'unknown';

/**
 * The slice of a station the hero map needs. Full `Station` objects carry a
 * connector array each, which turns into a sizeable RSC payload once the whole
 * network is on the map — this keeps the hero's initial HTML small.
 */
export interface MapStation {
  id: string;
  name: string;
  address?: string;
  lat: number;
  lng: number;
  availability: StationAvailability;
  availableConnectors: number;
  totalConnectors: number;
  maxPowerKw?: number;
  tariffPerKwh?: number;
  defaultTariffPerKwh?: number;
  currentTariffZoneName?: string;
  tariffZones?: TariffZone[];
  connectorTypes: ConnectorType[];
  speed: StationSpeed;
  freshness: StationFreshness;
  distanceKm?: number;
  /** Plugs charging right now, and the soonest one expected to finish. */
  charging?: { count: number; soonestMin?: number; socPercent?: number };
}

const CHARGING = new Set(['Charging', 'SuspendedEV', 'SuspendedEVSE']);

function chargingOf(station: Station): MapStation['charging'] {
  const busy = (station.connectors ?? []).filter((c) => CHARGING.has(c.status));
  if (busy.length === 0) return undefined;
  // minutesLeft is the backend's best guess (battery reading, else typical
  // session length here); minutesToFull is the older battery-only field.
  const leftOf = (c: (typeof busy)[number]) => c.minutesLeft ?? c.minutesToFull;
  let soonest: (typeof busy)[number] | undefined;
  for (const c of busy) {
    const left = leftOf(c);
    if (typeof left !== 'number' || left <= 0) continue;
    if (!soonest || left < (leftOf(soonest) ?? Infinity)) soonest = c;
  }
  const soonestLeft = soonest ? leftOf(soonest) : undefined;
  return {
    count: busy.length,
    soonestMin: soonestLeft !== undefined ? Math.ceil(soonestLeft) : undefined,
    socPercent: (soonest ?? busy[0])?.lastSocPercent,
  };
}

const DC_TYPES: ReadonlySet<ConnectorType> = new Set(['CCS2', 'CHAdeMO', 'GBT']);
const AC_TYPES: ReadonlySet<ConnectorType> = new Set(['Type2', 'Type1', 'Schuko']);

/** Anything at or above this rating is a DC charger in practice. */
const DC_POWER_KW = 43;

function speedOf(station: Station): StationSpeed {
  if (station.connectorTypes.some((t) => DC_TYPES.has(t))) return 'dc';
  if (station.connectorTypes.some((t) => AC_TYPES.has(t))) {
    // A Type2 socket rated above 43 kW is a DC unit that was tagged loosely.
    return (station.maxPowerKw ?? 0) >= DC_POWER_KW ? 'dc' : 'ac';
  }
  // Plug types are optional metadata, so fall back to the power rating alone.
  if (station.maxPowerKw === undefined) return 'unknown';
  return station.maxPowerKw >= DC_POWER_KW ? 'dc' : 'ac';
}

/** Worked out when the snapshot is taken, so rendering never reads the clock. */
function freshnessOf(station: Station, now: number): StationFreshness {
  if (!station.lastSeenAt) return 'unknown';
  const age = now - new Date(station.lastSeenAt).getTime();
  if (!Number.isFinite(age)) return 'unknown';
  if (station.isOnline && age <= 10 * 60_000) return 'live';
  if (age <= 60 * 60_000) return 'hour';
  return 'stale';
}

/** Returns null for stations the operator has not given coordinates yet. */
export function toMapStation(station: Station, now = Date.now()): MapStation | null {
  if (typeof station.latitude !== 'number' || typeof station.longitude !== 'number') return null;
  if (!Number.isFinite(station.latitude) || !Number.isFinite(station.longitude)) return null;

  return {
    id: station.id,
    name: station.name,
    address: station.address,
    lat: station.latitude,
    lng: station.longitude,
    availability: station.availability,
    availableConnectors: station.availableConnectors,
    totalConnectors: station.totalConnectors,
    maxPowerKw: station.maxPowerKw,
    tariffPerKwh: station.tariffPerKwh,
    defaultTariffPerKwh: station.defaultTariffPerKwh,
    currentTariffZoneName: station.currentTariffZoneName,
    tariffZones: station.tariffZones,
    connectorTypes: station.connectorTypes,
    speed: speedOf(station),
    freshness: freshnessOf(station, now),
    distanceKm: station.distanceKm,
    charging: chargingOf(station),
  };
}

export function toMapStations(stations: Station[], now = Date.now()): MapStation[] {
  const mapped: MapStation[] = [];
  for (const station of stations) {
    const point = toMapStation(station, now);
    if (point) mapped.push(point);
  }
  return mapped;
}
