"use client";

import Image from "next/image";
import { useEffect, type RefObject } from "react";
import type { Foto } from "@/lib/productos";

type Props = {
  fotos: Foto[];
  nombre: string;
  pistaRef: RefObject<HTMLUListElement | null>;
  indice: number;
  onIndice: (indice: number) => void;
  onElegir: (indice: number) => void;
};

/**
 * Una sola pista con scroll-snap: en celular se desliza con el dedo y en
 * computador la mueven las miniaturas (también las flechas del teclado).
 */
export default function Galeria({ fotos, nombre, pistaRef, indice, onIndice, onElegir }: Props) {
  const varias = fotos.length > 1;

  // Al girar el celular o cambiar el ancho, conserva la foto que se veía.
  useEffect(() => {
    const alinear = () => {
      const pista = pistaRef.current;
      pista?.scrollTo({ left: indice * pista.clientWidth });
    };
    window.addEventListener("resize", alinear);
    return () => window.removeEventListener("resize", alinear);
  }, [indice, pistaRef]);

  return (
    <div>
      <div className="relative overflow-hidden rounded-lg border border-borde bg-superficie has-[ul:focus-visible]:outline-2 has-[ul:focus-visible]:outline-offset-2 has-[ul:focus-visible]:outline-acento">
        <ul
          ref={pistaRef}
          aria-label={`Fotos de ${nombre}`}
          tabIndex={varias ? 0 : undefined}
          onScroll={(e) => {
            const { scrollLeft, clientWidth } = e.currentTarget;
            if (clientWidth > 0) onIndice(Math.round(scrollLeft / clientWidth));
          }}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain outline-none [scrollbar-width:none]"
        >
          {fotos.map((f, i) => (
            <li key={f.src} className="relative aspect-[4/5] w-full shrink-0 snap-center snap-always">
              <Image
                src={f.src}
                alt={f.alt}
                fill
                loading={i === 0 ? "eager" : "lazy"}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </li>
          ))}
        </ul>
        {varias && (
          <p
            role="status"
            className="absolute right-3 bottom-3 rounded-full bg-texto px-3 py-1 text-sm font-medium text-superficie"
          >
            <span className="sr-only">Foto </span>
            {indice + 1} de {fotos.length}
          </p>
        )}
      </div>

      {varias && (
        <ul aria-label="Miniaturas" className="mt-3 hidden flex-wrap gap-3 lg:flex noscript:hidden">
          {fotos.map((f, i) => (
            <li key={f.src}>
              <button
                type="button"
                onClick={() => onElegir(i)}
                aria-current={i === indice ? "true" : undefined}
                className="relative block aspect-[4/5] w-20 overflow-hidden rounded-md border-2 border-transparent opacity-80 hover:opacity-100 aria-current:border-acento aria-current:opacity-100"
              >
                <Image src={f.src} alt="" fill sizes="80px" className="object-cover" />
                <span className="sr-only">
                  Ver foto {i + 1}: {f.alt}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
