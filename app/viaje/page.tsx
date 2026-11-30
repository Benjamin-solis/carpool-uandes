"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { LatLngTuple } from "leaflet";
import {
  ROUTE,
  minutesForDistance,
  routeMeters,
  streetRoute,
  type Leg,
} from "@/components/Route";
import { vehicleOf, VehicleIcon } from "@/components/Vehicles";
import { LocationRow, useGeolocation } from "@/components/Location";
import { useSession, type Student } from "@/components/Session";
import { type SeatBooking, useRide } from "@/components/Ride";
import { VerifyGate } from "@/components/VerifyGate";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Share,
  ShieldCheck,
  Users,
  Wallet,
} from "@/components/Icons";

// Leaflet toca `window`, así que el mapa solo existe en el navegador.
const RealMap = dynamic(
  () => import("@/components/RealMap").then((module) => module.RealMap),
  {
    ssr: false,
    loading: () => <div className="h-full w-full animate-pulse bg-sand" />,
  },
);

export default function ViajePage() {
  const { student, verified } = useSession();
  const ride = useRide();

  if (!verified || !student) return <VerifyGate action="ver tu viaje en curso" />;
  // Si reservaste un asiento, esa es tu pantalla (el aviso de la reserva te
  // manda acá). Tu propio viaje de conductor sigue en «Solicitudes».
  if (ride.booking) return <PassengerTrip student={student} booking={ride.booking} />;
  if (ride.driverActive) return <DriverTrip student={student} />;
  if (ride.published && ride.stage === "terminado") return <DriverSummary />;
  return <NoTrip />;
}

/**
 * Trazado real del viaje en curso: el que se calculó al publicar. Un pasajero
 * que no publicó nada lo pide una vez por calles desde la salida.
 */
function useTripRoute() {
  const ride = useRide();
  const [fallback, setFallback] = useState<Leg | null>(null);

  useEffect(() => {
    if (ride.leg) return;
    let cancelled = false;

    streetRoute(ROUTE[0])
      .then((next) => {
        if (!cancelled) setFallback(next);
      })
      .catch(() => {
        // Sin OSRM queda la ruta de referencia.
      });

    return () => {
      cancelled = true;
    };
  }, [ride.leg]);

  const leg = ride.leg ?? fallback;
  // El largo real del trazado es lo que hace bajar la hora de recogida.
  return { points: leg?.points ?? ROUTE, meters: routeMeters(leg) };
}

/* ------------------------------- Conductor ------------------------------- */

