import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { SessionProvider } from "@/components/Session";
import { RideProvider } from "@/components/Ride";

export const metadata: Metadata = {
  title: "Carpool UAndes · Prototipo",
  description:
    "Prototipo visual: publicar un viaje, buscar asiento y seguir el viaje en curso.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="font-sans text-ink">
        <SessionProvider>
          <RideProvider>
            <div className="phone">
              <div className="bg-navy px-4 py-1.5 text-center text-[9.5px] font-medium uppercase tracking-[0.16em] text-white/50">
                Prototipo visual · datos ficticios
              </div>
              <main className="pb-20">{children}</main>
              <Nav />
            </div>
          </RideProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
