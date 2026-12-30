import Image from "next/image";
import Link from "next/link";
import MuestraColor from "@/components/MuestraColor";
import { formatearPrecio } from "@/lib/formato";
import type { ProductoCatalogo } from "@/lib/catalogo";

type Props = {
  producto: ProductoCatalogo;
  /** Nivel del título según la página donde se use. */
  nivelTitulo?: "h2" | "h3";
  /** Para las primeras tarjetas, que se ven sin desplazarse. */
  cargaInmediata?: boolean;
};

const MAX_COLORES = 4;

// Toda la tarjeta es clicable: el enlace del título se extiende con after:.
export default function TarjetaProducto({
  producto,
  nivelTitulo = "h3",
  cargaInmediata = false,
}: Props) {
  const Titulo = nivelTitulo;
  const foto = producto.fotos[0];
  const visibles = producto.colores.slice(0, MAX_COLORES);
  const restantes = producto.colores.slice(MAX_COLORES);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-borde bg-superficie has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-acento">
      <div className="relative aspect-[3/4] overflow-hidden bg-fondo">
        <Image
          src={foto.src}
          alt={foto.alt}
          fill
          loading={cargaInmediata ? "eager" : "lazy"}
          sizes="(min-width: 768px) 33vw, 50vw"
          className="object-cover duration-300 motion-safe:transition-transform motion-safe:group-hover:scale-[1.02]"
        />
        {!producto.disponible && (
          <span className="absolute top-3 left-3 rounded-full bg-texto px-3 py-1 text-xs font-medium text-superficie">
            Agotado
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
        <Titulo className="leading-snug font-semibold sm:text-lg">
          <Link
            href={`/producto/${producto.slug}`}
            className="outline-none group-hover:text-acento-oscuro after:absolute after:inset-0"
          >
            {producto.nombre}
          </Link>
        </Titulo>
        <p className="font-semibold text-texto sm:text-lg">
          {formatearPrecio(producto.precio)}
        </p>
        <ul className="mt-auto flex items-center gap-1.5 pt-1.5" aria-label="Colores">
          {visibles.map((c) => (
            <li key={c.nombre} className="flex items-center gap-2 text-sm">
              <MuestraColor tonos={c.tonos} />
              {/* Con varios colores solo caben las muestras. */}
              <span className={producto.colores.length > 1 ? "sr-only" : ""}>{c.nombre}</span>
            </li>
          ))}
          {restantes.length > 0 && (
            <li className="text-sm">
              <span aria-hidden="true">+{restantes.length}</span>
              <span className="sr-only">{restantes.map((c) => c.nombre).join(", ")}</span>
            </li>
          )}
        </ul>
      </div>
    </article>
  );
}
