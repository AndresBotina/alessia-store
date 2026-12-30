import { contenido } from "@/config/contenido";
import { obtenerFiltros, porDestacado } from "@/lib/catalogo";
import {
  obtenerCategoria,
  obtenerCategorias,
  productos,
  productosDeCategoria,
  type Foto,
  type Producto,
} from "@/lib/productos";

// Errores de contenido.ts: hacen fallar el build en vez de publicarse.
if (!obtenerCategoria(contenido.portada.categoria)) {
  throw new Error(
    `contenido.ts: portada.categoria "${contenido.portada.categoria}" no existe en productos.json`,
  );
}
for (const [donde, foto] of [
  ["portada", contenido.portada.foto],
  ["nosotros", contenido.nosotros.foto],
] as const) {
  if (foto && (!foto.src.trim() || !foto.alt.trim())) {
    throw new Error(`contenido.ts: la foto de ${donde} necesita src y alt (o null para no mostrarla)`);
  }
}

export type TarjetaInicio = { href: string; nombre: string; foto: Foto };

/** Hasta 8 productos destacados que se pueden pedir, por su puesto. */
export function destacadasInicio(): Producto[] {
  return productos
    .filter((p) => p.destacado !== undefined && p.disponible)
    .sort(porDestacado)
    .slice(0, 8);
}

/**
 * Foto para representar un grupo de productos disponibles. Prefiere la
 * principal de cada uno, luego la primera de cada color y luego el resto, sin
 * repetir las `usadas` mientras haya otra.
 */
function elegirFoto(lista: Producto[], usadas: Set<string>): Foto {
  const candidatas = [
    ...lista.map((p) => p.fotos[0]),
    ...lista.flatMap((p) =>
      p.fotos.filter((f, i) => f.color && p.fotos.findIndex((g) => g.color === f.color) === i),
    ),
    ...lista.flatMap((p) => p.fotos),
  ];
  return candidatas.find((f) => !usadas.has(f.src)) ?? candidatas[0];
}

function tiposDeCategoria(slug: string) {
  const lista = productosDeCategoria(slug);
  const tipos = obtenerFiltros(lista).find((f) => f.clave === "tipo")?.opciones ?? [];
  return tipos.map((t) => ({
    href: `/catalogo/${slug}?tipo=${t.slug}`,
    nombre: t.nombre,
    lista: lista.filter((p) => p.tipo === t.nombre),
  }));
}

/**
 * Una tarjeta por tipo de la categoría de la portada, que abre el catálogo
 * filtrado. Cuando al menos 2 categorías tienen 3 productos disponibles o más,
 * una por categoría. Omite los grupos sin productos disponibles.
 */
export function tarjetasInicio(): { porCategoria: boolean; tarjetas: TarjetaInicio[] } {
  const categorias = obtenerCategorias();
  const porCategoria =
    categorias.filter(
      (c) => productosDeCategoria(c.slug).filter((p) => p.disponible).length >= 3,
    ).length >= 2;
  const usadas = new Set(destacadasInicio().map((p) => p.fotos[0].src));

  const grupos = porCategoria
    ? categorias.map((c) => ({
        href: `/catalogo/${c.slug}`,
        nombre: c.nombre,
        lista: productosDeCategoria(c.slug),
      }))
    : tiposDeCategoria(contenido.portada.categoria);

  const tarjetas = grupos.flatMap(({ href, nombre, lista }) => {
    const disponibles = lista.filter((p) => p.disponible).sort(porDestacado);
    return disponibles.length > 0 ? [{ href, nombre, foto: elegirFoto(disponibles, usadas) }] : [];
  });
  return { porCategoria, tarjetas };
}
