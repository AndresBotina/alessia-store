"use client";

import { useId, useRef } from "react";
import OpcionesFiltros from "@/components/catalogo/OpcionesFiltros";
import PanelFiltros from "@/components/catalogo/PanelFiltros";
import TarjetaProducto from "@/components/TarjetaProducto";
import {
  alternarOpcion,
  contarActivos,
  ESTADO_INICIAL,
  filtrarProductos,
  ORDENES,
  ordenarProductos,
  SELECCION_VACIA,
  textoResultados,
  type EstadoCatalogo,
  type Filtro,
  type Orden,
  type ProductoCatalogo,
  type Seleccion,
} from "@/lib/catalogo";

type Props = {
  productos: ProductoCatalogo[];
  filtros: Filtro[];
  estado?: EstadoCatalogo;
  /**
   * Sin esta función es la vista estática del HTML exportado: los controles
   * solo reservan su espacio y, si no hay JavaScript, desaparecen.
   */
  onCambiar?: (estado: EstadoCatalogo, opciones?: { reemplazar: boolean }) => void;
};

const claseBotonTexto =
  "min-h-11 font-medium text-texto underline underline-offset-4 hover:text-acento-oscuro";

export default function VistaCatalogo({
  productos,
  filtros,
  estado = ESTADO_INICIAL,
  onCambiar,
}: Props) {
  const idOrden = useId();
  const resumenRef = useRef<HTMLParagraphElement>(null);
  const { seleccion, orden } = estado;
  const estatica = !onCambiar;
  const claseControles = estatica ? "invisible noscript:hidden" : "";

  const resultados = ordenarProductos(filtrarProductos(productos, seleccion), orden);
  const activos = filtros.flatMap((filtro) =>
    filtro.opciones
      .filter((o) => seleccion[filtro.clave].includes(o.slug))
      .map((opcion) => ({ filtro, opcion })),
  );

  const filtrar = (nueva: Seleccion) => onCambiar?.({ seleccion: nueva, orden });

  // Estos botones desaparecen al usarlos: el foco pasa al resumen para que
  // quien navega con teclado no vuelva al inicio de la página.
  function quitar(nueva: Seleccion) {
    filtrar(nueva);
    resumenRef.current?.focus();
  }

  return (
    <div data-vista-estatica={estatica ? "" : undefined} className="mt-6 lg:flex lg:gap-8">
      {filtros.length > 0 && (
        <aside
          aria-label="Filtros"
          className={`hidden w-56 shrink-0 self-start lg:block lg:p-1 ${claseControles}`}
        >
          <OpcionesFiltros
            filtros={filtros}
            seleccion={seleccion}
            onAlternar={(filtro, slug) => filtrar(alternarOpcion(seleccion, filtro, slug))}
          />
        </aside>
      )}

      {/* El alto mínimo evita que el pie de página salte al filtrar. */}
      <section
        aria-label="Productos"
        className={`min-w-0 flex-1 ${filtros.length > 0 ? "min-h-dvh" : ""}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          {filtros.length > 0 && (
            <div className={`lg:hidden ${claseControles}`}>
              <PanelFiltros
                productos={productos}
                filtros={filtros}
                seleccion={seleccion}
                onAplicar={(nueva) =>
                  onCambiar?.({ seleccion: nueva, orden }, { reemplazar: true })
                }
              />
            </div>
          )}

          <p
            ref={resumenRef}
            role="status"
            aria-atomic="true"
            tabIndex={-1}
            className="order-last w-full lg:order-none lg:w-auto"
          >
            {textoResultados(resultados.length)}
            {/* Así el anuncio cambia aunque la cantidad sea la misma. */}
            <span className="sr-only">
              {activos.length > 0 &&
                `. Filtros: ${activos.map((a) => `${a.filtro.titulo} ${a.opcion.nombre}`).join(", ")}`}
              {`. Orden: ${ORDENES.find((o) => o.valor === orden)?.nombre}.`}
            </span>
          </p>

          {productos.length > 1 && (
            <div className={`flex items-center gap-2 lg:ml-auto ${claseControles}`}>
              <label htmlFor={idOrden} className="max-sm:sr-only">
                Ordenar por
              </label>
              <select
                id={idOrden}
                value={orden}
                onChange={(e) => onCambiar?.({ seleccion, orden: e.target.value as Orden })}
                className="h-11 rounded-md border border-texto/70 bg-superficie px-3"
              >
                {ORDENES.map((o) => (
                  <option key={o.valor} value={o.valor}>
                    {o.nombre}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {activos.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <ul aria-label="Filtros activos" className="flex flex-wrap gap-2">
              {activos.map(({ filtro, opcion }) => (
                <li key={`${filtro.clave}-${opcion.slug}`}>
                  <button
                    type="button"
                    onClick={() => quitar(alternarOpcion(seleccion, filtro, opcion.slug))}
                    className="flex min-h-11 items-center gap-2 rounded-full border border-texto/70 bg-superficie px-4 text-sm hover:border-acento-oscuro hover:text-acento-oscuro"
                  >
                    <span className="sr-only">Quitar </span>
                    {filtro.titulo}: {opcion.nombre}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    >
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => quitar(SELECCION_VACIA)} className={claseBotonTexto}>
              Limpiar filtros
            </button>
          </div>
        )}

        {resultados.length > 0 ? (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {resultados.map((p, i) => (
              <li key={p.slug}>
                <TarjetaProducto producto={p} nivelTitulo="h2" cargaInmediata={i < 4} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4 rounded-lg border border-borde bg-superficie px-4 py-12 text-center">
            <p className="font-titulo text-xl font-semibold">
              {contarActivos(seleccion) > 0
                ? "Ningún producto cumple con todos los filtros"
                : "Todavía no hay productos en esta categoría"}
            </p>
            {contarActivos(seleccion) > 0 && (
              <>
                <p className="mt-2">Quita alguno o límpialos para ver todo el catálogo.</p>
                <button
                  type="button"
                  onClick={() => quitar(SELECCION_VACIA)}
                  className="mt-5 min-h-11 rounded-md bg-acento px-5 font-medium text-superficie hover:bg-acento-oscuro"
                >
                  Limpiar filtros
                </button>
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
