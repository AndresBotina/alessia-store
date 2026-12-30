import { tienda } from "@/config/tienda";

// Vista previa al compartir un enlace. Las imágenes las genera
// app/compartir/[imagen]/route.tsx al compilar.

export const TAMANO_COMPARTIR = { width: 1200, height: 630 };

/** `nombre` es "inicio" o el slug de un producto. */
export function imagenCompartir(nombre: string, alt: string) {
  return {
    url: `${tienda.urlSitio}/compartir/${nombre}.jpg`,
    ...TAMANO_COMPARTIR,
    type: "image/jpeg",
    alt,
  };
}