function DriverTrip({ student }: { student: Student }) {
  const ride = useRide();
  const geo = useGeolocation();
  const { points: route, meters } = useTripRoute();
  const started = ride.stage === "en_curso";
  const [progress, setProgress] = useState(0);
  const [confirm, setConfirm] = useState<"terminar" | "cancelar" | null>(null);

  // Mismo avance simulado que ve el pasajero, pero lo controla el conductor.
  useEffect(() => {
    if (!started) return;
    const timer = setInterval(() => {
      setProgress((current) => Math.min(1, current + 0.006));
    }, 1000);
    return () => clearInterval(timer);
  }, [started]);

  // Al llegar al campus el viaje se cierra solo: nadie aprieta "Terminar".
  useEffect(() => {
    if (started && progress >= 1) ride.endTrip();
  }, [started, progress, ride]);

  const etaMin = minutesForDistance((1 - progress) * meters);
  const boarding = ride.requests.filter((r) => r.status === "aceptada");

  return (
    <div className="pt-6">
      <header className="flex items-start justify-between gap-3 px-5">
        <div>
          <p className="flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">
            {started ? (
              <>
                <span className="live-dot relative inline-block h-1.5 w-1.5 rounded-full bg-mint" />
                En vivo
              </>
            ) : (
              "Tu viaje"
            )}
          </p>
          <h1 className="mt-1.5 text-[23px] font-semibold leading-tight tracking-tight text-navy">
            {started ? "Viaje en curso" : "Tu viaje de hoy"}
          </h1>
          <p className="mt-1 text-[13px] text-muted">
            Los Dominicos → UAndes · sales {ride.depart}
          </p>
        </div>
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy text-[11.5px] font-semibold text-white">
          {student.initials}
        </div>
      </header>

      <div className="mt-4 h-[210px] overflow-hidden border-y border-line">
        <RealMap
          route={route}
          progress={started ? progress : 0}
          user={geo.fix}
          vehicle={ride.vehicle}
        />
      </div>

      <div className="px-5">
        {started ? (
          <section className="mt-4 rounded-2xl bg-navy p-4 text-white shadow-[0_12px_26px_-20px_rgba(11,31,58,0.8)]">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.12em] text-white/50">
                  Llegas a la UAndes
                </p>
                <p className="mt-1 text-[30px] font-semibold leading-none tracking-tight">
                  {etaMin > 0 ? `${etaMin} min` : "Ahora"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10.5px] text-white/50">Salida</p>
                <p className="mt-1 text-[13px] font-medium">{ride.depart}</p>
              </div>
            </div>

            <div className="mt-3.5 h-1.5 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-mint transition-[width] duration-700 ease-linear"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>

            <div className="mt-2.5 flex items-center justify-between text-[10.5px] text-white/60">
              <span className="flex items-center gap-1">
                <Navigation className="h-3 w-3" /> Los Dominicos
              </span>
              <span>
                {boarding.length}{" "}
                {boarding.length === 1
                  ? "pasajero confirmado"
                  : "pasajeros confirmados"}
              </span>
            </div>
          </section>
        ) : (
          <section className="mt-4 rounded-2xl bg-navy p-4 text-white shadow-[0_12px_26px_-20px_rgba(11,31,58,0.8)]">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.12em] text-white/50">
                  Salida prevista
                </p>
                <p className="mt-1 text-[30px] font-semibold leading-none tracking-tight">
                  {ride.depart}
                </p>
              </div>
              <p className="max-w-[52%] text-right text-[10.5px] leading-relaxed text-white/55">
                Si te atrasas un par de minutos, no pasa nada: los pasajeros ven
                tu salida en vivo.
              </p>
            </div>
            <button
              onClick={ride.startTrip}
              className="mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-mint py-3 text-[13px] font-semibold text-white transition hover:brightness-105"
            >
              <Navigation className="h-4 w-4" /> Iniciar viaje
            </button>
            <p className="mt-2 text-center text-[10px] text-white/50">
              Al iniciar, tus pasajeros reciben el aviso de que estás en camino.
            </p>
          </section>
        )}

        <LocationRow
          {...geo}
          hint="Compártela mientras manejas y tus pasajeros ven dónde vienes."
        />

        <div className="mt-5 flex items-baseline justify-between">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-navy">
            Pasajeros
          </h2>
          <span className="text-[11px] text-muted">
            {ride.accepted} de {ride.seats} asientos
          </span>
        </div>

        {boarding.length > 0 ? (
          <ul className="mt-2.5 space-y-1.5">
            {boarding.map((passenger) => (
              <li
                key={passenger.id}
                className="flex items-center gap-2.5 rounded-xl border border-line px-3 py-2.5"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-mint-soft text-[10px] font-semibold text-mint-ink">
                  {passenger.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-medium text-ink">
                    {passenger.name}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-muted">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{passenger.point}</span>
                  </p>
                </div>
                <span className="shrink-0 text-[10.5px] text-muted">
                  {started
                    ? pickupStatus(progress, passenger.at, meters)
                    : "Confirmado"}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-2.5 rounded-xl border border-dashed border-line px-3.5 py-4 text-center">
            <p className="text-[11.5px] text-muted">Nadie ha reservado todavía.</p>
            <Link
              href="/solicitudes"
              className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-navy underline decoration-line underline-offset-4"
            >
              Ver solicitudes <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            href="/solicitudes"
            className="flex items-center justify-center gap-1.5 rounded-xl border border-line py-2.5 text-[11.5px] font-medium text-navy transition hover:bg-sand"
          >
            <Users className="h-3.5 w-3.5" /> Solicitudes
          </Link>
          {started ? (
            <button
              onClick={() => setConfirm("terminar")}
              className="rounded-xl bg-navy py-2.5 text-[11.5px] font-semibold text-white transition hover:bg-navy-2"
            >
              Terminar viaje
            </button>
          ) : (
            <button
              onClick={() => setConfirm("cancelar")}
              className="rounded-xl border border-line py-2.5 text-[11.5px] font-medium text-muted transition hover:border-navy/25 hover:text-navy"
            >
              Cancelar viaje
            </button>
          )}
        </div>

        {confirm === "terminar" && (
          <Confirm
            title="¿Terminar el viaje?"
            text={`La comisión de $${ride.commission.toLocaleString("es-CL")} se cobra igual el viernes 21/11.`}
            label="Sí, terminar"
            onYes={ride.endTrip}
            onNo={() => setConfirm(null)}
          />
        )}
        {confirm === "cancelar" && (
          <Confirm
            title="¿Cancelar el viaje?"
            text="Tus pasajeros reciben el aviso y no se te cobra comisión."
            label="Sí, cancelar"
            onYes={ride.cancelTrip}
            onNo={() => setConfirm(null)}
          />
        )}

        <div className="mt-3 flex items-start gap-2 rounded-2xl bg-sand px-3.5 py-3">
          <Clock className="mt-px h-3.5 w-3.5 shrink-0 text-muted" />
          <p className="text-[10.5px] leading-relaxed text-muted">
            Si un pasajero no llega en 5 minutos, puedes seguir sin él: avísale
            desde el chat y el resto no se atrasa.
          </p>
        </div>

        <SimulationNote />
      </div>
    </div>
  );
}

function DriverSummary() {
  const ride = useRide();

  return (
    <div className="px-5 pt-6">
      <header>
        <p className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">
          Terminado
        </p>
        <h1 className="mt-1.5 text-[23px] font-semibold leading-tight tracking-tight text-navy">
          Viaje terminado
        </h1>
        <p className="mt-1 text-[13px] text-muted">
          Los Dominicos → UAndes · salida {ride.depart}
        </p>
      </header>

      <section className="mt-5 rounded-2xl bg-navy p-4 text-white">
        <p className="text-[10.5px] uppercase tracking-[0.12em] text-white/50">
          Comisión de la app
        </p>
        <p className="mt-1 text-[30px] font-semibold leading-none tracking-tight">
          ${ride.commission.toLocaleString("es-CL")}
        </p>
        <p className="mt-2 text-[10.5px] leading-relaxed text-white/60">
          {ride.accepted}{" "}
          {ride.accepted === 1 ? "asiento ocupado" : "asientos ocupados"} · se
          transfiere el viernes 21/11
        </p>
      </section>

      <div className="mt-3 flex items-start gap-2 rounded-2xl bg-sand px-3.5 py-3">
        <Wallet className="mt-px h-3.5 w-3.5 shrink-0 text-muted" />
        <p className="text-[10.5px] leading-relaxed text-muted">
          El aporte de cada pasajero ya lo recibiste directo, en efectivo o por
          transferencia. Acá solo queda tu comisión semanal.
        </p>
      </div>

      <div className="mt-4 space-y-2">
        <Link
          href="/publicar"
          className="flex items-center justify-center gap-1.5 rounded-xl bg-navy py-3 text-[12.5px] font-semibold text-white transition hover:bg-navy-2"
        >
          Publicar otro viaje <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          href="/"
          className="flex items-center justify-center rounded-xl border border-line py-2.5 text-[11.5px] font-medium text-navy transition hover:bg-sand"
        >
          Volver a buscar viajes
        </Link>
      </div>
    </div>
  );
}

function NoTrip() {
  return (
    <div className="px-5 pt-6">
      <header>
        <p className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">
          Sin viaje activo
        </p>
        <h1 className="mt-1.5 text-[23px] font-semibold leading-tight tracking-tight text-navy">
          No tienes un viaje en curso
        </h1>
        <p className="mt-1 text-[13px] leading-relaxed text-muted">
          La pestaña «En curso» aparece cuando reservas un asiento o publicas tu
          propio viaje.
        </p>
      </header>

      <div className="mt-5 space-y-2">
        <Link
          href="/"
          className="flex items-center justify-center gap-1.5 rounded-xl bg-navy py-3 text-[12.5px] font-semibold text-white transition hover:bg-navy-2"
        >
          Buscar un viaje <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          href="/publicar"
          className="flex items-center justify-center rounded-xl border border-line py-2.5 text-[11.5px] font-medium text-navy transition hover:bg-sand"
        >
          Publicar mi viaje
        </Link>
      </div>
    </div>
  );
}

/* ------------------------------- Pasajero -------------------------------- */

type PassengerRow = {
  name: string;
  initials: string;
  status: string;
  tone: string;
  you?: boolean;
};

function PassengerTrip({
  student,
  booking,
}: {
  student: Student;
  booking: SeatBooking;
}) {
  const ride = useRide();
  const geo = useGeolocation();
  const { points: route, meters } = useTripRoute();
  // El auto sale del origen y avanza solo: la hora de recogida baja con él.
  const [progress, setProgress] = useState(0.05);
  const [cancelar, setCancelar] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((current) => Math.min(1, current + 0.006));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Al llegar a la UAndes la reserva se cierra sola y la pestaña desaparece.
  useEffect(() => {
    if (progress >= 1) ride.clearBooking();
  }, [progress, ride]);

  // La recogida se mide contra la fracción donde subes: los minutos bajan
  // mientras el auto se acerca y, al pasar tu punto, cuentan la llegada a la U.
  const pickupAt = Math.min(0.96, Math.max(0.04, booking.at ?? 0.3));
  const boarded = progress >= pickupAt;
  const etaMin = minutesForDistance(
    (boarded ? 1 - progress : pickupAt - progress) * meters,
  );
  const leftKm =
    (Math.max(0, boarded ? 1 - progress : pickupAt - progress) * meters) / 1000;
  const pickupClock = shiftTime(
    booking.depart,
    minutesForDistance(pickupAt * meters),
  );
  const firstName = booking.driver.split(" ")[0];
  const initials = booking.driver
    .split(" ")
    .map((part) => part[0])
    .join("");

  const passengers: PassengerRow[] = [
    {
      name: "Valentina Soto",
      initials: "VS",
      status: "Recogida 07:31",
      tone: "bg-mint-soft text-mint-ink",
    },
    {
      name: `Tú · ${booking.point}`,
      initials: student.initials,
      status: "",
      tone: "bg-navy text-white",
      you: true,
    },
    {
      name: "Martín Aguirre",
      initials: "MA",
      status: "Esperando · Tomás Moro",
      tone: "bg-amber-soft text-amber-ink",
    },
  ];

  const receiptLink = `https://wa.me/56912345678?text=${encodeURIComponent(
    `Hola ${firstName}, te reenvío el comprobante de la transferencia del viaje de las ${booking.depart} en ${booking.point}. Aporte ${booking.price}.`,
  )}`;

  return (
    <div className="pt-6">
      <header className="flex items-start justify-between gap-3 px-5">
        <div>
          <p className="flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">
            <span className="live-dot relative inline-block h-1.5 w-1.5 rounded-full bg-mint" />
            En vivo
          </p>
          <h1 className="mt-1.5 text-[23px] font-semibold leading-tight tracking-tight text-navy">
            Viaje en curso
          </h1>
          <p className="mt-1 text-[13px] text-muted">
            {booking.driver} · Los Dominicos → UAndes
          </p>
        </div>
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mint-soft text-[11.5px] font-semibold text-mint-ink">
          {initials}
        </div>
      </header>

      <div className="mt-4 h-[210px] overflow-hidden border-y border-line">
        <RealMap
          route={route}
          progress={progress}
          pickup={booking.at}
          user={geo.fix}
          vehicle={booking.vehicle}
        />
      </div>

      <div className="px-5">
        <section className="mt-4 rounded-2xl bg-navy p-4 text-white shadow-[0_12px_26px_-20px_rgba(11,31,58,0.8)]">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.12em] text-white/50">
                {boarded ? "Llegas a la UAndes" : "Llega a tu punto"}
              </p>
              <p className="mt-1 text-[30px] font-semibold leading-none tracking-tight">
                {etaMin > 0 ? `${etaMin} min` : boarded ? "Ahora" : "Llegando"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10.5px] text-white/50">Sale de tu punto</p>
              <p className="mt-1 text-[13px] font-medium">{pickupClock}</p>
            </div>
          </div>

          <div className="mt-3.5 h-1.5 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-mint transition-[width] duration-700 ease-linear"
                              style={{
                  width: `${Math.round(
                    (boarded ? progress : Math.min(1, progress / pickupAt)) * 100,
                  )}%`,
                }}
              />
            </div>

            <div className="mt-2.5 flex items-center justify-between text-[10.5px] text-white/60">
              <span className="flex items-center gap-1">
                <Navigation className="h-3 w-3" /> a{" "}
                {leftKm.toFixed(1).replace(".", ",")} km{" "}
                {boarded ? "de la UAndes" : "de tu punto"}
              </span>
              <span>
                {boarded ? "Ya te subiste" : `Los Dominicos · ${booking.depart}`}
              </span>
            </div>
        </section>

        <LocationRow
          {...geo}
          hint="Así te ves en el mapa camino a tu punto de subida."
        />

        <section className="mt-3 flex items-center gap-3 rounded-2xl border border-line p-3.5">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-mint-soft text-[12px] font-semibold text-mint-ink">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[13.5px] font-semibold text-navy">
              {booking.driver}
              <ShieldCheck className="h-3.5 w-3.5 text-mint" />
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted">
              <span className="shrink-0">★ 4,9</span>
              <VehicleIcon id={booking.vehicle} width={24} className="shrink-0" />
              <span className="truncate">
                {vehicleOf(booking.vehicle).model}
              </span>
              <span className="shrink-0 tracking-wide">KJ·FR 42</span>
            </p>
          </div>
          <div className="flex shrink-0 gap-1.5">
            <button
              aria-label="Llamar"
              className="grid h-9 w-9 place-items-center rounded-full bg-sand text-navy transition hover:bg-line"
            >
              <Phone className="h-4 w-4" />
            </button>
            <button
              aria-label="Mensaje"
              className="grid h-9 w-9 place-items-center rounded-full bg-sand text-navy transition hover:bg-line"
            >
              <MessageCircle className="h-4 w-4" />
            </button>
          </div>
        </section>

        <section className="mt-3 rounded-2xl border border-line p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">
              <Wallet className="h-3.5 w-3.5" /> Tu aporte
            </div>
            <span className="flex items-center gap-1 rounded-full bg-mint-soft px-2 py-0.5 text-[10px] font-semibold text-mint-ink">
              <Check className="h-3 w-3" />
              {booking.pay === "efectivo" ? "En efectivo" : "Pagado"}
            </span>
          </div>

          <div className="mt-2.5 flex items-baseline justify-between">
            <p className="text-[12px] text-ink">
              {booking.pay === "efectivo"
                ? `Efectivo a ${booking.driver}`
                : `Transferencia a ${booking.driver}`}
            </p>
            <p className="text-[17px] font-semibold tabular-nums text-navy">
              {booking.price}
            </p>
          </div>

          {booking.pay === "transferencia" ? (
            <>
              <p className="mt-0.5 text-[10.5px] text-muted">
                Banco de Chile · 0012-3456-78 · 19.876.543-2
              </p>
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-sand px-3 py-2.5">
                <p className="text-[10.5px] leading-relaxed text-muted">
                  Comprobante enviado. {firstName} lo tiene en WhatsApp.
                </p>
                <a
                  href={receiptLink}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 rounded-lg bg-white px-2.5 py-1.5 text-[10.5px] font-semibold text-navy transition hover:bg-line"
                >
                  Reenviar
                </a>
              </div>
            </>
          ) : (
            <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
              Le pagas al subirte. Lleva el monto justo: {firstName} no siempre
              tiene cambio.
            </p>
          )}
        </section>

        <div className="mt-5 flex items-baseline justify-between">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-navy">
            En el auto
          </h2>
          <span className="text-[11px] text-muted">3 de 3 asientos</span>
        </div>

        <ul className="mt-2.5 space-y-1.5">
          {passengers.map((passenger) => (
            <li
              key={passenger.name}
              className="flex items-center gap-2.5 rounded-xl border border-line px-3 py-2.5"
            >
              <span
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-semibold ${passenger.tone}`}
              >
                {passenger.initials}
              </span>
              <span className="min-w-0 flex-1 truncate text-[12px] text-ink">
                {passenger.name}
              </span>
              <span className="shrink-0 text-[10.5px] text-muted">
                {passenger.you
                  ? boarded
                    ? "A bordo"
                    : etaMin > 0
                      ? `Sube en ${etaMin} min`
                      : "Subiendo ahora"
                  : passenger.status}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button className="flex items-center justify-center gap-1.5 rounded-xl border border-line py-2.5 text-[11.5px] font-medium text-navy transition hover:bg-sand">
            <Share className="h-3.5 w-3.5" /> Compartir viaje
          </button>
          <button className="flex items-center justify-center gap-1.5 rounded-xl border border-line py-2.5 text-[11.5px] font-medium text-navy transition hover:bg-sand">
            <AlertTriangle className="h-3.5 w-3.5" /> Reportar
          </button>
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-2xl bg-sand px-3.5 py-3">
          <Clock className="mt-px h-3.5 w-3.5 shrink-0 text-muted" />
          <p className="text-[10.5px] leading-relaxed text-muted">
            Si no llegas en 5 minutos, el conductor puede seguir sin ti para no
            retrasar al resto. Cancela antes si no alcanzas.
          </p>
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-2xl bg-sand px-3.5 py-3">
          <MapPin className="mt-px h-3.5 w-3.5 shrink-0 text-muted" />
          <p className="text-[10.5px] leading-relaxed text-muted">
            Punto de encuentro:{" "}
            <strong className="font-semibold text-ink">{booking.point}</strong>,
            vereda sur. No se muestra tu dirección.
          </p>
        </div>

        {cancelar ? (
          <Confirm
            title="¿Cancelar tu reserva?"
            text={`El asiento vuelve a quedar libre y ${firstName} recibe el aviso.`}
            label="Sí, cancelar"
            onYes={ride.clearBooking}
            onNo={() => setCancelar(false)}
          />
        ) : (
          <button
            onClick={() => setCancelar(true)}
            className="mt-3 w-full rounded-xl border border-line py-2.5 text-[11.5px] font-medium text-muted transition hover:border-navy/25 hover:text-navy"
          >
            Cancelar mi reserva
          </button>
        )}

        <SimulationNote />

        <Link
          href="/"
          className="mt-4 block text-center text-[11.5px] font-medium text-muted underline decoration-line underline-offset-4"
        >
          Volver a buscar viajes
        </Link>
      </div>
    </div>
  );
}

/* -------------------------------- Compartido ------------------------------ */

function Confirm({
  title,
  text,
  label,
  onYes,
  onNo,
}: {
  title: string;
  text: string;
  label: string;
  onYes: () => void;
  onNo: () => void;
}) {
  return (
    <div className="mt-3 rounded-2xl border border-amber-ink/25 bg-amber-soft px-3.5 py-3">
      <p className="text-[11.5px] font-semibold text-amber-ink">{title}</p>
      <p className="mt-1 text-[10.5px] leading-relaxed text-amber-ink/80">{text}</p>
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <button
          onClick={onYes}
          className="rounded-lg bg-navy py-2 text-[11.5px] font-semibold text-white"
        >
          {label}
        </button>
        <button
          onClick={onNo}
          className="rounded-lg bg-white py-2 text-[11.5px] font-medium text-navy"
        >
          Mejor no
        </button>
      </div>
    </div>
  );
}

function SimulationNote() {
  return (
    <p className="mt-4 px-1 text-center text-[10px] leading-relaxed text-muted">
      El auto avanza simulado sobre un mapa real y el viaje se cierra al llegar.
      El punto azul es tu ubicación: la pide el navegador y solo mientras la
      prendes.
    </p>
  );
}

/** Hora de recogida de cada pasajero: baja mientras el auto se acerca. */
function pickupStatus(progress: number, at: number, meters: number) {
  if (progress >= at + 0.03) return "Ya subió";
  const left = minutesForDistance((at - progress) * meters);
  return left > 0 ? `Recoges en ${left} min` : "Recogiendo ahora";
}

/** Suma minutos a una hora "HH:MM" (para el paso del conductor por tu punto). */
function shiftTime(time: string, minutes: number) {
  const [hours, rest] = time.split(":").map(Number);
  const total = (((hours * 60 + rest + minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(
    total % 60,
  ).padStart(2, "0")}`;
}
