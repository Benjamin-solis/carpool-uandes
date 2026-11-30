import type { LatLngTuple } from "leaflet";

/** Dirección candidata para la salida del viaje. */
export type Place = { label: string; detail: string; point: LatLngTuple };

/**
 * Búsqueda de direcciones con Photon (OpenStreetMap): sin API key ni tarjeta.
 * Es un servidor público, así que se espera un poco entre teclas, se pide una
 * sola vez por texto y se recuerda el resultado en el navegador.
 */
// v2: las predicciones guardadas traían subtítulos largos y repetidos.
const CACHE_KEY = "carpool-uandes-direcciones-v2";
const CACHE_TTL = 24 * 60 * 60 * 1000;
const CACHE_MAX = 40;

/** Gran Santiago: sesga y filtra la búsqueda a la ciudad. */
const BBOX = "-70.82,-33.68,-70.40,-33.22";

type PhotonFeature = {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    name?: string;
    street?: string;
    housenumber?: string;
    district?: string;
    city?: string;
    state?: string;
    countrycode?: string;
  };
};

type Cached = { at: number; places: Place[] };

function readCache(): Record<string, Cached> {
  if (typeof window === "undefined") return {};
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(CACHE_KEY) ?? "{}",
    );
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, Cached>)
      : {};
  } catch {
    return {};
  }
}

function writeCache(key: string, places: Place[]) {
  if (typeof window === "undefined") return;
  const cache = readCache();
  cache[key] = { at: Date.now(), places };

  const recent = Object.entries(cache)
    .sort((a, b) => b[1].at - a[1].at)
    .slice(0, CACHE_MAX);

  try {
    window.localStorage.setItem(
      CACHE_KEY,
      JSON.stringify(Object.fromEntries(recent)),
    );
  } catch {
    // Sin espacio: se vuelve a pedir la próxima vez.
  }
}

function title(feature: PhotonFeature) {
  const { name, street, housenumber } = feature.properties ?? {};
  const address = [street, housenumber].filter(Boolean).join(" ");
  const clean = name?.trim();

  if (!clean) return address || "Punto en el mapa";
  if (!address) return clean;
  if (clean.toLowerCase() === (street ?? "").toLowerCase()) return address;
  return `${clean} · ${address}`;
}

function subtitle(feature: PhotonFeature) {
  const { district, city, state } = feature.properties ?? {};
  // La comuna basta para distinguir dos calles con el mismo nombre.
  return (district ?? city ?? state ?? "").trim();
}

async function ask(query: string, bounded: boolean): Promise<Place[]> {
  const params = new URLSearchParams({
    q: query,
    limit: "8",
    lat: "-33.42",
    lon: "-70.55",
  });
  if (bounded) params.set("bbox", BBOX);

  const response = await fetch(`https://photon.komoot.io/api/?${params}`);
  if (!response.ok) throw new Error(`Photon ${response.status}`);

  const data = (await response.json()) as { features?: PhotonFeature[] };
  const seen = new Set<string>();
  const places: Place[] = [];

  for (const feature of data.features ?? []) {
    const coordinates = feature.geometry?.coordinates;
    const country = feature.properties?.countrycode;
    if (!coordinates || country !== "CL") continue;

    const [lon, lat] = coordinates;
    const place: Place = {
      label: title(feature),
      detail: subtitle(feature),
      point: [lat, lon],
    };
    // Una sugerencia por dirección: Photon repite el mismo lugar.
    if (seen.has(place.label)) continue;

    seen.add(place.label);
    places.push(place);
  }

  return places.slice(0, 6);
}

/** Predicciones para lo que va escribiendo el conductor. */
export async function searchPlaces(query: string): Promise<Place[]> {
  const text = query.trim();
  if (text.length < 3) return [];

  const key = text.toLowerCase();
  const cached = readCache()[key];
  if (cached && Date.now() - cached.at < CACHE_TTL) return cached.places;

  // Primero dentro del Gran Santiago; si no hay nada, en todo Chile.
  const places = await ask(text, true).then((found) =>
    found.length ? found : ask(text, false),
  );

  writeCache(key, places);
  return places;
}
