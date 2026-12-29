import Link from "next/link";
import Navegacion, { type EnlaceNav } from "@/components/Navegacion";
import { tienda } from "@/config/tienda";
import { obtenerCategorias } from "@/lib/productos";

export default function Encabezado() {
  // Las categorías salen de productos.json: al agregar una nueva aparece sola.
  const enlaces: EnlaceNav[] = [
    ...obtenerCategorias().map((c) => ({
      href: `/catalogo/${c.slug}`,
      texto: c.nombre,
    })),
    { href: "/nosotros", texto: "Nosotros" },
    { href: "/contacto", texto: "Contacto" },
  ];

  return (
    <header className="relative border-b border-borde bg-fondo">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="font-titulo text-2xl font-semibold tracking-tight text-texto"
        >
          {tienda.nombre}
        </Link>
        <Navegacion enlaces={enlaces} />
      </div>
    </header>
  );
}
