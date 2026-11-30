/**
 * Los cuatro autos que puede declarar el conductor. Cada uno se dibuja como un
 * SVG con volumen falso (carrocería con degradado, vidrios y sombra), así el
 * marcador del mapa deja de ser un punto y se parece a un auto.
 */

export type VehicleId = "sedan" | "suv" | "camioneta" | "hatchback";

export type Vehicle = {
  id: VehicleId;
  name: string;
  /** Modelo de ejemplo que ven los pasajeros en la ficha del conductor. */
  model: string;
  seats: number;
  maxPassengers: number;
};

export const DEFAULT_VEHICLE: VehicleId = "sedan";

export const VEHICLES: Vehicle[] = [
  {
    id: "sedan",
    name: "Sedán",
    model: "Corolla gris",
    seats: 5,
    maxPassengers: 4,
  },
  {
    id: "suv",
    name: "SUV",
    model: "RAV4 gris",
    seats: 5,
    maxPassengers: 4,
  },
  {
    id: "camioneta",
    name: "Camioneta",
    model: "Hilux gris",
    seats: 5,
    maxPassengers: 3,
  },
  {
    id: "hatchback",
    name: "Hatchback",
    model: "Yaris gris",
    seats: 5,
    maxPassengers: 3,
  },
];

export function vehicleOf(id: VehicleId | null | undefined) {
  return VEHICLES.find((vehicle) => vehicle.id === id) ?? VEHICLES[0];
}

type Art = {
  body: string;
  glass: string;
  bodyPaint: [string, string];
  glassPaint: [string, string];
  wheels: [number, number][];
  wheelRadius: number;
  details: string;
};

