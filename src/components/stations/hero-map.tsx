'use client';

import 'maplibre-gl/dist/maplibre-gl.css';
import maplibregl, {
  type LngLatBoundsLike,
  type Map as MlMap,
  type Marker,
  type StyleSpecification,
} from 'maplibre-gl';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useI18n } from '@/components/i18n-provider';
import { publicEnv } from '@/lib/env';
import type { StationAvailability } from '@/lib/types';
import type { MapStation } from './map-station';
import type { DrivingRoute, TrafficSpeed } from '@/lib/route';

/** Map actions the surrounding chrome drives, so the controls can live in the
 *  page's own button rail rather than in the map library's. */
export interface HeroMapApi {
  zoomIn: () => void;
  zoomOut: () => void;
  /** Flips between the tilted 3D view and a flat top-down one. Returns the new mode. */
  toggleTilt?: () => '3d' | '2d';
  /** Points the map north again after a rotate gesture. */
  resetNorth?: () => void;
}

/** The visible area, reported whenever the view settles. */
export interface ViewBounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

export interface HeroMapProps {
  stations: MapStation[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** Called with the visible area after every pan or zoom. */
  onViewChange?: (view: ViewBounds) => void;
  /** Where the visitor is, once they have shared it. */
  origin: { lat: number; lng: number } | null;
  /** Bumping this refits the view to every visible station. */
  fitNonce: number;
  /** Hands the zoom controls to the caller once the map exists. */
  onReady?: (api: HeroMapApi) => void;
  /** A driving route to draw, coloured by traffic when it has any. */
  route?: DrivingRoute | null;
  className?: string;
}

/**
 * Vector styles from OpenFreeMap: free, keyless, OpenStreetMap data, and they
 * carry building heights — which is what the 3D extrusion below is built from.
 * Override with NEXT_PUBLIC_MAP_STYLE_URL / NEXT_PUBLIC_MAP_STYLE_URL_DARK.
 */
const STYLE_URL = {
  light: process.env.NEXT_PUBLIC_MAP_STYLE_URL || 'https://tiles.openfreemap.org/styles/liberty',
  dark: process.env.NEXT_PUBLIC_MAP_STYLE_URL_DARK || 'https://tiles.openfreemap.org/styles/dark',
} as const;

/** The resting 3D camera: tilted enough to read buildings, not so much that the horizon eats the screen. */
const TILT_PITCH = 55;
const TILT_BEARING = -17;
/** Pitch when a station is focused: a little lower, like arriving at street level. */
const FOCUS_PITCH = 62;

const MAX_FIT_ZOOM = 15;
/** Street level: close enough to see which side of the road the charger is on. */
const SELECTED_ZOOM = 16.5;
/** Buildings only rise from this zoom: below it they are specks that cost frames. */
const BUILDINGS_MIN_ZOOM = 13.5;

/** Stations closer than this on screen merge into one bubble. */
const CLUSTER_PX = 30;
/** How far outside the viewport markers are still built, in screen pixels. */
const VIEWPORT_PAD_PX = 160;

/**
 * Room the page's own controls take at the top (search plus filter chips) and at
 * the bottom (the station sheet), so camera moves keep a pin clear of them.
 */
const CHROME_TOP_PX = 118;
const CHROME_BOTTOM_PX = 300;

const PIN_COLOR: Record<StationAvailability, string> = {
  available: '#10b981',
  busy: '#f59e0b',
  offline: '#94a3b8',
  unknown: '#64748b',
};

const BOLT_PATH = 'M13 2 4.5 13.2a.6.6 0 0 0 .48.96H10l-1 8.84 8.5-11.2a.6.6 0 0 0-.48-.96H12z';

const TRAFFIC_COLOR: Record<TrafficSpeed, string> = {
  NORMAL: '#10b981',
  SLOW: '#f59e0b',
  TRAFFIC_JAM: '#ef4444',
};

/** Building colours per theme: low blocks pale, towers deeper, all in the brand's green-grey. */
const BUILDING = {
  light: { low: '#e6ece8', mid: '#cfdcd4', high: '#a8c1b3', opacity: 0.92 },
  dark: { low: '#2a3c35', mid: '#33493f', high: '#3f5e50', opacity: 0.9 },
} as const;

const SKY = {
  light: { sky: '#cfe9f7', horizon: '#eef6f2', fog: '#f2f7f4' },
  dark: { sky: '#0e1a17', horizon: '#1d2f29', fog: '#1a2723' },
} as const;

type Theme = 'light' | 'dark';

/** One entry per marker that should currently be on the map. */
interface Entry {
  lat: number;
  lng: number;
  station?: MapStation;
  members?: MapStation[];
  count: number;
  tone: StationAvailability;
}

/** A cluster takes the colour of the best news it contains. */
function clusterTone(items: MapStation[]): StationAvailability {
  let busy = false;
  let offline = false;
  for (const item of items) {
    if (item.availability === 'available') return 'available';
    if (item.availability === 'busy') busy = true;
    if (item.availability === 'offline') offline = true;
  }
  if (busy) return 'busy';
  return offline ? 'offline' : 'unknown';
}

function clusterSize(count: number): number {
  if (count < 10) return 38;
  if (count < 25) return 44;
  if (count < 100) return 52;
  return 60;
}

/**
 * A station pin: the glowing bolt disc from before, now standing on a short
 * stem over a soft ground shadow, so it reads as planted in the 3D scene.
 * Styling lives in globals.css (`.ev-pin…`); the colour rides in `--pin`.
 */
/** The battery % a station's charging plug reports, rounded; null when unknown. */
function socOf(station: MapStation): number | null {
  const soc = station.charging?.socPercent;
  return typeof soc === 'number' && Number.isFinite(soc) ? Math.round(Math.max(0, Math.min(100, soc))) : null;
}

function pinElement(station: MapStation, tone: StationAvailability): HTMLElement {
  const el = document.createElement('div');
  const charging = (station.charging?.count ?? 0) > 0;
  const soc = socOf(station);
  el.className = 'ev-pin ev-pin--3d' + (charging ? ' is-charging' : '');
  el.setAttribute('role', 'button');
  const label = soc !== null ? `${station.name} · ${soc}%` : station.name;
  el.setAttribute('aria-label', label);
  el.title = label;
  const pulse = tone === 'available' || charging ? '<span class="ev-pin__pulse"></span>' : '';
  // A live battery reading floats over the pin, so a driver waiting for a
  // plug sees from the map how close the car on it is to done.
  const badge = charging
    ? `<span class="ev-pin__soc">⚡${soc !== null ? `${soc}%` : ''}</span>`
    : '';
  el.innerHTML =
    badge +
    `<span class="ev-pin__inner" style="--pin:${PIN_COLOR[tone]}">${pulse}` +
    '<span class="ev-pin__dot"><svg viewBox="0 0 24 24" class="ev-pin__bolt" aria-hidden="true">' +
    `<path d="${BOLT_PATH}" /></svg></span></span>` +
    `<span class="ev-pin__stem" style="--pin:${PIN_COLOR[tone]}"></span>` +
    '<span class="ev-pin__shadow"></span>';
  return el;
}

function clusterElement(count: number, tone: StationAvailability, label: string): HTMLElement {
  const el = document.createElement('div');
  el.className = 'ev-cluster';
  el.setAttribute('role', 'button');
  el.setAttribute('aria-label', label);
  el.title = label;
  const size = clusterSize(count);
  el.innerHTML =
    `<span class="ev-cluster__inner" style="--pin:${PIN_COLOR[tone]};--size:${size}px">` +
    `<span class="ev-cluster__count">${count}</span></span>`;
  return el;
}

function userElement(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'ev-me';
  el.style.width = '18px';
  el.style.height = '18px';
  el.style.position = 'relative';
  el.innerHTML = '<span class="ev-me__pulse"></span><span class="ev-me__dot"></span>';
  return el;
}

/** The site theme, which `theme-toggle` keeps on <html data-theme>. */
function useSiteTheme(): Theme {
  return useSyncExternalStore(
    (onChange) => {
      const observer = new MutationObserver(onChange);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      return () => observer.disconnect();
    },
    () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'),
    () => 'light',
  );
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Replaces whatever building layer the style ships with by one extruded from
 * real heights, tinted for the theme, sitting under the labels so street and
 * place names always stay readable.
 */
function addBuildings(map: MlMap, theme: Theme) {
  const style = map.getStyle() as StyleSpecification | undefined;
  if (!style) return;
  for (const layer of style.layers) {
    if (layer.type === 'fill-extrusion') map.removeLayer(layer.id);
  }
  const source = Object.entries(style.sources).find(([, s]) => s.type === 'vector')?.[0];
  if (!source) return;
  const firstSymbol = map.getStyle().layers.find((l) => l.type === 'symbol')?.id;
  const c = BUILDING[theme];
  map.addLayer(
    {
      id: 'ev-buildings-3d',
      type: 'fill-extrusion',
      source,
      'source-layer': 'building',
      minzoom: BUILDINGS_MIN_ZOOM,
      filter: ['!=', ['get', 'hide_3d'], true],
      paint: {
        'fill-extrusion-color': [
          'interpolate',
          ['linear'],
          ['coalesce', ['get', 'render_height'], 8],
          0,
          c.low,
          40,
          c.mid,
          150,
          c.high,
        ],
        // Buildings grow out of the ground as you zoom in instead of popping.
        'fill-extrusion-height': [
          'interpolate',
          ['linear'],
          ['zoom'],
          BUILDINGS_MIN_ZOOM,
          0,
          BUILDINGS_MIN_ZOOM + 1,
          ['coalesce', ['get', 'render_height'], 8],
        ],
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
        'fill-extrusion-opacity': c.opacity,
        'fill-extrusion-vertical-gradient': true,
      },
    },
    firstSymbol,
  );
}

/** Night palette, lifted well off black so streets, blocks and water stay readable. */
const NIGHT = {
  land: '#1d2b27',
  landuse: '#22322d',
  park: '#1f3b2e',
  water: '#173f4a',
  road: '#3a524a',
  major: '#5f8274',
  label: '#c9dbd2',
  halo: '#101a17',
} as const;

/**
 * The stock dark style is near-black. Recolour it by layer kind rather than by
 * exact ids, so a different dark style URL is lifted the same way.
 */
function liftDarkStyle(map: MlMap) {
  const style = map.getStyle() as StyleSpecification | undefined;
  if (!style) return;
  const set = (id: string, prop: string, value: unknown) => {
    try {
      map.setPaintProperty(id, prop, value);
    } catch {
      // A property the layer does not take: leave it.
    }
  };
  for (const layer of style.layers) {
    const id = layer.id;
    const name = `${id} ${'source-layer' in layer ? (layer['source-layer'] ?? '') : ''}`.toLowerCase();
    if (layer.type === 'background') {
      set(id, 'background-color', NIGHT.land);
    } else if (layer.type === 'fill') {
      if (/water|ocean|lake|river/.test(name)) set(id, 'fill-color', NIGHT.water);
      else if (/park|wood|forest|grass|landcover|green/.test(name)) set(id, 'fill-color', NIGHT.park);
      else if (/building/.test(name)) set(id, 'fill-color', NIGHT.landuse);
      else if (/landuse|residential|aeroway/.test(name)) set(id, 'fill-color', NIGHT.landuse);
    } else if (layer.type === 'line') {
      if (/waterway|river|stream/.test(name)) set(id, 'line-color', NIGHT.water);
      else if (/motorway|trunk|primary|highway_major/.test(name)) set(id, 'line-color', NIGHT.major);
      else if (/road|street|highway|transportation|bridge|tunnel|path|track/.test(name))
        set(id, 'line-color', NIGHT.road);
    } else if (layer.type === 'symbol') {
      set(id, 'text-color', NIGHT.label);
      set(id, 'text-halo-color', NIGHT.halo);
    }
  }
}

/** Sky, horizon haze and a soft key light, so the tilted view has depth. */
function addAtmosphere(map: MlMap, theme: Theme) {
  const s = SKY[theme];
  try {
    map.setSky({
      'sky-color': s.sky,
      'horizon-color': s.horizon,
      'fog-color': s.fog,
      'sky-horizon-blend': 0.6,
      'horizon-fog-blend': 0.7,
      'fog-ground-blend': 0.85,
    });
  } catch {
    // An older renderer without sky support just shows the plain background.
  }
  map.setLight({
    anchor: 'viewport',
    color: '#ffffff',
    intensity: theme === 'dark' ? 0.36 : 0.4,
    position: [1.4, 200, 35],
  });
}

const ROUTE_SOURCE = 'ev-route';

/** The route on our own map: a glow, a white casing, then each stretch coloured by traffic. */
function drawRoute(map: MlMap, route: DrivingRoute | null | undefined) {
  for (const id of ['ev-route-glow', 'ev-route-casing', 'ev-route-line']) {
    if (map.getLayer(id)) map.removeLayer(id);
  }
  if (map.getSource(ROUTE_SOURCE)) map.removeSource(ROUTE_SOURCE);
  if (!route || route.points.length < 2) return;

  const all = route.points.map(([lat, lng]) => [lng, lat] as [number, number]);
  const spans = route.traffic.length
    ? route.traffic
    : [{ start: 0, end: all.length - 1, speed: 'NORMAL' as const }];

  map.addSource(ROUTE_SOURCE, {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', properties: { kind: 'whole' }, geometry: { type: 'LineString', coordinates: all } },
        ...spans.map((span) => ({
          type: 'Feature' as const,
          properties: { kind: 'span', color: TRAFFIC_COLOR[span.speed] },
          geometry: { type: 'LineString' as const, coordinates: all.slice(span.start, span.end + 1) },
        })),
      ],
    },
  });
  const round = { 'line-cap': 'round', 'line-join': 'round' } as const;
  map.addLayer({
    id: 'ev-route-glow',
    type: 'line',
    source: ROUTE_SOURCE,
    filter: ['==', ['get', 'kind'], 'whole'],
    layout: round,
    paint: { 'line-color': '#34d399', 'line-width': 18, 'line-opacity': 0.25, 'line-blur': 6 },
  });
  map.addLayer({
    id: 'ev-route-casing',
    type: 'line',
    source: ROUTE_SOURCE,
    filter: ['==', ['get', 'kind'], 'whole'],
    layout: round,
    paint: { 'line-color': '#ffffff', 'line-width': 10, 'line-opacity': 0.95 },
  });
  map.addLayer({
    id: 'ev-route-line',
    type: 'line',
    source: ROUTE_SOURCE,
    filter: ['==', ['get', 'kind'], 'span'],
    layout: round,
    paint: { 'line-color': ['get', 'color'], 'line-width': 6.5 },
  });
}

