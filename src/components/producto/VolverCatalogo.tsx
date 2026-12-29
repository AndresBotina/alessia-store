"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { Categoria } from "@/lib/productos";
import { pedirRestauracion, urlParaVolver } from "@/lib/ultimo-catalogo";

const sinSuscripcion = () => () => {};

export default function VolverCatalogo({ categoria }: { categoria: Categoria }) {
  const rutaCategoria = `/catalogo/${categoria.slug}`;
  const href = useSyncExternalStore(
    sinSuscripcion,
    () => urlParaVolver(rutaCategoria),
    () => rutaCategoria,
  );

  return (
    <Link
      href={href}
      scroll={false} // la posición la pone el catálogo al montarse
      onNavigate={pedirRestauracion}
      className="inline-flex min-h-11 items-center gap-2 font-medium text-acento underline underline-offset-4 hover:text-acento-oscuro"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M15 5l-7 7 7 7" />
      </svg>
      Volver al catálogo
    </Link>
  );
}
