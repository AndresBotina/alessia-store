import type { MetadataRoute } from "next";
import { tienda } from "@/config/tienda";

export const dynamic = "force-static";

/** Da a Android el ícono del acceso directo; el sitio se abre en el navegador. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: tienda.nombre,
    short_name: tienda.nombre,
    lang: "es-CO",
    start_url: "/",
    display: "browser",
    background_color: "#faf5ee",
    theme_color: "#faf5ee",
    icons: [
      { src: "/iconos/icono-192.png", sizes: "192x192", type: "image/png" },
      { src: "/iconos/icono-512.png", sizes: "512x512", type: "image/png" },
      { src: "/iconos/icono-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
