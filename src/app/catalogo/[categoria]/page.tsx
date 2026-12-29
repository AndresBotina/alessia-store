import type { Metadata } from "next";
import { notFound } from "next/navigation";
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

// Fase 2: aquí irán la grilla de productos y los filtros.
export default async function PaginaCategoria({
  params,
}: PageProps<"/catalogo/[categoria]">) {
  const { categoria } = await params;
  const datos = obtenerCategoria(categoria);
  if (!datos) notFound();

  const total = productosDeCategoria(datos.slug).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold sm:text-4xl">{datos.nombre}</h1>
      <p className="mt-3 max-w-prose">
        Muy pronto verás aquí {total === 1 ? "el producto" : `los ${total} productos`} de
        esta categoría.
      </p>
    </div>
  );
}
