import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import BotonFlotante from "@/components/BotonFlotante";
import Encabezado from "@/components/Encabezado";
import PiePagina from "@/components/PiePagina";
import { contenido } from "@/config/contenido";
import { tienda } from "@/config/tienda";
import { CLAVES_FILTRO } from "@/lib/catalogo";
import { imagenCompartir } from "@/lib/compartir";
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
  metadataBase: new URL(tienda.urlSitio),
  title: {
    default: `${tienda.nombre} | Pijamas`,
    template: `%s | ${tienda.nombre}`,
  },
  description: "Catálogo de pijamas. Haz tu pedido por WhatsApp.",
  // Las páginas que no definen openGraph (todas menos las fichas) usan este.
  openGraph: {
    type: "website",
    siteName: tienda.nombre,
    locale: "es_CO",
    images: [imagenCompartir("inicio", `${tienda.nombre}. ${contenido.portada.titulo}`)],
  },
  twitter: { card: "summary_large_image" },
  robots: tienda.sitioProvisional ? { index: false, follow: false } : undefined,
};

// Un enlace con filtros muestra primero el HTML estático, que trae todos los
// productos. Este script corre antes del primer pintado y marca <html> para
// que globals.css oculte esa grilla hasta que se apliquen los filtros.
const marcarUrlConFiltros = `if(/[?&](${[...CLAVES_FILTRO, "orden"].join("|")})=/.test(location.search))document.documentElement.dataset.urlConFiltros=""`;

export const viewport: Viewport = {
  themeColor: "#faf5ee",
  // Necesario para que env(safe-area-inset-*) tenga valor en iPhone.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-CO"
      suppressHydrationWarning // el script de abajo agrega un atributo
      className={`${fraunces.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <script dangerouslySetInnerHTML={{ __html: marcarUrlConFiltros }} />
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
        <BotonFlotante />
      </body>
    </html>
  );
}
