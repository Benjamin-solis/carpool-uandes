"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Leg } from "@/components/Route";
import { DEFAULT_VEHICLE, type VehicleId } from "@/components/Vehicles";

export const FEE_PER_SEAT = 300;

export type RequestStatus = "pendiente" | "aceptada" | "rechazada";

export type RideRequest = {
  id: string;
  name: string;
  initials: string;
  point: string;
  /** Fracción de la ruta donde hay que recogerlo (0–1). */
  at: number;
  price: string;
  status: RequestStatus;
};

/** Asiento que reservó el alumno como pasajero. */
export type SeatBooking = {
  driver: string;
  depart: string;
  point: string;
  /** Fracción del recorrido donde se sube (0–1). */
  at?: number;
  /** Auto del conductor: se dibuja en el mapa y en su ficha. */
  vehicle: VehicleId;
  price: string;
  pay: "efectivo" | "transferencia";
};

/** Aviso pasajero: solo vive en memoria, se muestra una vez por acción. */
export type RideNotice = "conductor" | "pasajero";

/** Etapa del viaje del conductor: publicado, ya salió, o terminado. */
export type TripStage = "publicado" | "en_curso" | "terminado";

/** Solicitudes ficticias que llegan al viaje publicado. */
const SEED: RideRequest[] = [
  {
    id: "valentina",
    name: "Valentina Soto",
    initials: "VS",
    point: "Av. Apoquindo 5400",
    at: 0.22,
    price: "$1.900",
    status: "pendiente",
  },
  {
    id: "martin",
    name: "Martín Aguirre",
    initials: "MA",
    point: "Tomás Moro esq. Colón",
    at: 0.55,
    price: "$1.900",
    status: "pendiente",
  },
];

type RideState = {
  published: boolean;
  stage: TripStage;
  depart: string;
  seats: number;
  /** Auto declarado por el conductor. */
  vehicle: VehicleId;
  /** Trazado por calles calculado al publicar: lo dibuja el viaje en curso. */
  leg: Leg | null;
  decisions: Record<string, RequestStatus>;
  booking: SeatBooking | null;
};

const INITIAL: RideState = {
  published: false,
  stage: "publicado",
  depart: "07:30",
  seats: 3,
  vehicle: DEFAULT_VEHICLE,
  leg: null,
  decisions: {},
  booking: null,
};

const STORAGE_KEY = "carpool-uandes-viaje";

type RideValue = RideState & {
  requests: RideRequest[];
  pending: number;
  accepted: number;
  commission: number;
  /** El viaje del conductor sigue abierto (publicado o ya salió). */
  driverActive: boolean;
  /** Hay algo que seguir: viaje propio abierto o asiento reservado. */
  inRide: boolean;
  notice: RideNotice | null;
  dismissNotice: () => void;
  publish: (
    depart: string,
    seats: number,
    leg?: Leg | null,
    vehicle?: VehicleId,
  ) => void;
  startTrip: () => void;
  endTrip: () => void;
  cancelTrip: () => void;
  bookSeat: (booking: SeatBooking) => void;
  clearBooking: () => void;
  decide: (id: string, status: RequestStatus) => void;
};

const RideContext = createContext<RideValue | null>(null);

export function RideProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RideState>(INITIAL);
  const [notice, setNotice] = useState<RideNotice | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return;
    try {
      const parsed = JSON.parse(stored) as Partial<RideState>;
      setState({
        ...INITIAL,
        ...parsed,
        leg: parsed.leg ?? null,
        vehicle: parsed.vehicle ?? DEFAULT_VEHICLE,
        decisions: parsed.decisions ?? {},
        booking: parsed.booking ?? null,
        stage: parsed.stage ?? "publicado",
      });
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  function save(next: RideState) {
    setState(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  const requests = SEED.map((request) => ({
    ...request,
    status: state.decisions[request.id] ?? "pendiente",
  }));
  const accepted = requests.filter((r) => r.status === "aceptada").length;

  const value: RideValue = {
    ...state,
    requests,
    pending: requests.filter((r) => r.status === "pendiente").length,
    accepted,
    commission: accepted * FEE_PER_SEAT,
    driverActive: state.published && state.stage !== "terminado",
    inRide: Boolean(state.booking) || (state.published && state.stage !== "terminado"),
    notice,
    dismissNotice: () => setNotice(null),
    publish: (depart, seats, nextLeg, nextVehicle) => {
      save({
        ...state,
        published: true,
        stage: "publicado",
        depart,
        seats,
        vehicle: nextVehicle ?? state.vehicle,
        // Si el ruteo falló, se conserva el trazado que ya estaba guardado.
        leg: nextLeg?.points ? nextLeg : state.leg,
      });
      setNotice("conductor");
    },
    startTrip: () => save({ ...state, published: true, stage: "en_curso" }),
    endTrip: () => save({ ...state, stage: "terminado" }),
    cancelTrip: () =>
      save({ ...state, published: false, stage: "publicado", decisions: {} }),
    bookSeat: (booking) => {
      save({ ...state, booking });
      setNotice("pasajero");
    },
    clearBooking: () => save({ ...state, booking: null }),
    decide: (id, status) =>
      save({ ...state, decisions: { ...state.decisions, [id]: status } }),
  };

  return <RideContext.Provider value={value}>{children}</RideContext.Provider>;
}

export function useRide() {
  const ride = useContext(RideContext);
  if (!ride) throw new Error("useRide necesita estar dentro de RideProvider");
  return ride;
}
