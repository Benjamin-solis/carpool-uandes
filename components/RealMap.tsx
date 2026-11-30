"use client";

import { useEffect, useRef } from "react";
import L, {
  type Circle,
  type LatLngTuple,
  type Map as LeafletMap,
  type Marker,
} from "leaflet";
import "leaflet/dist/leaflet.css";
import { ROUTE } from "@/components/Route";
import { DEFAULT_VEHICLE, vehicleSvg, type VehicleId } from "@/components/Vehicles";

export type MapFix = { lat: number; lng: number; accuracy: number };

type RealMapProps = {
  /** Trazado a dibujar. Por defecto, la ruta de referencia a la UAndes. */
  route?: LatLngTuple[];
  /** 0 = inicio del trazado, 1 = llegada. Posición del auto. */
  progress?: number;
  /** Posición real del alumno, si activó la ubicación. */
  user?: MapFix | null;
  /** Punto de subida elegido sobre el trazado (0–1). */
  pickup?: number;
  /** Si se pasa, tocar el mapa devuelve la fracción y el punto tocado. */
  onTap?: (ratio: number, point: LatLngTuple) => void;
  /** El auto solo tiene sentido con un viaje en curso. */
  showCar?: boolean;
  /** Auto del conductor: el marcador se dibuja con su silueta. */
  vehicle?: VehicleId;
};

function distance(a: LatLngTuple, b: LatLngTuple) {
  const scale = Math.cos((((a[0] + b[0]) / 2) * Math.PI) / 180);
  return Math.hypot(b[0] - a[0], (b[1] - a[1]) * scale);
}

/** Fracción del trazado más cercana a un punto tocado en el mapa. */
function ratioAt(route: LatLngTuple[], lat: number, lng: number) {
  const scale = Math.cos((lat * Math.PI) / 180);
  const lengths = route.slice(1).map((point, index) => distance(route[index], point));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  let travelled = 0;
  let best = { gap: Infinity, ratio: 0 };

  for (let index = 0; index < lengths.length; index += 1) {
    const [a, b] = [route[index], route[index + 1]];
    const ax = a[1] * scale;
    const ay = a[0];
    const bx = b[1] * scale;
    const by = b[0];
    const px = lng * scale;
    const py = lat;
    const segment = Math.hypot(bx - ax, by - ay) || 1e-9;
    const step = Math.min(
      1,
      Math.max(0, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / (segment * segment)),
    );
    const gap = Math.hypot(px - (ax + step * (bx - ax)), py - (ay + step * (by - ay)));

    if (gap < best.gap) {
      best = { gap, ratio: (travelled + step * lengths[index]) / total };
    }
    travelled += lengths[index];
  }

  return best.ratio;
}

/** Zoom según el error del GPS: de cerca solo cuando la lectura es precisa. */
function zoomFor(accuracy: number) {
  if (accuracy <= 60) return 16;
  if (accuracy <= 150) return 15;
  if (accuracy <= 500) return 14;
  if (accuracy <= 2000) return 13;
  return 12;
}

/** Punto del trazado a una fracción de su largo total. */
function pointAt(route: LatLngTuple[], ratio: number): LatLngTuple {
  const lengths = route.slice(1).map((point, index) => distance(route[index], point));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  let left = total * Math.min(1, Math.max(0, ratio));

  for (let index = 0; index < lengths.length; index += 1) {
    if (left <= lengths[index]) {
      const step = lengths[index] === 0 ? 0 : left / lengths[index];
      return [
        route[index][0] + (route[index + 1][0] - route[index][0]) * step,
        route[index][1] + (route[index + 1][1] - route[index][1]) * step,
      ];
    }
    left -= lengths[index];
  }

  return route[route.length - 1];
}

function dot(fill: string, ring: string, size: number) {
  return L.divIcon({
    className: "",
    html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:9999px;background:${fill};border:2.5px solid ${ring};box-shadow:0 2px 6px rgba(11,31,58,0.35)"></span>`,
    iconSize: [size + 5, size + 5],
    iconAnchor: [(size + 5) / 2, (size + 5) / 2],
  });
}

