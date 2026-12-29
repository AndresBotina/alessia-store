import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import Encabezado from "@/components/Encabezado";
import PiePagina from "@/components/PiePagina";
import { tienda } from "@/config/tienda";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${tienda.nombre} | Pijamas`,
    template: `%s | ${tienda.nombre}`,
  },
  description: "Catálogo de pijamas. Haz tu pedido por WhatsApp.",
};

export const viewport: Viewport = {
  themeColor: "#faf5ee",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-CO"
      className={`${fraunces.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-superficie focus:px-4 focus:py-2 focus:text-texto focus:shadow"
        >
          Saltar al contenido
        </a>
        <Encabezado />
        <main id="contenido" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <PiePagina />
      </body>
    </html>
  );
}
