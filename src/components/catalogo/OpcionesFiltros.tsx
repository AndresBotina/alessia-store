import type { Filtro, Seleccion } from "@/lib/catalogo";

type Props = {
  filtros: Filtro[];
  seleccion: Seleccion;
  onAlternar: (filtro: Filtro, slug: string) => void;
  /** En el panel: dos columnas y filas más altas para tocar con el dedo. */
  amplio?: boolean;
};

export default function OpcionesFiltros({ filtros, seleccion, onAlternar, amplio }: Props) {
  return (
    <div className="flex flex-col gap-6">
      {filtros.map((filtro) => (
        <fieldset key={filtro.clave} className="min-w-0">
          <legend className="mb-1 font-semibold">{filtro.titulo}</legend>
          <div className={amplio ? "grid grid-cols-2 gap-x-4" : ""}>
            {filtro.opciones.map((o) => (
              <label
                key={o.slug}
                className={`flex cursor-pointer items-center gap-2.5 hover:text-acento-oscuro ${
                  amplio ? "min-h-11" : "min-h-8"
                }`}
              >
                <input
                  type="checkbox"
                  checked={seleccion[filtro.clave].includes(o.slug)}
                  onChange={() => onAlternar(filtro, o.slug)}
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
        </fieldset>
      ))}
    </div>
  );
}
