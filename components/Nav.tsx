"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRide } from "@/components/Ride";
import { ArrowRight, X } from "@/components/Icons";

const ITEMS = [
  { href: "/", label: "Buscar", d: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm6-2 4 4" },
  { href: "/publicar", label: "Publicar", d: "M12 5v14M5 12h14" },
  {
    href: "/viaje",
    label: "En curso",
    d: "M3.5 11 20.5 4l-7 16.5-2.5-7.5-7.5-2Z",
  },
];

const TOASTS = {
  conductor: {
    title: "Viaje publicado",
    text: "«En curso» ya está abajo, con tus solicitudes.",
    href: "/solicitudes",
    cta: "Ver",
  },
  pasajero: {
    title: "Reserva confirmada",
    text: "Sigue el viaje desde «En curso», aquí abajo.",
    href: "/viaje",
    cta: "Seguir",
  },
} as const;

export function Nav() {
  const pathname = usePathname();
  const { inRide, notice, dismissNotice } = useRide();

  // "En curso" solo existe si hay un viaje propio o un asiento reservado.
  const items = inRide ? ITEMS : ITEMS.filter((item) => item.href !== "/viaje");
  const toast = notice ? TOASTS[notice] : null;

  return (
    <>
      {toast && (
        <div className="fixed bottom-[72px] left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-4">
          <div className="toast-in flex items-center gap-2.5 rounded-2xl bg-navy px-3.5 py-2.5 text-white shadow-[0_18px_32px_-18px_rgba(11,31,58,0.8)]">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/10 text-mint">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-semibold leading-tight">
                {toast.title}
              </p>
              <p className="mt-0.5 text-[10.5px] leading-snug text-white/60">
                {toast.text}
              </p>
            </div>
            <Link
              href={toast.href}
              onClick={dismissNotice}
              className="shrink-0 rounded-lg bg-white px-2.5 py-1.5 text-[10.5px] font-semibold text-navy"
            >
              {toast.cta}
            </Link>
            <button
              onClick={dismissNotice}
              aria-label="Cerrar aviso"
              className="shrink-0 text-white/40 transition hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <ul className={inRide ? "grid grid-cols-3" : "grid grid-cols-2"}>
          {items.map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-1 py-2.5 text-[10.5px] font-medium transition ${
                    active ? "text-navy" : "text-muted"
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={active ? 2 : 1.7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-[19px] w-[19px]"
                    aria-hidden="true"
                  >
                    <path d={item.d} />
                    {item.href === "/" && (
                      <circle cx="11" cy="11" r="0.6" fill="currentColor" />
                    )}
                  </svg>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
