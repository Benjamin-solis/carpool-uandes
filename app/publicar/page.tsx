"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { LatLngTuple } from "leaflet";
import { searchPlaces, type Place } from "@/components/Geocode";
import { CAMPUS, ROUTE, km, streetRoute, type Leg } from "@/components/Route";
import { FEE_PER_SEAT, useRide } from "@/components/Ride";
import { useSession } from "@/components/Session";
import { VerifyGate } from "@/components/VerifyGate";
import {
  DEFAULT_VEHICLE,
  VEHICLES,
  vehicleOf,
  vehicleSvg,
  type Vehicle,
  type VehicleId,
} from "@/components/Vehicles";
import {
  ArrowRight,
  Car,
  Check,
  Clock,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Users,
  Wallet,
} from "@/components/Icons";

const DOCUMENTS = [{ label: "Licencia clase B", detail: "vence 03/2028" }];

// Leaflet toca `window`, así que el mapa solo existe en el navegador.
const RealMap = dynamic(
  () => import("@/components/RealMap").then((module) => module.RealMap),
  {
    ssr: false,
    loading: () => <div className="h-full w-full animate-pulse bg-sand" />,
  },
);


export default function PublicarPage() {
  const { verified } = useSession();
  const ride = useRide();
  const [origin, setOrigin] = useState<LatLngTuple>(ROUTE[0]);
  const [leg, setLeg] = useState<Leg | null>(null);
  const [legFrom, setLegFrom] = useState("");
  const [routing, setRouting] = useState<"calculando" | "lista" | "error">(
    "calculando",
  );
  const [depart, setDepart] = useState("07:30");
  const [seats, setSeats] = useState(3);
  const [vehicle, setVehicle] = useState<VehicleId>(DEFAULT_VEHICLE);
  const car = vehicleOf(vehicle);

  // Buscador de direcciones: escribe y elige de las predicciones.
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Place[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [busquedaFallida, setBusquedaFallida] = useState(false);

  const ready = seats > 0 && depart.length === 5;

  const originKey = `${origin[0].toFixed(5)},${origin[1].toFixed(5)}`;

  // Mientras el trazado sea de otra salida se muestra la salida nueva; la ruta
  // real reemplaza la línea en cuanto llega. La hora y los asientos no cambian
  // esta referencia, así que no redibujan ni reencuadran el mapa.
  const line = useMemo(
    () => (leg && legFrom === originKey ? leg.points : [origin, CAMPUS]),
    [leg, legFrom, originKey, origin],
  );

  // Cada vez que mueves la salida se recalcula el trazado por calles.
  useEffect(() => {
    let cancelled = false;
    const key = `${origin[0].toFixed(5)},${origin[1].toFixed(5)}`;
    setRouting("calculando");

    streetRoute(origin)
      .then((next) => {
        if (cancelled) return;
        setLeg(next);
        setLegFrom(key);
        setRouting("lista");
      })
      .catch(() => {
        if (cancelled) return;
        setLeg(null);
        setRouting("error");
      });

    return () => {
      cancelled = true;
    };
  }, [origin]);

  // Espera a que deje de escribir antes de consultar el buscador.
  useEffect(() => {
    const text = query.trim();
    // La dirección ya elegida no se vuelve a buscar.
    if (picked && text === picked) {
      setSuggestions([]);
      setBuscando(false);
      setBusquedaFallida(false);
      return;
    }
    if (text.length < 3) {
      setSuggestions([]);
      setBuscando(false);
      setBusquedaFallida(false);
      return;
    }

    let cancelled = false;
    setBuscando(true);
    setBusquedaFallida(false);

    const timer = setTimeout(() => {
      searchPlaces(text)
        .then((places) => {
          if (cancelled) return;
          setSuggestions(places);
          setBuscando(false);
        })
        .catch(() => {
          if (cancelled) return;
          setSuggestions([]);
          setBuscando(false);
          setBusquedaFallida(true);
        });
    }, 420);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, picked]);

  function pickVehicle(option: Vehicle) {
    setVehicle(option.id);
    // Cada auto tiene su tope: al cambiarlo, los asientos se ajustan.
    setSeats((value) => Math.min(option.maxPassengers, Math.max(1, value)));
  }

  function choose(place: Place) {
    setOrigin(place.point);
    setPicked(place.label);
    setQuery(place.label);
    setSuggestions([]);
  }

  const originLabel = leg
    ? `A ${km(leg.meters)} de la UAndes`
    : routing === "error"
      ? "Sin ruta calculada"
      : "Calculando ruta…";

  if (!verified) return <VerifyGate action="publicar un viaje" />;

  return (
    <div className="px-5 pt-6">
      <header>
        <p className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">
          Conductor verificado
        </p>
        <h1 className="mt-1.5 text-[23px] font-semibold leading-tight tracking-tight text-navy">
          Publicar viaje
        </h1>
        <p className="mt-1 text-[13px] leading-relaxed text-muted">
          Tú defines la ruta. Los pasajeros se acercan a un punto de ella.
        </p>
      </header>

      <section className="mt-5 rounded-2xl border border-line p-4">
        <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">
          <MapPin className="h-3.5 w-3.5" /> Trayecto
        </div>

        <div className="mt-3 flex gap-3">
          <div className="flex w-2 flex-col items-center pt-3">
            <span className="h-2 w-2 rounded-full border-[2.5px] border-navy" />
            <span className="my-1 w-px flex-1 bg-line" />
            <span className="h-2 w-2 rounded-full bg-mint" />
          </div>
          <div className="flex-1 space-y-2.5">
            <div className="rounded-xl border border-line bg-sand px-3 py-2.5">
              <label className="block">
                <span className="text-[10px] uppercase tracking-[0.1em] text-muted">
                  Desde
                </span>
                <input
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setPicked(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && suggestions.length) {
                      event.preventDefault();
                      choose(suggestions[0]);
                    }
                    if (event.key === "Escape") setSuggestions([]);
                  }}
                  placeholder="Escribe tu dirección"
                  aria-label="Dirección de salida"
                  autoComplete="off"
                  className="mt-0.5 w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-muted/70"
                />
              </label>
              <p className="mt-0.5 text-[10.5px] text-muted">
                {buscando
                  ? "Buscando direcciones…"
                  : busquedaFallida
                    ? "No pude buscar direcciones. Toca el mapa para mover tu salida."
                    : picked
                      ? originLabel
                      : "Toca el mapa o elige una sugerencia"}
              </p>

              {suggestions.length > 0 && (
                <ul className="mt-2 overflow-hidden rounded-lg border border-line bg-white">
                  {suggestions.map((place, index) => (
                    <li key={`${place.label}-${index}`}>
                      <button
                        onClick={() => choose(place)}
                        className="flex w-full items-start gap-2 px-2.5 py-2 text-left transition hover:bg-sand"
                      >
                        <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-muted" />
                        <span className="min-w-0">
                          <span className="block truncate text-[12px] text-ink">
                            {place.label}
                          </span>
                          <span className="block truncate text-[10px] text-muted">
                            {place.detail || "Santiago"}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {!picked && !buscando && !busquedaFallida && query.trim().length >= 3 && !suggestions.length && (
                <p className="mt-2 text-[10.5px] leading-relaxed text-muted">
                  Sin resultados para “{query.trim()}”. Prueba con la calle y el
                  número.
                </p>
              )}
            </div>
            <div className="rounded-xl border border-line bg-sand px-3 py-2.5">
              <span className="text-[10px] uppercase tracking-[0.1em] text-muted">
                Hasta
              </span>
              <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-ink">
                Universidad de los Andes
                <span className="rounded bg-white px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-muted">
                  fijo
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-3 rounded-2xl border border-line p-4">
        <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">
          <Clock className="h-3.5 w-3.5" /> Salida
        </div>
        <label className="mt-3 block">
          <span className="text-[10px] uppercase tracking-[0.1em] text-muted">
            Hora de salida
          </span>
          <input
            type="time"
            value={depart}
            onChange={(event) => setDepart(event.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-sand px-3 py-2.5 text-[15px] font-semibold tabular-nums text-navy outline-none transition focus:border-navy/40 focus:bg-white"
          />
        </label>
        <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted">
          La hora que tú elijas. Los pasajeros reservan hasta 5 min antes.
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3.5">
          <div>
            <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-navy">
              <Users className="h-3.5 w-3.5 text-muted" /> Asientos ofrecidos
            </p>
            <p className="mt-0.5 text-[10.5px] text-muted">
              {car.name} · {car.seats} plazas · máx. {car.maxPassengers}{" "}
              pasajeros
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSeats((value) => Math.max(1, value - 1))}
              disabled={seats <= 1}
              aria-label="Quitar asiento"
              className="grid h-8 w-8 place-items-center rounded-full border border-line text-navy transition disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-4 text-center text-[14px] font-semibold text-navy">
              {seats}
            </span>
            <button
              onClick={() =>
                setSeats((value) => Math.min(car.maxPassengers, value + 1))
              }
              disabled={seats >= car.maxPassengers}
              aria-label="Agregar asiento"
              className="grid h-8 w-8 place-items-center rounded-full border border-line text-navy transition disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      <section className="mt-3 rounded-2xl border border-line p-4">
        <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">
          <Car className="h-3.5 w-3.5" /> Tu auto
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {VEHICLES.map((option) => {
            const active = option.id === vehicle;
            return (
              <button
                key={option.id}
                onClick={() => pickVehicle(option)}
                aria-pressed={active}
                className={`rounded-xl border p-2.5 text-left transition ${
                  active
                    ? "border-navy bg-sand"
                    : "border-line bg-white hover:border-navy/25"
                }`}
              >
                <span
                  className="block"
                  dangerouslySetInnerHTML={{
                    __html: vehicleSvg(option.id, 74),
                  }}
                />
                <span className="mt-1.5 flex items-center justify-between gap-1">
                  <span className="text-[12px] font-semibold text-navy">
                    {option.name}
                  </span>
                  {active && <Check className="h-3.5 w-3.5 text-mint" />}
                </span>
                <span className="mt-0.5 block text-[10px] leading-relaxed text-muted">
                  {option.seats} plazas · máx. {option.maxPassengers} pasajeros
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-2 text-[10.5px] leading-relaxed text-muted">
          Tus pasajeros ven este auto en el mapa y en tu ficha. La placa y los
          documentos no cambian.
        </p>
      </section>

      <section className="mt-3 rounded-2xl border border-line p-4">
        <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">
          <ArrowRight className="h-3.5 w-3.5" /> Tu ruta
        </div>

        <div className="mt-3 h-[190px] overflow-hidden rounded-xl border border-line">
          <RealMap
            route={line}
            showCar={false}
            onTap={(_ratio, point) => {
              setPicked(null);
              setQuery("");
              setSuggestions([]);
              setOrigin(point);
            }}
          />
        </div>

        <p className="mt-2.5 text-[10.5px] leading-relaxed text-muted">
          {routing === "calculando"
            ? "Calculando la ruta por calles…"
            : routing === "error"
              ? "No se pudo calcular la ruta por calles; se muestra una línea recta."
              : "Ruta sugerida por calles desde tu salida. Escribe la dirección arriba o toca el mapa: el trazado se recalcula."}
        </p>
      </section>

      <section className="mt-3 flex items-center justify-between rounded-2xl bg-sand px-4 py-3.5">
        <div>
          <p className="text-[12px] text-muted">Aporte sugerido por asiento</p>
          <p className="mt-0.5 text-[10.5px] text-muted">
            {leg ? `${km(leg.meters)} · ` : ""}lo paga el pasajero al subirse
          </p>
        </div>
        <p className="text-[17px] font-semibold text-navy">$1.900</p>
      </section>

      <section className="mt-3 rounded-2xl border border-line p-4">
        <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">
          <ShieldCheck className="h-3.5 w-3.5" /> Documentos
        </div>
        <ul className="mt-2.5 space-y-2">
          {DOCUMENTS.map((document) => (
            <li key={document.label} className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 shrink-0 text-mint" />
              <span className="flex-1 text-[11.5px] text-ink">
                {document.label}
              </span>
              <span className="text-[10.5px] text-muted">{document.detail}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[10px] leading-relaxed text-muted">
          Solo pedimos tu licencia: la app conecta alumnos, no es una empresa de
          transporte y no responde por el viaje. Los pasajeros nunca ven tus
          documentos.
        </p>
      </section>

      <section className="mt-3 rounded-2xl border border-line p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">
            <Wallet className="h-3.5 w-3.5" /> Comisión de la app
          </div>
          <span className="rounded-full bg-sand px-2 py-0.5 text-[10px] font-semibold text-navy">
            ${FEE_PER_SEAT} por asiento
          </span>
        </div>

        <div className="mt-3 flex items-end justify-between rounded-xl bg-sand px-3 py-3">
          <div>
            <p className="text-[11.5px] text-muted">Saldo de esta semana</p>
            <p className="mt-0.5 text-[10px] text-muted">
              {ride.accepted}{" "}
              {ride.accepted === 1 ? "asiento aceptado" : "asientos aceptados"} ·
              se paga el viernes 21/11
            </p>
          </div>
          <p className="text-[17px] font-semibold tabular-nums text-navy">
            ${ride.commission.toLocaleString("es-CL")}
          </p>
        </div>

        <p className="mt-2.5 text-[10.5px] leading-relaxed text-muted">
          El aporte de cada pasajero te llega directo a ti, en efectivo o por
          transferencia, y tú decides cómo cobrarlo. A la app le transfieres lo
          acumulado una vez por semana, los viernes. Si no ocupas el asiento, no
          pagas comisión.
        </p>
      </section>

      {ride.published && ride.stage !== "terminado" ? (
        <div className="mt-4 rounded-2xl border border-mint/40 bg-mint-soft p-4">
          <div className="flex items-center gap-2 text-mint-ink">
            <Check className="h-4 w-4" />
            <p className="text-[12.5px] font-semibold">
              Viaje publicado · sale {ride.depart}
            </p>
          </div>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-mint-ink">
            {ride.pending}{" "}
            {ride.pending === 1 ? "pasajero espera" : "pasajeros esperan"} tu
            respuesta. Los demás ven tus asientos libres.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link
              href="/solicitudes"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-mint-ink/25 bg-white/70 py-2.5 text-[12px] font-semibold text-mint-ink"
            >
              Solicitudes
            </Link>
            <Link
              href="/viaje"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-navy py-2.5 text-[12px] font-semibold text-white"
            >
              {ride.stage === "en_curso" ? "Mi viaje" : "Iniciar viaje"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {ride.stage === "publicado" && (
            <button
              onClick={() => ride.publish(depart, seats, leg, vehicle)}
              className="mt-2 w-full py-1.5 text-[10.5px] font-medium text-mint-ink underline decoration-mint-ink/30 underline-offset-4"
            >
              Actualizar publicación
            </button>
          )}
        </div>
      ) : (
        <>
          <button
            onClick={() => ride.publish(depart, seats, leg, vehicle)}
            disabled={!ready}
            className="mt-4 w-full rounded-xl bg-navy py-3.5 text-[13.5px] font-semibold text-white transition hover:bg-navy-2 disabled:cursor-not-allowed disabled:bg-navy/30"
          >
            Publicar viaje · {depart}
          </button>
          <p className="mt-2 text-center text-[10.5px] leading-relaxed text-muted">
            Podrás cancelar hasta 30 min antes sin penalización.
          </p>
        </>
      )}
    </div>
  );
}
