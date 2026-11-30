"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ROUTE, km, streetAt, streetRoute, type Leg } from "@/components/Route";
import { useSession } from "@/components/Session";
import { useRide } from "@/components/Ride";
import { VehicleIcon, type VehicleId } from "@/components/Vehicles";
import {
  ArrowRight,
  Check,
  Clock,
  MapPin,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from "@/components/Icons";

// Leaflet toca `window`, así que el mapa solo existe en el navegador.
const RealMap = dynamic(
  () => import("@/components/RealMap").then((module) => module.RealMap),
  {
    ssr: false,
    loading: () => <div className="h-full w-full animate-pulse bg-sand" />,
  },
);

type Trip = {
  id: number;
  driver: string;
  initials: string;
  rating: string;
  trips: number;
  depart: string;
  seats: number;
  area: string;
  walk: number;
  price: string;
  car: string;
  vehicle: VehicleId;
  tint: string;
  phone: string;
  account: { bank: string; type: string; number: string; rut: string };
};

const TRIPS: Trip[] = [
  {
    id: 1,
    driver: "Antonia Vergara",
    initials: "AV",
    rating: "4,9",
    trips: 38,
    depart: "07:30",
    seats: 3,
    area: "Los Dominicos",
    walk: 120,
    price: "$1.900",
    car: "Corolla gris",
    vehicle: "sedan",
    tint: "bg-mint-soft text-mint-ink",
    phone: "56912345678",
    account: {
      bank: "Banco de Chile",
      type: "Cuenta corriente",
      number: "0012-3456-78",
      rut: "19.876.543-2",
    },
  },
  {
    id: 2,
    driver: "Fernanda Ossa",
    initials: "FO",
    rating: "5,0",
    trips: 12,
    depart: "07:15",
    seats: 4,
    area: "Manquehue",
    walk: 90,
    price: "$1.800",
    car: "Subaru XV",
    vehicle: "suv",
    tint: "bg-amber-soft text-amber-ink",
    phone: "56912345678",
    account: {
      bank: "Banco de Chile",
      type: "Cuenta corriente",
      number: "0012-3456-78",
      rut: "19.876.543-2",
    },
  },
  {
    id: 3,
    driver: "Diego Fuentes",
    initials: "DF",
    rating: "4,8",
    trips: 21,
    depart: "07:45",
    seats: 1,
    area: "Escuela Militar",
    walk: 260,
    price: "$2.100",
    car: "Hilux gris",
    vehicle: "camioneta",
    tint: "bg-[#e9eefb] text-[#2c4585]",
    phone: "56912345678",
    account: {
      bank: "Banco de Chile",
      type: "Cuenta corriente",
      number: "0012-3456-78",
      rut: "19.876.543-2",
    },
  },
  {
    id: 4,
    driver: "Ignacio Pérez",
    initials: "IP",
    rating: "4,7",
    trips: 9,
    depart: "08:00",
    seats: 2,
    area: "Plaza San Enrique",
    walk: 150,
    price: "$1.700",
    car: "Kia Rio",
    vehicle: "hatchback",
    tint: "bg-[#f2ecfb] text-[#5b3a96]",
    phone: "56912345678",
    account: {
      bank: "Banco de Chile",
      type: "Cuenta corriente",
      number: "0012-3456-78",
      rut: "19.876.543-2",
    },
  },
];

/** Punto de subida: la calle real donde cae, según el ruteo. */
function nameFor(leg: Leg | null, value: number) {
  const ratio = value / 100;
  return {
    label: streetAt(leg, ratio) ?? "Sobre la ruta",
    detail: leg
      ? `${km(Math.round(ratio * leg.meters))} desde la salida`
      : "sobre la ruta del conductor",
  };
}

function waLink(trip: Trip, point: string) {
  const message = `Hola ${trip.driver.split(" ")[0]}, te mando el comprobante del viaje de las ${trip.depart} a la UAndes. Te subo en ${point}. Aporte ${trip.price}.`;
  return `https://wa.me/${trip.phone}?text=${encodeURIComponent(message)}`;
}

export default function BuscarPage() {
  const { student, email, firstName, verified } = useSession();
  const {
    published,
    stage: rideStage,
    depart: rideDepart,
    seats: rideSeats,
    pending,
    booking,
    bookSeat,
  } = useRide();
  const [day, setDay] = useState<"hoy" | "manana">("hoy");
  const [selected, setSelected] = useState<Trip | null>(null);
  const [pickupAt, setPickupAt] = useState(30);
  const [pay, setPay] = useState<"efectivo" | "transferencia">("transferencia");
  const [booked, setBooked] = useState(false);
  const [leg, setLeg] = useState<Leg | null>(null);

  // La ruta del pasajero también se pide por calles: la línea de referencia
  // cortaba por el cerro y no era la calle por donde pasa el conductor.
  useEffect(() => {
    let cancelled = false;

    streetRoute(ROUTE[0])
      .then((next) => {
        if (!cancelled) setLeg(next);
      })
      .catch(() => {
        // Sin OSRM queda la ruta de referencia.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const route = leg?.points ?? ROUTE;
  const point = nameFor(leg, pickupAt);

  function open(trip: Trip) {
    setSelected(trip);
    setPickupAt(30);
    setPay("transferencia");
    setBooked(booking?.driver === trip.driver);
  }

  function reserve(trip: Trip) {
    bookSeat({
      driver: trip.driver,
      depart: trip.depart,
      point: point.label,
      at: pickupAt / 100,
      vehicle: trip.vehicle,
      price: trip.price,
      pay,
    });
    setBooked(true);
  }

  return (
    <div className="px-5 pt-6">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">
            Miércoles 19 de noviembre
          </p>
          <h1 className="mt-1.5 text-[23px] font-semibold leading-tight tracking-tight text-navy">
            Hola{firstName ? `, ${firstName}` : ""}
          </h1>
          {verified ? (
            <Link
              href="/ingreso"
              className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-full bg-mint-soft px-2.5 py-1 text-[10.5px] font-medium text-mint-ink transition hover:bg-mint/15"
            >
              <ShieldCheck className="h-3 w-3 shrink-0" />
              Alumno verificado{" "}
              <span className="min-w-0 truncate font-normal text-mint-ink/70">
                · {email}
              </span>
            </Link>
          ) : (
            <Link
              href="/ingreso"
              className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-soft px-2.5 py-1 text-[10.5px] font-semibold text-amber-ink transition hover:bg-amber-soft/70"
            >
              <ShieldCheck className="h-3 w-3 shrink-0" />
              Verifica tu correo para reservar
            </Link>
          )}
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            4 viajes hacia la UAndes entre 07:15 y 08:00.
          </p>
        </div>
        <Link
          href="/ingreso"
          aria-label="Tu cuenta verificada"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy text-[11.5px] font-semibold text-white"
        >
          {student ? student.initials : "?"}
        </Link>
      </header>

      {published && rideStage !== "terminado" && (
        <Link
          href="/solicitudes"
          className="mt-4 flex items-center gap-3 rounded-2xl border border-navy/15 bg-white px-3.5 py-3 transition hover:border-navy/30"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-mint-soft text-mint-ink">
            <Users className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] font-semibold text-navy">
              {pending > 0
                ? `${pending} ${pending === 1 ? "solicitud" : "solicitudes"} para tu viaje de las ${rideDepart}`
                : `Tu viaje de las ${rideDepart} está publicado`}
            </span>
            <span className="mt-0.5 block text-[10.5px] text-muted">
              Los Dominicos → UAndes · {rideSeats} asientos
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-navy" />
        </Link>
      )}

      <div className="mt-5 flex gap-1 rounded-full bg-sand p-1">
        {(["hoy", "manana"] as const).map((option) => (
          <button
            key={option}
            onClick={() => setDay(option)}
            className={`flex-1 rounded-full py-2 text-[12.5px] font-medium transition ${
              day === option
                ? "bg-white text-navy shadow-sm"
                : "text-muted hover:text-navy"
            }`}
          >
            {option === "hoy" ? "Hoy" : "Mañana"}
          </button>
        ))}
      </div>

      <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1">
        <span className="shrink-0 rounded-full bg-navy px-3 py-1.5 text-[11.5px] font-medium text-white">
          Cerca de mí · 2 km
        </span>
        <span className="shrink-0 rounded-full border border-line px-3 py-1.5 text-[11.5px] font-medium text-muted">
          Todas las rutas
        </span>
        <span className="shrink-0 rounded-full border border-line px-3 py-1.5 text-[11.5px] font-medium text-muted">
          Con 2+ asientos
        </span>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-mint-soft px-3.5 py-3">
        <Clock className="mt-px h-4 w-4 shrink-0 text-mint-ink" />
        <p className="text-[11.5px] leading-relaxed text-mint-ink">
          Las reservas cierran <strong className="font-semibold">5 minutos</strong>{" "}
          antes de la salida. Después de eso el conductor ya no puede esperar.
        </p>
      </div>

      <div className="mt-5 flex items-baseline justify-between">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-navy">
          {day === "hoy" ? "Salidas de hoy" : "Salidas de mañana"}
        </h2>
        <span className="text-[11px] text-muted">por cercanía</span>
      </div>

      <div className="mt-3 space-y-3">
        {TRIPS.map((trip) => (
          <button
            key={trip.id}
            onClick={() => open(trip)}
            className="w-full rounded-2xl border border-line bg-white p-4 text-left transition hover:border-navy/25 hover:shadow-[0_10px_24px_-18px_rgba(11,31,58,0.5)] active:scale-[0.995]"
          >
            <div className="flex items-center gap-3">
              <div
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-[11.5px] font-semibold ${trip.tint}`}
              >
                {trip.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-[14px] font-semibold text-navy">
                    {trip.driver}
                  </p>
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-mint" />
                </div>
                <p className="mt-0.5 flex items-center gap-1 text-[11.5px] text-muted">
                  <span className="shrink-0">
                    ★ {trip.rating} · {trip.trips} viajes
                  </span>
                  <VehicleIcon
                    id={trip.vehicle}
                    width={22}
                    className="shrink-0"
                  />
                  <span className="truncate">{trip.car}</span>
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[15px] font-semibold text-navy">
                  {trip.price}
                </p>
                <p className="text-[10px] text-muted">por asiento</p>
              </div>
            </div>

            <div className="mt-3.5 flex gap-3">
              <div className="flex w-2 flex-col items-center pt-1.5">
                <span className="h-2 w-2 rounded-full border-[2.5px] border-navy" />
                <span className="my-1 w-px flex-1 bg-line" />
                <span className="h-2 w-2 rounded-full bg-mint" />
              </div>
              <div className="flex flex-1 flex-col justify-between gap-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[12.5px] text-ink">{trip.area}</p>
                  <p className="shrink-0 text-[11px] font-medium text-muted">
                    {trip.depart}
                  </p>
                </div>
                <p className="text-[12.5px] text-ink">
                  Universidad de los Andes · San Carlos
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
              <div className="flex items-center gap-1.5">
                <span className="flex items-center gap-1 rounded-full bg-sand px-2 py-1 text-[10.5px] text-muted">
                  <Users className="h-3 w-3" />
                  {trip.seats} {trip.seats === 1 ? "asiento" : "asientos"}
                </span>
                <span className="flex items-center gap-1 rounded-full bg-sand px-2 py-1 text-[10.5px] text-muted">
                  <MapPin className="h-3 w-3" />ruta a {trip.walk} m
                </span>
              </div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold text-navy">
                Elegir punto <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50">
          <button
            aria-label="Cerrar"
            onClick={() => setSelected(null)}
            className="absolute inset-0 bg-navy/45 backdrop-blur-[2px]"
          />
          <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-[430px] rounded-t-[26px] bg-white shadow-2xl">
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-line" />
            <div className="no-scrollbar max-h-[88dvh] overflow-y-auto px-5 pb-7 pt-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">
                    Viaje de {selected.driver.split(" ")[0]} · sale {selected.depart}
                  </p>
                  <h2 className="mt-1 text-[18px] font-semibold leading-tight text-navy">
                    Elige dónde te subes
                  </h2>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  aria-label="Cerrar"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sand text-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 h-[200px] overflow-hidden rounded-2xl border border-line">
                <RealMap
                  route={route}
                  pickup={pickupAt / 100}
                  vehicle={selected.vehicle}
                  onTap={(ratio) =>
                    setPickupAt(Math.min(97, Math.max(3, Math.round(ratio * 100))))
                  }
                />
              </div>

              <div className="mt-3.5 flex items-baseline justify-between">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted">
                  Tu punto de subida
                </p>
                <p className="text-[10.5px] text-muted">{pickupAt}% del recorrido</p>
              </div>
              <input
                type="range"
                min={3}
                max={97}
                step={1}
                value={pickupAt}
                onChange={(event) => setPickupAt(Number(event.target.value))}
                aria-label="Punto de subida sobre la ruta"
                className="mt-2.5 w-full accent-navy"
              />
              <div className="flex items-start gap-2 rounded-xl bg-sand px-3 py-2.5">
                <MapPin className="mt-px h-3.5 w-3.5 shrink-0 text-navy" />
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-semibold text-navy">
                    {point.label}
                  </p>
                  <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
                    {point.detail}
                  </p>
                </div>
              </div>
              <p className="mt-2 text-[10.5px] leading-relaxed text-muted">
                Mueve el cursor o toca el mapa: puedes subirte en cualquier punto
                de la ruta, no en paradas fijas. El conductor no se desvía.
              </p>

              <div className="mt-4">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted">
                  Cómo le pagas al conductor
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(["transferencia", "efectivo"] as const).map((option) => {
                    const active = pay === option;
                    return (
                      <button
                        key={option}
                        onClick={() => setPay(option)}
                        className={`rounded-xl border px-3 py-2.5 text-left transition ${
                          active
                            ? "border-navy bg-navy text-white"
                            : "border-line bg-white text-ink hover:border-navy/25"
                        }`}
                      >
                        <span className="block text-[12.5px] font-semibold capitalize">
                          {option}
                        </span>
                        <span
                          className={`mt-0.5 block text-[10px] ${
                            active ? "text-white/60" : "text-muted"
                          }`}
                        >
                          {option === "transferencia"
                            ? "comprobante por WhatsApp"
                            : "en el auto, al subirte"}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {pay === "transferencia" && (
                  <div className="mt-2 rounded-xl border border-line px-3 py-2.5">
                    <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted">
                      <Wallet className="h-3.5 w-3.5" /> Datos de{" "}
                      {selected.driver.split(" ")[0]}
                    </div>
                    <dl className="mt-2 space-y-1 text-[11.5px]">
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Banco</dt>
                        <dd className="font-medium text-ink">
                          {selected.account.bank}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">{selected.account.type}</dt>
                        <dd className="font-medium tabular-nums text-ink">
                          {selected.account.number}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">RUT</dt>
                        <dd className="font-medium tabular-nums text-ink">
                          {selected.account.rut}
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-2 text-[10px] leading-relaxed text-muted">
                      Transfiere y mándale el comprobante por WhatsApp para que
                      confirme tu asiento.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 rounded-2xl bg-sand px-4 py-3">
                <div className="flex items-baseline justify-between">
                  <p className="text-[12px] text-muted">Aporte por asiento</p>
                  <p className="text-[17px] font-semibold text-navy">
                    {selected.price}
                  </p>
                </div>
                <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                  Se paga directo al conductor. La app no te cobra nada: su
                  comisión la paga él aparte, una vez por semana.
                </p>
              </div>

              {booked ? (
                <div className="mt-4 rounded-2xl border border-mint/40 bg-mint-soft p-4">
                  <div className="flex items-center gap-2 text-mint-ink">
                    <Check className="h-4 w-4" />
                    <p className="text-[12.5px] font-semibold">
                      Reserva confirmada
                    </p>
                  </div>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-mint-ink">
                    {selected.driver.split(" ")[0]} te espera a las{" "}
                    {selected.depart} en {point.label}. Pagas{" "}
                    {selected.price} en {pay}.
                  </p>
                  {pay === "transferencia" && (
                    <a
                      href={waLink(selected, point.label)}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-mint-ink/25 bg-white/70 py-2.5 text-[12px] font-semibold text-mint-ink"
                    >
                      Enviar comprobante por WhatsApp
                    </a>
                  )}
                  <Link
                    href="/viaje"
                    className="mt-2 flex items-center justify-center gap-1.5 rounded-xl bg-navy py-2.5 text-[12.5px] font-semibold text-white"
                  >
                    Ver el viaje en curso <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <>
                  {verified ? (
                    <button
                      onClick={() => reserve(selected)}
                      className="mt-4 w-full rounded-xl bg-navy py-3.5 text-[13.5px] font-semibold text-white transition hover:bg-navy-2"
                    >
                      Reservar asiento · {selected.price}
                    </button>
                  ) : (
                    <Link
                      href="/ingreso"
                      className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-navy py-3.5 text-[13.5px] font-semibold text-white transition hover:bg-navy-2"
                    >
                      Verifica tu correo para reservar
                    </Link>
                  )}
                  <p className="mt-2 text-center text-[10.5px] text-muted">
                    Quedan {selected.seats} asientos · cancelas hasta 5 min antes
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
