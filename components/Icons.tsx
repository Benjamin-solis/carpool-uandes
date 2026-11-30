type IconProps = { className?: string };

function svgProps(className?: string) {
  return {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };
}

export function ShieldCheck({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M12 3 5 6v6c0 4.2 2.9 7.6 7 9 4.1-1.4 7-4.8 7-9V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function ArrowRight({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M5 12h13" />
      <path d="m12.5 5.5 6.5 6.5-6.5 6.5" />
    </svg>
  );
}

export function Plus({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

export function Minus({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M5 12h14" />
    </svg>
  );
}

export function X({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </svg>
  );
}

export function Phone({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5Z" />
    </svg>
  );
}

export function MessageCircle({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M20 11.5a7.5 7.5 0 0 1-11 6.7L4 20l1.8-4.6A7.5 7.5 0 1 1 20 11.5Z" />
    </svg>
  );
}

export function Share({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <circle cx="18" cy="5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="19" r="2.5" />
      <path d="m8.3 10.8 7.4-4.3" />
      <path d="m8.3 13.2 7.4 4.3" />
    </svg>
  );
}

export function AlertTriangle({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M12 4.5 3 19.5h18L12 4.5Z" />
      <path d="M12 10v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

export function Check({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}

export function MapPin({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export function Clock({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

export function Users({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 20a5.5 5.5 0 0 1 11 0" />
      <path d="M16 5.2a3.2 3.2 0 0 1 0 5.6" />
      <path d="M17.5 14.6A5.5 5.5 0 0 1 20.5 20" />
    </svg>
  );
}

export function Wallet({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <rect x="3.5" y="6" width="17" height="13" rx="2.6" />
      <path d="M3.5 10.5h17" />
      <path d="M16.5 15h1.5" />
    </svg>
  );
}

export function Mail({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.6" />
      <path d="m4.5 7.5 7.5 5.5 7.5-5.5" />
    </svg>
  );
}

export function Navigation({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="m3.5 11 17-7-7 17-2.5-7.5L3.5 11Z" />
    </svg>
  );
}

export function Car({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M4.5 16.5v-2.9c0-.5.2-1 .6-1.3l2-2.1c.4-.4.9-.7 1.5-.7h6.8c.6 0 1.1.3 1.5.7l2 2.1c.4.3.6.8.6 1.3v2.9" />
      <path d="M3.5 16.5h17v1.7c0 .5-.4.9-.9.9h-1.3a.9.9 0 0 1-.9-.9v-.6H6.6v.6a.9.9 0 0 1-.9.9H4.4a.9.9 0 0 1-.9-.9v-1.7Z" />
      <path d="M6 12.4h12" />
    </svg>
  );
}
