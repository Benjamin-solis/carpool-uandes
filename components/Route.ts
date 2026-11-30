import type { LatLngTuple } from "leaflet";

/** Ruta de referencia Los Dominicos → UAndes (puntos aproximados por Apoquindo). */
export const ROUTE: LatLngTuple[] = [
  [-33.40795, -70.53975],
  [-33.4062, -70.5339],
  [-33.4049, -70.5278],
  [-33.4044, -70.5215],
  [-33.4032, -70.515],
  [-33.403, -70.5099],
];

/** Entrada de la UAndes, destino fijo de todos los viajes. */
export const CAMPUS = ROUTE[ROUTE.length - 1];

/** Tramo de la ruta con el nombre real de la calle (viene del ruteo). */
export type Street = { name: string; from: number; to: number };

export type Leg = { points: LatLngTuple[]; meters: number; streets: Street[] };

/**
 * El OSRM público limita a ~1 petición por segundo y no garantiza nada, así que
 * cada trazado se recuerda unas horas en el navegador y se reintenta una vez.
 */
// v2: los trazados guardados antes no traen nombres de calle.
const CACHE_KEY = "carpool-uandes-rutas-v2";
const CACHE_TTL = 6 * 60 * 60 * 1000;
const CACHE_MAX = 30;

type CachedLeg = { at: number; leg: Leg };

function readCache(): Record<string, CachedLeg> {
  if (typeof window === "undefined") return {};
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(CACHE_KEY) ?? "{}",
    );
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, CachedLeg>)
      : {};
  } catch {
    return {};
  }
}

function writeCache(key: string, leg: Leg) {
  if (typeof window === "undefined") return;
  const cache = readCache();
  cache[key] = { at: Date.now(), leg };

  const recent = Object.entries(cache)
    .sort((a, b) => b[1].at - a[1].at)
    .slice(0, CACHE_MAX);

  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(recent)));
  } catch {
    // Sin espacio: da lo mismo, se vuelve a pedir la próxima vez.
  }
}

type OsrmResponse = {
  routes?: {
    distance: number;
    geometry: { coordinates: [number, number][] };
    legs?: { steps?: { name: string; distance: number }[] }[];
  }[];
};

/**
 * Trazado real por calles entre dos puntos, con el OSRM público: sin API key.
 * Es un servidor de demostración, suficiente para el prototipo.
 */
export async function streetRoute(
  from: LatLngTuple,
  to: LatLngTuple = CAMPUS,
): Promise<Leg> {
  // Cuatro decimales: mover la salida unos metros reusa el mismo trazado.
  const key = `${from[0].toFixed(4)},${from[1].toFixed(4)}|${to[0].toFixed(4)},${to[1].toFixed(4)}`;
  const cached = readCache()[key];
  if (cached && Date.now() - cached.at < CACHE_TTL) return cached.leg;

  const coordinates = `${from[1]},${from[0]};${to[1]},${to[0]}`;
  const url = `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson&steps=true&alternatives=false`;

  async function ask(): Promise<OsrmResponse> {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`OSRM ${response.status}`);
    return (await response.json()) as OsrmResponse;
  }

  let data: OsrmResponse;
  try {
    data = await ask();
  } catch {
    // Un segundo intento: el servidor de demostración se cae a ratos.
    await new Promise((resolve) => setTimeout(resolve, 700));
    data = await ask();
  }

  const route = data.routes?.[0];
  const points = route?.geometry.coordinates ?? [];
  if (!route || points.length < 2) throw new Error("Sin ruta");

  const leg: Leg = {
    points: points.map(([lng, lat]) => [lat, lng] as LatLngTuple),
    meters: Math.round(route.distance),
    streets: streetsFrom(route),
  };
  writeCache(key, leg);
  return leg;
}

/** Nombres de calle por tramo, acumulando la distancia de cada paso. */
function streetsFrom(route: {
  distance: number;
  legs?: { steps?: { name: string; distance: number }[] }[];
}): Street[] {
  const steps = route.legs?.flatMap((leg) => leg.steps ?? []) ?? [];
  const total = steps.reduce((sum, step) => sum + step.distance, 0) || route.distance;
  if (!total) return [];

  const streets: Street[] = [];
  let travelled = 0;

  for (const step of steps) {
    const name = step.name?.trim();
    if (name) {
      streets.push({
        name,
        from: travelled / total,
        to: (travelled + step.distance) / total,
      });
    }
    travelled += step.distance;
  }

  return streets;
}

/** Calle real del trazado en una fracción de su largo (0–1). */
export function streetAt(leg: Leg | null, ratio: number) {
  const streets = leg?.streets ?? [];
  if (!streets.length) return null;
  const found = streets.find((street) => ratio >= street.from && ratio <= street.to);
  return (found ?? streets[streets.length - 1]).name;
}

/** Distancia en formato chileno: 2,9 km. */
export function km(meters: number) {
  return `${(meters / 1000).toFixed(1).replace(".", ",")} km`;
}

/** Largo del trazado en metros; si el ruteo no llegó queda el de referencia. */
export const REFERENCE_METERS = 3100;

export function routeMeters(leg: Leg | null) {
  return leg?.meters ?? REFERENCE_METERS;
}

/**
 * Minutos urbanos del prototipo: ~21 km/h, la velocidad media real de la ruta
 * Los Dominicos → UAndes (3,1 km en 9 minutos). Sirve para bajar la hora de
 * recogida mientras el auto se acerca.
 */
export function minutesForDistance(meters: number) {
  return Math.max(0, Math.ceil((Math.max(0, meters) / 1000) * 2.9));
}
