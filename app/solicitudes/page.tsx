"use client";

import Link from "next/link";
import { useSession } from "@/components/Session";
import { FEE_PER_SEAT, useRide } from "@/components/Ride";
import { vehicleOf } from "@/components/Vehicles";
import { VerifyGate } from "@/components/VerifyGate";
import { ArrowRight, Check, Clock, MapPin, Users, Wallet, X } from "@/components/Icons";

export default function SolicitudesPage() {
  const { verified } = useSession();
  const ride = useRide();

  if (!verified) return <VerifyGate action="recibir solicitudes" />;

  const closed = ride.stage === "terminado";

  return (
    <div className="px-5 pt-6">
      <header>
        <p className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">
          Conductor
        </p>
        <h1 className="mt-1.5 text-[23px] font-semibold leading-tight tracking-tight text-navy">
          Solicitudes
        </h1>
        <p className="mt-1 text-[13px] leading-relaxed text-muted">
          Tu viaje de las {ride.depart} · {vehicleOf(ride.vehicle).name} → UAndes
          {closed ? " · terminado" : ""}
        </p>
      </header>

      {!ride.published ? (
        <section className="mt-6 rounded-2xl border border-dashed border-line px-4 py-8 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-sand text-muted">
            <Users className="h-5 w-5" />
          </span>
          <p className="mt-3 text-[13px] font-semibold text-navy">
            Aún no publicaste tu viaje de hoy
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
            Cuando lo publiques, las solicitudes de tus compañeros llegan acá.
          </p>
          <Link
            href="/publicar"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2.5 text-[12.5px] font-semibold text-white"
          >
            Publicar viaje <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>
      ) : (
        <>
          {closed && (
            <div className="mt-4 flex items-start gap-2 rounded-2xl bg-amber-soft px-3.5 py-3">
              <Clock className="mt-px h-3.5 w-3.5 shrink-0 text-amber-ink" />
              <p className="text-[10.5px] leading-relaxed text-amber-ink">
                <strong className="font-semibold">Viaje terminado.</strong> Las
                solicitudes quedaron cerradas; la comisión acumulada se
                transfiere el viernes 21/11.
              </p>
            </div>
          )}

          <div className="mt-4 flex items-center justify-between rounded-xl bg-sand px-3.5 py-2.5">
            <span className="flex items-center gap-1.5 text-[11px] text-muted">
              <Users className="h-3.5 w-3.5" />
              {closed ? "0 por responder" : `${ride.pending} por responder`}
            </span>
            <span className="text-[11px] text-muted">
              {ride.accepted} de {ride.seats} asientos
            </span>
          </div>

          <ul className="mt-3 space-y-2">
            {ride.requests.map((request) => (
              <li
                key={request.id}
                className="rounded-2xl border border-line p-3.5"
              >
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mint-soft text-[11.5px] font-semibold text-mint-ink">
                    {request.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-semibold text-navy">
                      {request.name}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-muted">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span className="truncate">{request.point}</span>
                    </p>
                  </div>
                  <p className="shrink-0 text-[13.5px] font-semibold text-navy">
                    {request.price}
                  </p>
                </div>

                {request.status === "pendiente" && !closed ? (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => ride.decide(request.id, "aceptada")}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-navy py-2.5 text-[12px] font-semibold text-white transition hover:bg-navy-2"
                    >
                      <Check className="h-3.5 w-3.5" /> Aceptar
                    </button>
                    <button
                      onClick={() => ride.decide(request.id, "rechazada")}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-line py-2.5 text-[12px] font-medium text-muted transition hover:border-navy/30 hover:text-navy"
                    >
                      <X className="h-3.5 w-3.5" /> Rechazar
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 flex items-center justify-between">
                    <span
                      className={`flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold ${
                        request.status === "aceptada"
                          ? "bg-mint-soft text-mint-ink"
                          : "bg-sand text-muted"
                      }`}
                    >
                      {request.status === "aceptada" ? (
                        <>
                          <Check className="h-3 w-3" /> Aceptada · te paga{" "}
                          {request.price}
                        </>
                      ) : request.status === "rechazada" ? (
                        "Rechazada"
                      ) : (
                        "Sin responder"
                      )}
                    </span>
                    {!closed && (
                      <button
                        onClick={() => ride.decide(request.id, "pendiente")}
                        className="text-[10.5px] font-medium text-muted underline decoration-line underline-offset-4"
                      >
                        Deshacer
                      </button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>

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
                  {ride.accepted === 1 ? "asiento ocupado" : "asientos ocupados"} ·
                  se paga el viernes 21/11
                </p>
              </div>
              <p className="text-[17px] font-semibold tabular-nums text-navy">
                ${ride.commission.toLocaleString("es-CL")}
              </p>
            </div>
            <p className="mt-2.5 text-[10.5px] leading-relaxed text-muted">
              Cada pasajero te paga directo, en efectivo o por transferencia. La
              comisión solo corre por asiento ocupado.
            </p>
          </section>

          {!closed && (
            <Link
              href="/viaje"
              className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-line py-2.5 text-[11.5px] font-medium text-navy transition hover:bg-sand"
            >
              {ride.stage === "en_curso" ? "Ver mi viaje en curso" : "Ir a mi viaje"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}

          {closed && (
            <Link
              href="/publicar"
              className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-navy py-2.5 text-[11.5px] font-semibold text-white transition hover:bg-navy-2"
            >
              Publicar otro viaje <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </>
      )}
    </div>
  );
}
