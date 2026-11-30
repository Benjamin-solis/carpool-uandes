"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Student = {
  name: string;
  initials: string;
  career: string;
  year: string;
};

/** Lista ficticia de alumnos regulares: así se vería la validación real. */
export const DIRECTORIO: Record<string, Student> = {
  "benjamin.solis": {
    name: "Benjamín Solís",
    initials: "BS",
    career: "Ingeniería Civil",
    year: "5.º año",
  },
  "camila.rojas": {
    name: "Camila Rojas",
    initials: "CR",
    career: "Ingeniería Comercial",
    year: "6.º año",
  },
  "josefa.vidal": {
    name: "Josefa Vidal",
    initials: "JV",
    career: "Derecho",
    year: "3.º año",
  },
};

const STORAGE_KEY = "carpool-uandes-alumno";

type SessionValue = {
  /** Parte local del correo, o null si no hay sesión verificada. */
  local: string | null;
  student: Student | null;
  email: string | null;
  firstName: string | null;
  verified: boolean;
  signIn: (local: string) => void;
  signOut: () => void;
};

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [local, setLocal] = useState<string | null>(null);

  // La sesión sobrevive a recargas: se lee después de montar para no romper la hidratación.
  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && DIRECTORIO[stored]) setLocal(stored);
  }, []);

  const value = useMemo(() => {
    const student = local ? DIRECTORIO[local] ?? null : null;
    return {
      local,
      student,
      email: local ? `${local}@uandes.cl` : null,
      firstName: student ? student.name.split(" ")[0] : null,
      verified: Boolean(student),
      signIn(next: string) {
        if (!DIRECTORIO[next]) return;
        setLocal(next);
        window.localStorage.setItem(STORAGE_KEY, next);
      },
      signOut() {
        setLocal(null);
        window.localStorage.removeItem(STORAGE_KEY);
      },
    };
  }, [local]);

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) {
    throw new Error("useSession necesita estar dentro de SessionProvider");
  }
  return session;
}