function boundsOf(points: Array<[number, number]>): LngLatBoundsLike {
  const b = new maplibregl.LngLatBounds();
  for (const [lng, lat] of points) b.extend([lng, lat]);
  return b;
}

export function HeroMap({
  stations,
  selectedId,
  onSelect,
  onViewChange,
  origin,
  fitNonce,
  onReady,
  route,
  className,
}: HeroMapProps) {
  const { d } = useI18n();
  const theme = useSiteTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MlMap | null>(null);

  // Latest props for handlers that are bound once.
  const stationsRef = useRef(stations);
  const selectedRef = useRef(selectedId);
  const onSelectRef = useRef(onSelect);
  const onViewRef = useRef(onViewChange);
  const routeRef = useRef(route);
  const themeRef = useRef(theme);
  const markersRef = useRef(new Map<string, Marker>());
  const renderRef = useRef<() => void>(() => {});

  useEffect(() => {
    stationsRef.current = stations;
    selectedRef.current = selectedId;
    onSelectRef.current = onSelect;
    onViewRef.current = onViewChange;
    routeRef.current = route;
  });

  // ---- Create the map once ------------------------------------------------
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const reduced = prefersReducedMotion();
    const m = new maplibregl.Map({
      container,
      style: STYLE_URL[themeRef.current],
      center: [publicEnv.defaultCenter.lng, publicEnv.defaultCenter.lat],
      zoom: publicEnv.defaultZoom,
      pitch: reduced ? 0 : TILT_PITCH,
      bearing: reduced ? 0 : TILT_BEARING,
      minZoom: 4,
      maxZoom: 19,
      maxPitch: 75,
      attributionControl: { compact: true },
      // Smooth, continuous zoom; touch rotate and two-finger tilt stay on.
      dragRotate: true,
      touchPitch: true,
      fadeDuration: 150,
    });
    m.touchZoomRotate.enableRotation();

    // Re-applied after every style load, including theme switches.
    const onStyle = () => {
      if (themeRef.current === 'dark') liftDarkStyle(m);
      addBuildings(m, themeRef.current);
      addAtmosphere(m, themeRef.current);
      drawRoute(m, routeRef.current);
    };
    m.on('style.load', onStyle);

    // A click on empty map closes the station that was open. Clicks on a pin
    // or cluster land on their own DOM and are skipped here.
    m.on('click', (e) => {
      const target = e.originalEvent.target as HTMLElement | null;
      if (target?.closest('.ev-pin, .ev-cluster')) return;
      onSelectRef.current(null);
    });

    const report = () => {
      const b = m.getBounds();
      onViewRef.current?.({ south: b.getSouth(), west: b.getWest(), north: b.getNorth(), east: b.getEast() });
    };
    m.on('moveend', report);
    m.once('load', report);

    // The hero changes size on its own (not only with the window).
    let frame = 0;
    const observer = new ResizeObserver(() => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        m.resize();
      });
    });
    observer.observe(container);

    setMap(m);
    const markers = markersRef.current;
    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
      for (const mk of markers.values()) mk.remove();
      markers.clear();
      m.remove();
      setMap(null);
    };
  }, []);

  // ---- Theme switch: swap the style; buildings and route follow on style.load
  useEffect(() => {
    if (!map || themeRef.current === theme) return;
    themeRef.current = theme;
    map.setStyle(STYLE_URL[theme]);
  }, [map, theme]);

  // ---- Hand the controls to the page --------------------------------------
  useEffect(() => {
    if (!map) return;
    onReady?.({
      zoomIn: () => map.zoomIn({ duration: 300 }),
      zoomOut: () => map.zoomOut({ duration: 300 }),
      toggleTilt: () => {
        const flat = map.getPitch() < 10;
        map.easeTo({
          pitch: flat ? TILT_PITCH : 0,
          bearing: flat ? TILT_BEARING : 0,
          duration: 700,
        });
        return flat ? '3d' : '2d';
      },
      resetNorth: () => map.easeTo({ bearing: 0, duration: 500 }),
    });
  }, [map, onReady]);

  // ---- Station markers -----------------------------------------------------
  useEffect(() => {
    if (!map) return;
    const markers = markersRef.current;

    const applySelection = () => {
      const wanted = selectedRef.current;
      for (const [key, mk] of markers) {
        const el = mk.getElement();
        const isSelected = wanted !== null && key.split(':')[1]!.split(',').includes(wanted);
        el.classList.toggle('is-selected', isSelected);
        el.style.zIndex = isSelected ? '9' : key.startsWith('c:') ? '4' : '1';
      }
    };

    const render = () => {
      const zoom = map.getZoom();
      const { clientWidth: w, clientHeight: h } = map.getContainer();
      const wantedId = selectedRef.current;

      // Project to screen space: with a tilted camera that is the only measure
      // of "close together" that matches what the driver sees.
      const projected: Array<{ station: MapStation; x: number; y: number }> = [];
      for (const station of stationsRef.current) {
        const p = map.project([station.lng, station.lat]);
        if (p.x < -VIEWPORT_PAD_PX || p.y < -VIEWPORT_PAD_PX || p.x > w + VIEWPORT_PAD_PX || p.y > h + VIEWPORT_PAD_PX) {
          continue;
        }
        projected.push({ station, x: p.x, y: p.y });
      }

      const groups: Array<typeof projected> = [];
      const visited = new Set<string>();
      for (let i = 0; i < projected.length; i++) {
        const item = projected[i]!;
        if (visited.has(item.station.id)) continue;
        const g = [item];
        visited.add(item.station.id);
        for (let j = i + 1; j < projected.length; j++) {
          const other = projected[j]!;
          if (visited.has(other.station.id)) continue;
          if (Math.hypot(item.x - other.x, item.y - other.y) < CLUSTER_PX) {
            g.push(other);
            visited.add(other.station.id);
          }
        }
        groups.push(g);
      }

      const next = new Map<string, Entry>();
      for (const g of groups) {
        if (g.length === 1) {
          const { station } = g[0]!;
          next.set(`s:${station.id}:${station.availability}:${socOf(station) ?? (station.charging ? "c" : "")}`, {
            lat: station.lat,
            lng: station.lng,
            station,
            count: 1,
            tone: station.availability,
          });
        } else if (zoom >= SELECTED_ZOOM - 0.5) {
          // At street level, fan co-located stations out so each gets its own pin.
          const count = g.length;
          const cx = g.reduce((sum, it) => sum + it.x, 0) / count;
          const cy = g.reduce((sum, it) => sum + it.y, 0) / count;
          const radius = count === 2 ? 20 : 26;
          g.forEach((it, idx) => {
            const angle = count === 2 ? (idx === 0 ? Math.PI : 0) : (2 * Math.PI * idx) / count - Math.PI / 2;
            const pos = map.unproject([cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]);
            next.set(`s:${it.station.id}:${it.station.availability}:${socOf(it.station) ?? (it.station.charging ? "c" : "")}`, {
              lat: pos.lat,
              lng: pos.lng,
              station: it.station,
              count: 1,
              tone: it.station.availability,
            });
          });
        } else {
          const members = g.map((it) => it.station);
          const tone = clusterTone(members);
          const first = members[0]!;
          next.set(`c:${members.map((s) => s.id).sort().join(',')}:${tone}`, {
            lat: first.lat,
            lng: first.lng,
            members,
            count: g.length,
            tone,
          });
        }
      }

      for (const [key, mk] of markers) {
        if (next.has(key)) continue;
        mk.remove();
        markers.delete(key);
      }

      for (const [key, entry] of next) {
        const existing = markers.get(key);
        if (existing) {
          existing.setLngLat([entry.lng, entry.lat]);
          continue;
        }

        if (entry.station) {
          const station = entry.station;
          const el = pinElement(station, entry.tone);
          el.addEventListener('click', (ev) => {
            ev.stopPropagation();
            onSelectRef.current(station.id);
          });
          const mk = new maplibregl.Marker({ element: el, anchor: 'bottom' })
            .setLngLat([entry.lng, entry.lat])
            .addTo(map);
          if (station.id === wantedId) el.classList.add('is-selected');
          markers.set(key, mk);
        } else if (entry.members?.length) {
          const members = entry.members;
          const el = clusterElement(entry.count, entry.tone, `${entry.count} цэнэглэх станц`);
          el.addEventListener('click', (ev) => {
            ev.stopPropagation();
            // Zoom into the bubble and open its best station; a second click cycles.
            const current = selectedRef.current;
            const idx = members.findIndex((s) => s.id === current);
            const target =
              idx >= 0
                ? members[(idx + 1) % members.length]
                : members.find((s) => s.availability === 'available') || members[0];
            map.flyTo({
              center: [entry.lng, entry.lat],
              zoom: Math.min(map.getMaxZoom(), Math.max(map.getZoom() + 2, SELECTED_ZOOM)),
              duration: 900,
              essential: true,
            });
            if (target) onSelectRef.current(target.id);
          });
          const mk = new maplibregl.Marker({ element: el, anchor: 'center' })
            .setLngLat([entry.lng, entry.lat])
            .addTo(map);
          markers.set(key, mk);
        }
      }
      applySelection();
    };
    renderRef.current = render;

    // Rebuilt once a gesture settles, never per frame: during a move the
    // library repositions the existing nodes itself.
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        render();
      });
    };
    map.on('moveend', schedule);
    map.on('resize', schedule);
    if (map.loaded()) schedule();
    else map.once('load', schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      map.off('moveend', schedule);
      map.off('resize', schedule);
    };
  }, [map]);

  useEffect(() => {
    renderRef.current();
  }, [stations, selectedId]);

  // ---- Frame the whole result set: on load, on a filter change, on demand ---
  const signature = stations.map((s) => s.id).join('|');
  const firstFit = useRef(true);
  const lastNonce = useRef(fitNonce);
  useEffect(() => {
    if (!map || !signature) return;
    // A station the visitor just picked owns the view; refitting would fight it.
    if (selectedRef.current !== null) return;
    const coords = stationsRef.current.map((s) => [s.lng, s.lat] as [number, number]);
    const asked = firstFit.current || lastNonce.current !== fitNonce;
    firstFit.current = false;
    lastNonce.current = fitNonce;
    if (!asked) {
      const view = map.getBounds();
      if (coords.some((c) => view.contains(c))) return;
    }
    if (coords.length === 1) {
      map.easeTo({ center: coords[0]!, zoom: Math.max(map.getZoom(), 14), duration: 700 });
      return;
    }
    // Clear of the search bar on top and, from `sm` up, the 320px station list.
    const wide = map.getContainer().clientWidth >= 640;
    map.fitBounds(boundsOf(coords), {
      padding: {
        top: CHROME_TOP_PX,
        left: 48,
        right: wide ? 360 : 48,
        bottom: wide ? 60 : CHROME_BOTTOM_PX / 2,
      },
      maxZoom: MAX_FIT_ZOOM,
      pitch: map.getPitch(),
      bearing: map.getBearing(),
      duration: 900,
    });
  }, [map, signature, fitNonce]);

  // ---- Fly to the focused station, swooping down into the 3D street view ---
  const selected = stations.find((s) => s.id === selectedId);
  const selLat = selected?.lat;
  const selLng = selected?.lng;
  useEffect(() => {
    if (!map || selLat === undefined || selLng === undefined) return;
    const reduced = prefersReducedMotion();
    map.flyTo({
      center: [selLng, selLat],
      zoom: Math.max(map.getZoom(), SELECTED_ZOOM),
      pitch: reduced || map.getPitch() < 10 ? map.getPitch() : FOCUS_PITCH,
      padding: { top: CHROME_TOP_PX, bottom: CHROME_BOTTOM_PX, left: 28, right: 28 },
      duration: reduced ? 0 : 1100,
      curve: 1.3,
      essential: true,
    });
  }, [map, selLat, selLng]);

  // ---- The visitor's position ------------------------------------------------
  const oLat = origin?.lat;
  const oLng = origin?.lng;
  useEffect(() => {
    if (!map || oLat === undefined || oLng === undefined) return;
    const mk = new maplibregl.Marker({ element: userElement() }).setLngLat([oLng, oLat]).addTo(map);
    mk.getElement().style.zIndex = '8';
    map.flyTo({ center: [oLng, oLat], zoom: Math.max(map.getZoom(), 13), duration: 900 });
    return () => {
      mk.remove();
    };
  }, [map, oLat, oLng]);

  // ---- Driving route -----------------------------------------------------------
  useEffect(() => {
    if (!map) return;
    const apply = () => {
      drawRoute(map, route);
      if (route && route.points.length >= 2) {
        map.fitBounds(boundsOf(route.points.map(([lat, lng]) => [lng, lat] as [number, number])), {
          padding: { top: CHROME_TOP_PX + 20, bottom: CHROME_BOTTOM_PX, left: 40, right: 40 },
          maxZoom: 16,
          pitch: map.getPitch(),
          duration: 1000,
        });
      }
    };
    if (map.isStyleLoaded()) apply();
    else map.once('style.load', apply);
  }, [map, route]);

  return <div ref={containerRef} className={className} aria-label={d.stations.mapAria} role="region" />;
}

