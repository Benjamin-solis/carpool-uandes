"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck } from "@/components/Icons";

/** Bloquea una pantalla hasta que haya sesión de alumno verificado. */
export function VerifyGate({ action }: { action: string }) {
  return (
    <div className="px-5 pt-10 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-amber-soft">
        <ShieldCheck className="h-7 w-7 text-amber-ink" />
      </span>
      <h1 className="mt-3.5 text-[21px] font-semibold leading-tight tracking-tight text-navy">
        Verifica tu correo
      </h1>
      <p className="mx-auto mt-1.5 max-w-[280px] text-[12px] leading-relaxed text-muted">
        Para {action} necesitas ser alumno regular de la UAndes. Se confirma con
        tu correo institucional, sin documentos ni contraseña.
      </p>
      <Link
        href="/ingreso"
        className="mt-5 flex items-center justify-center gap-1.5 rounded-xl bg-navy py-3.5 text-[13.5px] font-semibold text-white transition hover:bg-navy-2"
      >
        Ingresar con correo UAndes <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
