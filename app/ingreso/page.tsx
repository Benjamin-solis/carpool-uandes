"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Check, Mail, ShieldCheck, X } from "@/components/Icons";
import { DIRECTORIO, useSession, type Student } from "@/components/Session";

type Phase = "form" | "checking" | "ok" | "rejected";

export default function IngresoPage() {
  const { local: verifiedLocal, signIn, signOut } = useSession();
  const [local, setLocal] = useState(verifiedLocal ?? "");
  const [phase, setPhase] = useState<Phase>("form");
  const [student, setStudent] = useState<Student | null>(null);
  const [submitted, setSubmitted] = useState("");
  const [touched, setTouched] = useState(false);

  // Acepta tanto "benjamin.solis" como el correo completo pegado.
  const clean = local
    .trim()
    .toLowerCase()
    .replace(/@.*$/, "")
    .replace(/\s+/g, "");
  const valid = /^[a-z0-9]+([._-][a-z0-9]+)+$/.test(clean);

  // El campo arranca con el correo de la sesión ya verificada.
  useEffect(() => {
    if (phase === "form") setLocal(verifiedLocal ?? "");
  }, [phase, verifiedLocal]);

  useEffect(() => {
    if (phase !== "checking") return;
    const timer = setTimeout(() => {
      const found = DIRECTORIO[submitted] ?? null;
      setStudent(found);
      setPhase(found ? "ok" : "rejected");
    }, 1700);
    return () => clearTimeout(timer);
  }, [phase, submitted]);

  function submit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    if (!valid) return;
    setSubmitted(clean);
    setPhase("checking");
  }

  function reset() {
    setPhase("form");
    setStudent(null);
    setLocal("");
    setTouched(false);
  }

  if (phase === "checking") {
    return (
      <div className="px-6 pt-10">
        <div className="flex flex-col items-center text-center">
          <span className="relative grid h-20 w-20 place-items-center">
            <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-line border-t-navy" />
            <ShieldCheck className="h-7 w-7 text-navy" />
          </span>
          <h1 className="mt-5 text-[20px] font-semibold tracking-tight text-navy">
            Revisando tu matrícula
          </h1>
          <p className="mt-1.5 text-[13px] font-medium text-ink">
            {submitted}@uandes.cl
          </p>
        </div>

        <ul className="mt-7 space-y-2">
          <li className="flex items-center gap-2.5 rounded-xl border border-line px-3 py-2.5">
            <Check className="h-4 w-4 shrink-0 text-mint" />
            <span className="flex-1 text-[12px] text-ink">
              Correo del dominio uandes.cl
            </span>
            <span className="text-[10.5px] text-muted">listo</span>
          </li>
          <li className="flex items-center gap-2.5 rounded-xl border border-line bg-sand px-3 py-2.5">
            <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-line border-t-navy" />
            <span className="flex-1 text-[12px] text-ink">
              Matrícula vigente 2026
            </span>
            <span className="text-[10.5px] text-muted">revisando</span>
          </li>
          <li className="flex items-center gap-2.5 rounded-xl border border-line px-3 py-2.5 opacity-45">
            <span className="h-4 w-4 shrink-0 rounded-full border-2 border-line" />
            <span className="flex-1 text-[12px] text-ink">Entras a la app</span>
          </li>
        </ul>
      </div>
    );
  }

  if (phase === "ok" && student) {
    return (
      <div className="px-5 pt-8">
        <div className="flex flex-col items-center px-2 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-mint-soft">
            <Check className="h-7 w-7 text-mint-ink" />
          </span>
          <h1 className="mt-3.5 text-[22px] font-semibold leading-tight tracking-tight text-navy">
            Eres alumno UAndes
          </h1>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
            Verificado con la lista de alumnos regulares.
          </p>
        </div>

        <section className="mt-5 rounded-2xl border border-line p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-mint-soft text-[12px] font-semibold text-mint-ink">
              {student.initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold text-navy">
                {student.name}
              </p>
              <p className="mt-0.5 truncate text-[11.5px] text-muted">
                {student.career} · {student.year}
              </p>
            </div>
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-mint-soft px-2 py-1 text-[10px] font-semibold text-mint-ink">
              <ShieldCheck className="h-3 w-3" /> Verificado
            </span>
          </div>
          <p className="mt-3 truncate border-t border-line pt-3 text-[11.5px] text-muted">
            {submitted}@uandes.cl
          </p>
        </section>

        <p className="mt-3 px-1 text-[10.5px] leading-relaxed text-muted">
          Los demás alumnos solo ven tu nombre y tu carrera, nunca tu correo
          completo.
        </p>

        <Link
          href="/"
          onClick={() => signIn(submitted)}
          className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-navy py-3.5 text-[13.5px] font-semibold text-white transition hover:bg-navy-2"
        >
          Entrar a buscar viajes <ArrowRight className="h-4 w-4" />
        </Link>
        <button
          onClick={() => {
            signOut();
            reset();
          }}
          className="mt-2 w-full py-2 text-[11.5px] font-medium text-muted underline decoration-line underline-offset-4"
        >
          Usar otra cuenta
        </button>
      </div>
    );
  }

  if (phase === "rejected") {
    return (
      <div className="px-5 pt-8">
        <div className="flex flex-col items-center px-2 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-amber-soft">
            <X className="h-7 w-7 text-amber-ink" />
          </span>
          <h1 className="mt-3.5 text-[21px] font-semibold leading-tight tracking-tight text-navy">
            No encontramos tu matrícula
          </h1>
          <p className="mt-1.5 text-[13px] font-medium text-ink">
            {submitted}@uandes.cl
          </p>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
            No aparece como alumno regular este semestre. Puede ser un error al
            escribir el correo o una matrícula que aún no se carga; si es tu
            caso, escribe a coordinación de alumnos.
          </p>
        </div>

        <button
          onClick={() => {
            setPhase("form");
            setTouched(false);
          }}
          className="mt-5 w-full rounded-xl bg-navy py-3.5 text-[13.5px] font-semibold text-white transition hover:bg-navy-2"
        >
          Probar con otro correo
        </button>
      </div>
    );
  }

  return (
    <div className="px-5 pt-6">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">
        Solo alumnos UAndes
      </p>
      <h1 className="mt-1.5 text-[24px] font-semibold leading-tight tracking-tight text-navy">
        Entra con tu correo de la U
      </h1>
      <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
        Confirmamos tu matrícula con el correo institucional. No pedimos
        contraseña ni documentos.
      </p>

      <form onSubmit={submit} className="mt-5">
        <label className="block">
          <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">
            Correo institucional
          </span>
          <div
            className={`mt-1 flex items-center rounded-xl border bg-sand px-3 transition focus-within:bg-white ${
              touched && !valid
                ? "border-amber-ink/45"
                : "border-line focus-within:border-navy/40"
            }`}
          >
            <Mail className="h-4 w-4 shrink-0 text-muted" />
            <input
              value={local}
              onChange={(event) => {
                setLocal(event.target.value);
                setTouched(false);
              }}
              inputMode="email"
              autoComplete="email"
              placeholder="nombre.apellido"
              aria-label="Correo institucional"
              className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-[13.5px] text-ink outline-none placeholder:text-muted/60"
            />
            <span className="shrink-0 border-l border-line pl-2 text-[12px] font-medium text-muted">
              @uandes.cl
            </span>
          </div>
        </label>

        {touched && !valid && (
          <p className="mt-1.5 text-[10.5px] leading-relaxed text-amber-ink">
            Escribe tu correo completo, por ejemplo{" "}
            <span className="font-semibold">nombre.apellido</span>.
          </p>
        )}

        <button
          type="submit"
          disabled={clean.length === 0}
          className="mt-3 w-full rounded-xl bg-navy py-3.5 text-[13.5px] font-semibold text-white transition hover:bg-navy-2 disabled:cursor-not-allowed disabled:bg-navy/30"
        >
          Continuar
        </button>

        <p className="mt-4 rounded-2xl border border-dashed border-line px-3.5 py-3 text-[10.5px] leading-relaxed text-muted">
          <span className="font-semibold uppercase tracking-[0.08em]">
            Datos de prueba
          </span>
          <br />
          <span className="font-medium text-ink">camila.rojas</span> o{" "}
          <span className="font-medium text-ink">benjamin.solis</span> entran como
          alumnos; <span className="font-medium text-ink">juan.perez</span> no
          aparece en la lista.
        </p>
      </form>
    </div>
  );
}
