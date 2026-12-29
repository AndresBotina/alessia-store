import type { RefObject } from "react";

type Opcion = { valor: string; hex?: string; agotada?: boolean };

type Props = {
  titulo: string;
  nombre: string;
  opciones: Opcion[];
  elegida: string | undefined;
  onElegir: (valor: string) => void;
  error?: string;
  grupoRef: RefObject<HTMLFieldSetElement | null>;
};

/** Botones de opción nativos: se recorren con las flechas del teclado. */
export default function GrupoOpciones({
  titulo,
  nombre,
  opciones,
  elegida,
  onElegir,
  error,
  grupoRef,
}: Props) {
  const idError = `error-${nombre}`;

  return (
    <fieldset ref={grupoRef} className="min-w-0">
      <legend className="font-semibold">{titulo}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {opciones.map((o) => (
          <label
            key={o.valor}
            className={`relative flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md border px-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-acento ${
              o.agotada
                ? "cursor-not-allowed border-dashed border-texto/50 text-texto/80"
                : "cursor-pointer border-texto/70 bg-superficie hover:border-acento-oscuro has-checked:border-acento has-checked:bg-acento has-checked:text-superficie"
            }`}
          >
            <input
              type="radio"
              name={nombre}
              value={o.valor}
              checked={elegida === o.valor}
              disabled={o.agotada}
              required
              aria-describedby={error ? idError : undefined}
              onChange={() => onElegir(o.valor)}
              className="sr-only"
            />
            {o.hex && (
              <span
                aria-hidden="true"
                className="h-5 w-5 rounded-full ring-1 ring-texto/30"
                style={{ backgroundColor: o.hex }}
              />
            )}
            <span className={o.agotada ? "line-through" : ""}>{o.valor}</span>
            {o.agotada && <span className="text-xs">agotada</span>}
          </label>
        ))}
      </div>
      {error && (
        <p id={idError} className="mt-2 border-l-4 border-texto pl-2 font-medium">
          {error}
        </p>
      )}
    </fieldset>
  );
}
