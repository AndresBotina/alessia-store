import { tienda } from "@/config/tienda";
import { formatearPrecio } from "@/lib/formato";
import type { Producto } from "@/lib/productos";

// Textos que se envían por WhatsApp. `enlaceWhatsApp` los codifica.

type DatosPedido = Pick<Producto, "slug" | "nombre" | "precio">;

export const MENSAJE_DUDAS = "Hola, tengo una pregunta.";

export function urlProducto(slug: string): string {
  return `${tienda.urlSitio}/producto/${slug}`;
}

/** Sin JavaScript no hay talla ni color elegidos, y esas líneas se omiten. */
export function mensajePedido(p: DatosPedido, talla?: string, color?: string): string {
  return [
    "Hola, quiero pedir esta prenda:",
    p.nombre,
    talla && `Talla: ${talla}`,
    color && `Color: ${color}`,
    `Precio: ${formatearPrecio(p.precio)}`,
    urlProducto(p.slug),
  ]
    .filter(Boolean)
    .join("\n");
}

export function mensajeDisponibilidad(p: DatosPedido): string {
  return [
    "Hola, quiero saber si esta prenda volverá a estar disponible:",
    p.nombre,
    urlProducto(p.slug),
  ].join("\n");
}