const PICK_ICON = L.divIcon({
  className: "",
  html: `<span style="display:block;width:24px;height:24px;border-radius:9999px;background:rgba(0,179,155,0.2)"><span style="display:block;width:11px;height:11px;margin:6.5px;border-radius:9999px;background:#fff;border:3px solid #00b39b"></span></span>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

/** El auto del viaje: un icono con volumen dentro de una placa blanca. */
function carIcon(vehicle: VehicleId) {
  return L.divIcon({
    className: "",
    html: `<span style="display:flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:9999px;background:#ffffff;border:2px solid #0b1f3a;box-shadow:0 5px 14px rgba(11,31,58,0.32)">${vehicleSvg(vehicle, 38)}</span>`,
    iconSize: [46, 46],
    iconAnchor: [23, 23],
  });
}

export function RealMap({
  route,
  progress = 0,
  user = null,
  pickup,
  onTap,
  showCar = true,
  vehicle = DEFAULT_VEHICLE,
}: RealMapProps) {
  const holder = useRef<HTMLDivElement | null>(null);
  const map = useRef<LeafletMap | null>(null);
  const car = useRef<Marker | null>(null);
  const pickupMarker = useRef<Marker | null>(null);
  const userMarker = useRef<Marker | null>(null);
  const userCircle = useRef<Circle | null>(null);
  const centered = useRef(false);


  const line = route ?? ROUTE;
  const lineRef = useRef(line);
  const tapRef = useRef(onTap);

  useEffect(() => {
    lineRef.current = line;
  }, [line]);

  useEffect(() => {
    tapRef.current = onTap;
  }, [onTap]);

  useEffect(() => {
    if (!holder.current) return;

    const instance = L.map(holder.current, {
      zoomControl: false,
      scrollWheelZoom: false,
      attributionControl: true,
    });
    instance.attributionControl.setPrefix(false);

    // Teselas estándar de OpenStreetMap: gratis y sin API key.
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap",
      maxZoom: 19,
    }).addTo(instance);

    if (showCar) {
      car.current = L.marker(ROUTE[0], { icon: carIcon(vehicle) }).addTo(
        instance,
      );
    }

    // Tocar el mapa devuelve el punto del trazado más cercano al dedo.
    instance.on("click", (event) => {
      const tap = tapRef.current;
      if (!tap) return;
      const point: LatLngTuple = [event.latlng.lat, event.latlng.lng];
      tap(ratioAt(lineRef.current, point[0], point[1]), point);
    });

    map.current = instance;
    // El contenedor cambia de alto al montar: Leaflet necesita recalcular.
    const resize = window.setTimeout(() => instance.invalidateSize(), 200);

    return () => {
      window.clearTimeout(resize);
      instance.remove();
      map.current = null;
      car.current = null;
      pickupMarker.current = null;
      userMarker.current = null;
      userCircle.current = null;
    };
  }, []);

  // Trazado, salida y llegada se redibujan cuando cambia la ruta.
  useEffect(() => {
    const instance = map.current;
    if (!instance) return;

    const shape = L.layerGroup().addTo(instance);
    L.polyline(line, { color: "#00b39b", weight: 14, opacity: 0.18 }).addTo(shape);
    L.polyline(line, { color: "#0b1f3a", weight: 3.5, opacity: 0.9 }).addTo(shape);

    L.marker(line[0], { icon: dot("#ffffff", "#0b1f3a", 9) })
      .addTo(shape)
      .bindTooltip("Salida");
    L.marker(line[line.length - 1], { icon: dot("#00b39b", "#ffffff", 11) })
      .addTo(shape)
      .bindTooltip("UAndes");

    // Encuadra cuando cambia el trazado. La hora y los asientos no lo cambian
    // (la ruta llega memoizada), así que mover eso no mueve el mapa.
    instance.fitBounds(L.latLngBounds(line), { padding: [26, 26] });

    return () => {
      shape.remove();
    };
  }, [line]);

  useEffect(() => {
    car.current?.setLatLng(pointAt(line, progress));
  }, [progress, line]);

  // Si el conductor cambia de auto, el marcador cambia de silueta.
  useEffect(() => {
    car.current?.setIcon(carIcon(vehicle));
  }, [vehicle]);

  // El cursor va por estilo: las clases de Leaflet le ganan a Tailwind.
  useEffect(() => {
    const instance = map.current;
    if (!instance) return;
    instance.getContainer().style.cursor = onTap ? "crosshair" : "";
  }, [onTap]);

  useEffect(() => {
    const instance = map.current;
    if (!instance || pickup === undefined) {
      pickupMarker.current?.remove();
      pickupMarker.current = null;
      return;
    }

    const position = pointAt(line, pickup);
    if (pickupMarker.current) {
      pickupMarker.current.setLatLng(position);
    } else {
      pickupMarker.current = L.marker(position, { icon: PICK_ICON })
        .addTo(instance)
        .bindTooltip("Aquí te subes");
    }
  }, [pickup, line]);

  useEffect(() => {
    const instance = map.current;
    if (!instance) return;

    if (!user) {
      userMarker.current?.remove();
      userCircle.current?.remove();
      userMarker.current = null;
      userCircle.current = null;
      centered.current = false;
      return;
    }

    const position: LatLngTuple = [user.lat, user.lng];

    if (!userMarker.current) {
      userMarker.current = L.marker(position, {
        icon: dot("#2f6df6", "#ffffff", 11),
      })
        .addTo(instance)
        .bindTooltip("Tú estás acá");
      userCircle.current = L.circle(position, {
        radius: user.accuracy,
        color: "#2f6df6",
        weight: 1,
        fillColor: "#2f6df6",
        fillOpacity: 0.08,
      }).addTo(instance);
    } else {
      userMarker.current.setLatLng(position);
      userCircle.current?.setLatLng(position).setRadius(user.accuracy);
    }

    // La primera lectura del navegador suele venir de wifi y errar por calles:
    // el mapa se da por centrado solo cuando la precisión es buena, y mientras
    // tanto el zoom se ajusta al error para no mostrar una calle equivocada.
    if (!centered.current) {
      instance.setView(position, zoomFor(user.accuracy));
      centered.current = user.accuracy <= 150;
    }
  }, [user]);

  return (
    // Clase fija: si React la reescribe, borra las que agrega Leaflet.
    <div
      ref={holder}
      className="h-full w-full isolate bg-[#eef2ee]"
      role="application"
      aria-label="Mapa del recorrido con tu ubicación"
    />
  );
}
