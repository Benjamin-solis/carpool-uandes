"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MapPin } from "@/components/Icons";

export type Fix = { lat: number; lng: number; accuracy: number };

export type GeoStatus =
  | "apagado"
  | "pidiendo"
  | "activo"
  | "sin_permiso"
  | "no_soportado"
  | "error";

/** GPS del navegador: se activa a mano y se apaga al salir de la pantalla. */
export function useGeolocation() {
  const [status, setStatus] = useState<GeoStatus>("apagado");
  const [fix, setFix] = useState<Fix | null>(null);
  const watch = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (watch.current !== null) {
      navigator.geolocation.clearWatch(watch.current);
      watch.current = null;
    }
    setStatus("apagado");
    setFix(null);
  }, []);

  const start = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setStatus("no_soportado");
      return;
    }
    if (watch.current !== null) return;

    setStatus("pidiendo");
    watch.current = navigator.geolocation.watchPosition(
      (position) => {
        setFix({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
        setStatus("activo");
      },
      (error) => {
        watch.current = null;
        setStatus(error.code === error.PERMISSION_DENIED ? "sin_permiso" : "error");
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 },
    );
  }, []);

  useEffect(
    () => () => {
      if (watch.current !== null) navigator.geolocation.clearWatch(watch.current);
    },
    [],
  );

  return { status, fix, start, stop };
}

const COPY: Record<GeoStatus, { title: string; detail: string }> = {
  apagado: {
    title: "Ubicación desactivada",
    detail: "Solo se usa mientras tú la prendes; no queda guardada.",
  },
  pidiendo: {
    title: "Pidiendo permiso",
    detail: "Acepta el permiso de ubicación en el navegador.",
  },
  activo: {
    title: "Ubicación activa",
    detail: "Tu punto azul se mueve en el mapa en tiempo real.",
  },
  sin_permiso: {
    title: "Ubicación bloqueada",
    detail: "Habilítala en el candado del navegador y vuelve a intentar.",
  },
  no_soportado: {
    title: "Sin GPS disponible",
    detail: "Este navegador no entrega ubicación.",
  },
  error: {
    title: "No pudimos ubicarte",
    detail: "Revisa que el GPS esté encendido y vuelve a intentar.",
  },
};

type LocationRowProps = {
  status: GeoStatus;
  fix: Fix | null;
  start: () => void;
  stop: () => void;
  /** Por qué le sirve a este rol. */
  hint: string;
};

export function LocationRow({ status, fix, start, stop, hint }: LocationRowProps) {
  const copy = COPY[status];
  const active = status === "activo";
  const asking = status === "pidiendo";

  return (
    <section className="mt-3 flex items-center gap-3 rounded-2xl border border-line p-3.5">
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
          active ? "bg-mint-soft text-mint-ink" : "bg-sand text-muted"
        }`}
      >
        <MapPin className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-semibold text-navy">{copy.title}</p>
        <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
          {active && fix
            ? `Precisión ±${Math.round(fix.accuracy)} m · ${hint}`
            : status === "apagado"
              ? hint
              : copy.detail}
        </p>
      </div>
      {status !== "no_soportado" && (
        <button
          onClick={active || asking ? stop : start}
          className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[10.5px] font-semibold transition ${
            active || asking
              ? "bg-sand text-navy hover:bg-line"
              : "bg-navy text-white hover:bg-navy-2"
          }`}
        >
          {active ? "Apagar" : asking ? "Cancelar" : "Activar"}
        </button>
      )}
    </section>
  );
}
