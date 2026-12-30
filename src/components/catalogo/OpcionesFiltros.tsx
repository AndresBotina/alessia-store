"use client";

import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Filtro, Seleccion } from "@/lib/catalogo";

type Props = {
  filtros: Filtro[];
  seleccion: Seleccion;
  onAlternar: (filtro: Filtro, slug: string) => void;
  /** En el panel: dos columnas y filas más altas para tocar con el dedo. */
  amplio?: boolean;
};

/** Colores visibles antes de "Ver más colores". */
const MAX_COLORES = 6;

export default function OpcionesFiltros({ filtros, seleccion, onAlternar, amplio }: Props) {
  return (
    <div className="flex flex-col gap-6">
      {filtros.map((filtro) => (
        <GrupoFiltro
          key={filtro.clave}
          filtro={filtro}
          elegidas={seleccion[filtro.clave]}
          onAlternar={(slug) => onAlternar(filtro, slug)}
          amplio={amplio}
        />
      ))}
    </div>
  );
}

type PropsGrupo = {
  filtro: Filtro;
  elegidas: string[];
  onAlternar: (slug: string) => void;
  amplio?: boolean;
};

function GrupoFiltro({ filtro, elegidas, onAlternar, amplio }: PropsGrupo) {
  const idOpciones = useId();
  const opcionesRef = useRef<HTMLDivElement>(null);
  const [expandido, setExpandido] = useState(false);
  // Opciones desmarcadas con la lista recogida: siguen a la vista para que la
  // casilla no desaparezca (ni pierda el foco) justo al usarla.
  const [conservadas, setConservadas] = useState<string[]>([]);

  const limite = filtro.clave === "color" ? MAX_COLORES : Infinity;
  const recogidas = filtro.opciones.filter(
    (o, i) => i < limite || elegidas.includes(o.slug) || conservadas.includes(o.slug),
  );
  const visibles = expandido ? filtro.opciones : recogidas;
  const hayBoton = expandido || recogidas.length < filtro.opciones.length;

  function alternar(slug: string) {
    if (!expandido && elegidas.includes(slug)) setConservadas((c) => [...c, slug]);
    onAlternar(slug);
  }

  function alternarLista() {
    if (expandido) {
      setExpandido(false);
      return;
    }
    // Las opciones nuevas quedan antes del botón: el foco pasa a la primera.
    const primera = filtro.opciones.findIndex((o) => !recogidas.includes(o));
    flushSync(() => {
      setExpandido(true);
      setConservadas([]);
    });
    opcionesRef.current?.querySelectorAll("input")[primera]?.focus();
  }

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 font-semibold">{filtro.titulo}</legend>
      <div
        ref={opcionesRef}
        id={idOpciones}
        className={amplio ? "grid grid-cols-2 gap-x-4" : ""}
      >
        {visibles.map((o) => (
          <label
            key={o.slug}
            className={`flex cursor-pointer items-center gap-2.5 hover:text-acento-oscuro ${
              amplio ? "min-h-11" : "min-h-8"
            }`}
          >
            <input
              type="checkbox"
              checked={elegidas.includes(o.slug)}
              onChange={() => alternar(o.slug)}
              className="h-5 w-5 shrink-0 accent-acento"
            />
            {o.hex && (
              <span
                aria-hidden="true"
                className="h-5 w-5 shrink-0 rounded-full ring-1 ring-texto/30"
                style={{ backgroundColor: o.hex }}
              />
            )}
            <span className="min-w-0">{o.nombre}</span>
          </label>
        ))}
      </div>
      {hayBoton && (
        <button
          type="button"
          aria-expanded={expandido}
          aria-controls={idOpciones}
          onClick={alternarLista}
          className="min-h-11 font-medium text-texto underline underline-offset-4 hover:text-acento-oscuro"
        >
          {expandido ? "Ver menos colores" : "Ver más colores"}
        </button>
      )}
    </fieldset>
  );
}