const ART: Record<VehicleId, Art> = {
  sedan: {
    body: "M7 49 L8 39 C8 35 11 32 17 31 L39 28 L49 20 C52 18 56 17 61 17 L80 17 C85 17 89 18 92 21 L100 29 L113 32 C118 33 121 36 121 41 L121 49 C121 51 119 52 117 52 L11 52 C9 52 7 51 7 49 Z",
    glass: "M55 25 L62 19 L79 19 L88 25 Z",
    bodyPaint: ["#5d82a8", "#1b3555"],
    glassPaint: ["#eef6fd", "#a5c1da"],
    wheels: [
      [33, 52],
      [97, 52],
    ],
    wheelRadius: 8.5,
    details: `
      <path d="M50 20 C53 18 57 17 62 17 L79 17 C84 17 88 18 91 21" stroke="#ffffff" strokeOpacity=".45" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
      <path d="M66 25v22" stroke="#0b1f3a" strokeOpacity=".22" strokeWidth="1.3"/>
      <rect x="7.5" y="37" width="4.6" height="5" rx="1.7" fill="#e05a5a" opacity=".9"/>
      <rect x="110" y="35" width="8" height="4.6" rx="2" fill="#ffe9a8"/>
    `,
  },
  suv: {
    body: "M7 50 L7 33 C7 29 10 26 16 25 L36 23 L45 14 C47 12 51 11 56 11 L84 11 C89 11 93 12 96 15 L104 25 L115 28 C119 29 121 33 121 38 L121 50 C121 52 119 53 117 53 L11 53 C9 53 7 52 7 50 Z",
    glass: "M51 21 L59 15 L84 15 L95 21 Z",
    bodyPaint: ["#4f8f78", "#154838"],
    glassPaint: ["#eef8f3", "#a7cbbd"],
    wheels: [
      [34, 53],
      [96, 53],
    ],
    wheelRadius: 9.2,
    details: `
      <path d="M57 9.5h30" stroke="#22303d" strokeWidth="2.4" strokeLinecap="round" opacity=".5"/>
      <path d="M70 21v24" stroke="#0b1f3a" strokeOpacity=".22" strokeWidth="1.3"/>
      <rect x="7.5" y="35" width="4.6" height="6" rx="1.7" fill="#e05a5a" opacity=".9"/>
      <rect x="109" y="32" width="8" height="5" rx="2" fill="#ffe9a8"/>
    `,
  },
  camioneta: {
    body: "M6 52 L6 38 C6 36 8 34 11 34 L32 33 L32 18 C32 15 35 13 39 13 L64 13 C68 13 71 15 73 18 L78 32 L101 32 L106 27 C108 22 112 20 116 20 L119 23 C121 26 122 32 122 39 L122 52 C122 54 120 55 118 55 L9 55 C7 55 6 54 6 52 Z",
    glass: "M37 26 L37 20 C37 18 39 16 42 16 L60 16 C63 16 65 17 66 19 L69 26 Z",
    bodyPaint: ["#c58447", "#7a481c"],
    glassPaint: ["#f7f1e6", "#c2b19a"],
    wheels: [
      [26, 55],
      [100, 55],
    ],
    wheelRadius: 9.6,
    details: `
      <rect x="11" y="33.6" width="19" height="6.6" rx="1.2" fill="#0b1f3a" opacity=".22"/>
      <path d="M37 16.5v9.5" stroke="#0b1f3a" strokeOpacity=".18" strokeWidth="1.2"/>
      <rect x="7" y="40" width="4.6" height="6" rx="1.7" fill="#e05a5a" opacity=".9"/>
      <rect x="111" y="30.5" width="8" height="5" rx="2" fill="#ffe9a8"/>
    `,
  },
  hatchback: {
    body: "M15 50 L16 31 C18 23 25 18 34 18 L76 18 C85 18 91 22 95 29 L104 33 C110 35 113 38 113 43 L113 49 C113 51 111 52 109 52 L18 52 C16 52 15 51 15 50 Z",
    glass: "M27 25 L35 19 L74 19 L88 25 Z",
    bodyPaint: ["#b85d64", "#6f242b"],
    glassPaint: ["#fbefef", "#d3b6b9"],
    wheels: [
      [38, 52],
      [94, 52],
    ],
    wheelRadius: 8.5,
    details: `
      <path d="M27 24.6h60" stroke="#ffffff" strokeOpacity=".4" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M62 25v22" stroke="#0b1f3a" strokeOpacity=".22" strokeWidth="1.3"/>
      <rect x="15" y="36" width="4.6" height="6" rx="1.7" fill="#e05a5a" opacity=".9"/>
      <rect x="103" y="34" width="8" height="4.6" rx="2" fill="#ffe9a8"/>
    `,
  },
};

function wheel(cx: number, cy: number, radius: number) {
  return `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="#202836"/><circle cx="${cx}" cy="${cy}" r="${radius * 0.46}" fill="#c9d3df"/>`;
}

/** Dibujo del auto como texto SVG (lo usan React y los marcadores de Leaflet). */
export function vehicleSvg(id: VehicleId, width = 52) {
  const art = ART[id];
  const height = Math.round((width * 68) / 128);

  return `<svg viewBox="0 0 128 68" width="${width}" height="${height}" style="display:block;margin:0 auto;overflow:visible" aria-hidden="true">
    <defs>
      <linearGradient id="v-${id}-body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${art.bodyPaint[0]}"/>
        <stop offset="1" stop-color="${art.bodyPaint[1]}"/>
      </linearGradient>
      <linearGradient id="v-${id}-glass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${art.glassPaint[0]}"/>
        <stop offset="1" stop-color="${art.glassPaint[1]}"/>
      </linearGradient>
    </defs>
    <ellipse cx="64" cy="59" rx="49" ry="4.6" fill="#0b1f3a" opacity=".18"/>
    <path d="${art.body}" fill="url(#v-${id}-body)"/>
    <path d="${art.glass}" fill="url(#v-${id}-glass)"/>
    ${art.details}
    ${art.wheels.map(([cx, cy]) => wheel(cx, cy, art.wheelRadius)).join("")}
  </svg>`;
}

export function VehicleIcon({
  id,
  width = 52,
  className = "",
}: {
  id: VehicleId;
  width?: number;
  className?: string;
}) {
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: vehicleSvg(id, width) }}
    />
  );
}
