"use client";

import { useEffect, useId, useRef, useState } from "react";
import OpcionesFiltros from "@/components/catalogo/OpcionesFiltros";
import {
  alternarOpcion,
  contarActivos,
  filtrarProductos,
  SELECCION_VACIA,
  type Filtro,
  type ProductoCatalogo,
  type Seleccion,
} from "@/lib/catalogo";

type Props = {
  productos: ProductoCatalogo[];
  filtros: Filtro[];
  seleccion: Seleccion;
  onAplicar: (seleccion: Seleccion) => void;
};

/**
 * Filtros en celular y tablet. Los cambios son un borrador: solo "Ver N
 * resultados" los aplica; cualquier otra forma de cerrar los descarta.
 */
export default function PanelFiltros({ productos, filtros, seleccion, onAplicar }: Props) {
  const idTitulo = useId();
  const dialogoRef = useRef<HTMLDialogElement>(null);
  const botonRef = useRef<HTMLButtonElement>(null);
  const [borrador, setBorrador] = useState(seleccion);

  const activos = contarActivos(seleccion);
  const total = filtrarProductos(productos, borrador).length;
  const textoTotal = total === 1 ? "1 resultado" : `${total} resultados`;
  const cerrar = () => dialogoRef.current?.close();

  function abrir() {
    setBorrador(seleccion); // descarta el borrador anterior
    dialogoRef.current?.showModal();
  }

  // Se cierra con el botón Atrás del celular y al pasar al ancho de
  // computador, donde los filtros están en la columna lateral.
  useEffect(() => {
    const computador = window.matchMedia("(min-width: 64rem)");
    window.addEventListener("popstate", cerrar);
    computador.addEventListener("change", cerrar);
    return () => {
      window.removeEventListener("popstate", cerrar);
      computador.removeEventListener("change", cerrar);
    };
  }, []);

  return (
    <>
      <button
        ref={botonRef}
        type="button"
        aria-haspopup="dialog"
        onClick={abrir}
        className="h-11 rounded-md border border-texto/70 bg-superficie px-4 font-medium hover:border-acento-oscuro hover:text-acento-oscuro"
      >
        Filtrar
        {activos > 0 && (
          <>
            <span aria-hidden="true"> ({activos})</span>
            <span className="sr-only">
              , {activos} {activos === 1 ? "filtro activo" : "filtros activos"}
            </span>
          </>
        )}
      </button>

      {/* El navegador contiene el foco y cierra con Esc (showModal). */}
      <dialog
        ref={dialogoRef}
        aria-labelledby={idTitulo}
        onClose={() => botonRef.current?.focus()}
        onClick={(e) => {
          if (e.target === e.currentTarget) cerrar(); // clic en el fondo oscuro
        }}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-md flex-col bg-fondo text-texto backdrop:bg-texto/50 open:flex"
      >
        <div className="flex items-center justify-between border-b border-borde py-2 pr-2 pl-4">
          <h2 id={idTitulo} className="text-xl font-semibold">
            Filtrar
          </h2>
          <button
            type="button"
            onClick={cerrar}
            className="flex h-11 w-11 items-center justify-center rounded-md hover:bg-superficie"
          >
            <span className="sr-only">Cerrar sin aplicar</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5">
          <OpcionesFiltros
            amplio
            filtros={filtros}
            seleccion={borrador}
            onAlternar={(filtro, slug) => setBorrador((b) => alternarOpcion(b, filtro, slug))}
          />
        </div>

        <div className="flex items-center gap-4 border-t border-borde bg-superficie p-4">
          <button
            type="button"
            onClick={() => setBorrador(SELECCION_VACIA)}
            className="min-h-11 font-medium text-acento underline underline-offset-4 hover:text-acento-oscuro"
          >
            Limpiar filtros
          </button>
          <button
            type="button"
            onClick={() => {
              cerrar();
              onAplicar(borrador);
            }}
            className="min-h-11 flex-1 rounded-md bg-acento px-4 font-medium text-superficie hover:bg-acento-oscuro"
          >
            Ver {textoTotal}
          </button>
          <p role="status" className="sr-only">
            {textoTotal}
          </p>
        </div>
      </dialog>
    </>
  );
}
