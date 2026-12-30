import type { Color } from "@/lib/productos";

/** Círculo con el color de la prenda; si tiene dos tonos, mitad y mitad. */
export default function MuestraColor({ tonos }: { tonos: Pick<Color["tonos"][number], "hex">[] }) {
  const [a, b = a] = tonos;
  return (
    <span
      aria-hidden="true"
      className="h-5 w-5 shrink-0 rounded-full ring-1 ring-texto/30"
      style={{ background: `linear-gradient(135deg, ${a.hex} 50%, ${b.hex} 50%)` }}
    />
  );
}
