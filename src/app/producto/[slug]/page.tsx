import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FichaProducto from "@/components/producto/FichaProducto";
import TablaTallas from "@/components/producto/TablaTallas";
import VolverCatalogo from "@/components/producto/VolverCatalogo";
import TarjetaProducto from "@/components/TarjetaProducto";
import { contenido } from "@/config/contenido";
import { tienda } from "@/config/tienda";
import { imagenCompartir } from "@/lib/compartir";
import { formatearPrecio } from "@/lib/formato";
import { obtenerGuiaTallas } from "@/lib/guias-tallas";
import { obtenerProducto, productos, productosRelacionados } from "@/lib/productos";

// Solo existen los productos de productos.json (requisito del export estático).
export const dynamicParams = false;

export function generateStaticParams() {
  return productos.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const producto = obtenerProducto((await params).slug);
  if (!producto) return {};
  const { slug, nombre, descripcion } = producto;
  const nombreYPrecio = `${nombre} · ${formatearPrecio(producto.precio)}`;
  return {
    title: nombre,
    description: descripcion,
    openGraph: {
      type: "website",
      siteName: tienda.nombre,
      locale: "es_CO",
      title: nombreYPrecio,
      description: descripcion,
      url: `/producto/${slug}`,
      images: [imagenCompartir(slug, nombreYPrecio)],
    },
  };
}

export default async function PaginaProducto({ params }: PageProps<"/producto/[slug]">) {
  const producto = obtenerProducto((await params).slug);
  if (!producto) notFound();

  const { slug, nombre, precio, tallas, tallasAgotadas, colores, fotos, disponible } = producto;
  const guia = obtenerGuiaTallas(producto.categoria.slug);
  const relacionados = productosRelacionados(producto);

  return (
    <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-6">
      <VolverCatalogo categoria={producto.categoria} />

      <FichaProducto
        key={slug}
        producto={{ slug, nombre, precio, tallas, tallasAgotadas, colores, fotos, disponible }}
        resumenCompra={contenido.compra.resumen}
        guiaTallas={guia && <TablaTallas guia={guia} />}
      >
        <section aria-labelledby="titulo-descripcion">
          <h2 id="titulo-descripcion" className="text-xl font-semibold">
            Descripción
          </h2>
          <p className="mt-2 max-w-prose">{producto.descripcion}</p>
        </section>
        <section aria-labelledby="titulo-tela">
          <h2 id="titulo-tela" className="text-xl font-semibold">
            Tela
          </h2>
          <p className="mt-2 max-w-prose">{producto.tela}</p>
        </section>
        {producto.cuidados.length > 0 && (
          <section aria-labelledby="titulo-cuidados">
            <h2 id="titulo-cuidados" className="text-xl font-semibold">
              Cuidados
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {producto.cuidados.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </section>
        )}
      </FichaProducto>

      {relacionados.length > 0 && (
        <section aria-labelledby="titulo-relacionados" className="mt-14">
          <h2 id="titulo-relacionados" className="text-2xl font-semibold">
            También te puede gustar
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {relacionados.map((p) => (
              <li key={p.slug}>
                <TarjetaProducto producto={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
