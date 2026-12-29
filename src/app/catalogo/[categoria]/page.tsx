import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Catalogo from "@/components/catalogo/Catalogo";
import VistaCatalogo from "@/components/catalogo/VistaCatalogo";
import { obtenerFiltros, type ProductoCatalogo } from "@/lib/catalogo";
import {
  obtenerCategoria,
  obtenerCategorias,
  productosDeCategoria,
} from "@/lib/productos";

// Solo existen las categorías que hay en productos.json (requisito del export estático).
export const dynamicParams = false;

export function generateStaticParams() {
  return obtenerCategorias().map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/catalogo/[categoria]">): Promise<Metadata> {
  const { categoria } = await params;
  const datos = obtenerCategoria(categoria);
  return datos ? { title: datos.nombre } : {};
}

export default async function PaginaCategoria({
  params,
}: PageProps<"/catalogo/[categoria]">) {
  const { categoria } = await params;
  const datos = obtenerCategoria(categoria);
  if (!datos) notFound();

  // Solo los campos que usa la grilla, para no enviar de más al navegador.
  const productos = productosDeCategoria(datos.slug).map(
    ({ slug, nombre, tipo, precio, tallas, tallasAgotadas, colores, fotos, destacado, disponible }): ProductoCatalogo => ({
      slug, nombre, tipo, precio, tallas, tallasAgotadas, colores, fotos, destacado, disponible,
    }),
  );
  const filtros = obtenerFiltros(productos);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold sm:text-4xl">{datos.nombre}</h1>
      {/* La URL solo se conoce en el navegador: el HTML exportado trae el
          fallback, con todos los productos y el espacio de los controles. */}
      <Suspense fallback={<VistaCatalogo productos={productos} filtros={filtros} />}>
        <Catalogo productos={productos} filtros={filtros} />
      </Suspense>
    </div>
  );
}
