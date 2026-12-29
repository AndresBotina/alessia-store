import TarjetaProducto from "@/components/TarjetaProducto";
import { productos, productosDestacados } from "@/lib/productos";

// Página de inicio TEMPORAL (fase 1): muestra la base visual del sitio.
// Se reemplaza por el inicio real en una fase posterior.

const colores = [
  { nombre: "Fondo", variable: "fondo", hex: "#FAF5EE", clase: "bg-fondo" },
  { nombre: "Superficie", variable: "superficie", hex: "#FFFFFF", clase: "bg-superficie" },
  { nombre: "Texto", variable: "texto", hex: "#3B2A22", clase: "bg-texto" },
  { nombre: "Acento", variable: "acento", hex: "#A4553A", clase: "bg-acento" },
  { nombre: "Borde", variable: "borde", hex: "#E8DDD0", clase: "bg-borde" },
];

export default function Inicio() {
  const ejemplo = productosDestacados()[0] ?? productos[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold sm:text-4xl">Base visual del sitio</h1>
      <p className="mt-2 max-w-prose">
        Página temporal para revisar colores, tipografías y la tarjeta de producto.
      </p>

      <section aria-labelledby="titulo-colores" className="mt-10">
        <h2 id="titulo-colores" className="text-2xl font-semibold">
          Colores
        </h2>
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {colores.map((c) => (
            <li key={c.variable} className="rounded-lg border border-borde bg-superficie p-3">
              <div
                aria-hidden="true"
                className={`h-16 rounded-md ring-1 ring-texto/15 ${c.clase}`}
              />
              <p className="mt-2 font-medium">{c.nombre}</p>
              <p className="text-sm">
                <code>--color-{c.variable}</code>
              </p>
              <p className="text-sm">{c.hex}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titulo-tipografias" className="mt-12">
        <h2 id="titulo-tipografias" className="text-2xl font-semibold">
          Tipografías
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-borde bg-superficie p-5">
            <p className="text-sm">Títulos: Fraunces</p>
            <p className="mt-2 font-titulo text-4xl font-semibold">Descanso suave</p>
            <p className="mt-1 font-titulo text-2xl">Aa Bb Cc Ññ 0123456789</p>
          </div>
          <div className="rounded-lg border border-borde bg-superficie p-5">
            <p className="text-sm">Texto: DM Sans</p>
            <p className="mt-2 text-lg">
              Pijamas cómodas para dormir y descansar en casa.
            </p>
            <p className="mt-1">
              Regular, <span className="font-medium">medio</span> y{" "}
              <span className="font-bold">negrita</span>. Aa Bb Cc Ññ 0123456789
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="titulo-tarjeta" className="mt-12">
        <h2 id="titulo-tarjeta" className="text-2xl font-semibold">
          Tarjeta de producto
        </h2>
        <div className="mt-4 max-w-xs">
          <TarjetaProducto producto={ejemplo} />
        </div>
      </section>
    </div>
  );
}
