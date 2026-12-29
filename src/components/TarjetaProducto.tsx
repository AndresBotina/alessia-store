import Image from "next/image";
import { formatearPrecio } from "@/lib/formato";
import type { Producto } from "@/lib/productos";

type Props = {
  producto: Producto;
  /** Nivel del título según la página donde se use. */
  nivelTitulo?: "h2" | "h3";
};

// Fase 3: esta tarjeta enlazará a /producto/[slug]. Por ahora no enlaza.
export default function TarjetaProducto({ producto, nivelTitulo = "h3" }: Props) {
  const Titulo = nivelTitulo;
  const foto = producto.fotos[0];

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-borde bg-superficie">
      <div className="relative aspect-[4/5] bg-fondo">
        <Image
          src={foto.src}
          alt={foto.alt}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
        {!producto.disponible && (
          <span className="absolute top-3 left-3 rounded-full bg-texto px-3 py-1 text-xs font-medium text-superficie">
            Agotado
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-sm">{producto.tipo}</p>
        <Titulo className="text-lg leading-snug font-semibold">{producto.nombre}</Titulo>
        <p className="text-lg font-semibold text-acento">
          {formatearPrecio(producto.precio)}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-2 text-sm">
          <ul className="flex items-center gap-1.5" aria-label="Colores disponibles">
            {producto.colores.map((c) => (
              <li key={c.nombre} className="flex">
                <span
                  aria-hidden="true"
                  title={c.nombre}
                  className="h-5 w-5 rounded-full ring-1 ring-texto/30"
                  style={{ backgroundColor: c.hex }}
                />
                <span className="sr-only">{c.nombre}</span>
              </li>
            ))}
          </ul>
          <p>
            <span className="sr-only">Tallas: </span>
            {producto.tallas.join(" · ")}
          </p>
        </div>
      </div>
    </article>
  );
}
