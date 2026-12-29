import type { ReactNode } from "react";

// Anchos según la cantidad, para que 1, 2 o 3 tarjetas queden centradas y con
// buen tamaño en vez de dejar un hueco a la derecha.
function claseAncho(total: number): string {
  if (total === 1) return "w-full max-w-72";
  const celular = "w-[calc((100%-0.75rem)/2)] sm:w-[calc((100%-1rem)/2)]";
  if (total === 2) return `${celular} max-w-72`;
  if (total === 3) return `${celular} md:w-[calc((100%-2rem)/3)] md:max-w-72`;
  return `${celular} md:w-[calc((100%-3rem)/4)]`;
}

export default function FilaTarjetas({
  tarjetas,
}: {
  tarjetas: { clave: string; contenido: ReactNode }[];
}) {
  return (
    <ul className="mt-8 flex flex-wrap justify-center gap-3 sm:gap-4">
      {tarjetas.map((t) => (
        <li key={t.clave} className={claseAncho(tarjetas.length)}>
          {t.contenido}
        </li>
      ))}
    </ul>
  );
}
