import datos from "@/data/productos.json";
import { obtenerFiltros, porDestacado, tallasPedibles } from "@/lib/catalogo";

export type Categoria = {
  /** Segmento de URL: /catalogo/[slug] */
  slug: string;
  nombre: string;
};

export type Color = {
  /** Como se muestra en la tarjeta, la ficha y el pedido, p. ej. "Rosado y café" */
  nombre: string;
  /** Uno o dos tonos. `hex` es #RRGGBB y `filtro`, el color con que se busca. */
  tonos: { hex: string; filtro: string }[];
};

export type Foto = {
  /** Ruta dentro de /public, p. ej. /fotos/archivo.jpg */
  src: string;
  /** Texto alternativo descriptivo, obligatorio */
  alt: string;
  /** Nombre de uno de los colores del producto: al elegirlo se muestra esta foto */
  color?: string;
  /** Texto visible debajo de la foto en la ficha */
  leyenda?: string;
};

export type Producto = {
  slug: string;
  nombre: string;
  categoria: Categoria;
  tipo: string;
  /** Pesos colombianos, entero sin decimales */
  precio: number;
  /** Sueltas ("M", "Única") o dobles ("S-M"). Deben estar en orden-tallas.json */
  tallas: string[];
  /** Tallas de `tallas` que hoy no se pueden pedir */
  tallasAgotadas?: string[];
  colores: Color[];
  tela: string;
  cuidados: string[];
  descripcion: string;
  fotos: Foto[];
  /** Puesto en el inicio y en el orden "Destacados": 1 va primero. Sin él, no se destaca. */
  destacado?: number;
  disponible: boolean;
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX = /^#[0-9A-Fa-f]{6}$/;

/**
 * Valida los datos al importarlos. Como el sitio es estático, un error aquí
 * hace fallar `next build` en vez de publicar un catálogo roto.
 */
function validar(lista: Producto[]): Producto[] {
  const slugs = new Set<string>();
  const nombresCategoria = new Map<string, string>();
  const puestos = new Set<number>();

  for (const p of lista) {
    const donde = `productos.json (${p.slug || "sin slug"})`;
    if (!SLUG.test(p.slug)) throw new Error(`${donde}: slug inválido`);
    if (slugs.has(p.slug)) throw new Error(`${donde}: slug repetido`);
    slugs.add(p.slug);

    if (!SLUG.test(p.categoria.slug)) throw new Error(`${donde}: slug de categoría inválido`);
    const previo = nombresCategoria.get(p.categoria.slug);
    if (previo && previo !== p.categoria.nombre) {
      throw new Error(`${donde}: la categoría "${p.categoria.slug}" tiene dos nombres`);
    }
    nombresCategoria.set(p.categoria.slug, p.categoria.nombre);

    if (!Number.isInteger(p.precio) || p.precio <= 0) {
      throw new Error(`${donde}: el precio debe ser un entero positivo en COP`);
    }
    if (p.destacado !== undefined) {
      if (!Number.isInteger(p.destacado) || p.destacado < 1) {
        throw new Error(`${donde}: "destacado" debe ser un entero desde 1`);
      }
      if (puestos.has(p.destacado)) {
        throw new Error(`${donde}: el puesto destacado ${p.destacado} está repetido`);
      }
      puestos.add(p.destacado);
    }
    if (p.fotos.length === 0) throw new Error(`${donde}: necesita al menos una foto`);
    for (const f of p.fotos) {
      if (!f.alt.trim()) throw new Error(`${donde}: foto sin texto alternativo`);
      if (f.color !== undefined && !p.colores.some((c) => c.nombre === f.color)) {
        throw new Error(`${donde}: la foto ${f.src} tiene el color "${f.color}", que no está en colores`);
      }
    }
    if (p.tallas.length === 0 || p.colores.length === 0) {
      throw new Error(`${donde}: necesita al menos una talla y un color`);
    }
    for (const t of p.tallasAgotadas ?? []) {
      if (!p.tallas.includes(t)) {
        throw new Error(`${donde}: la talla agotada "${t}" no está en tallas`);
      }
    }
    if (p.disponible && tallasPedibles(p).length === 0) {
      throw new Error(`${donde}: todas las tallas están agotadas; usa "disponible": false`);
    }
    for (const c of p.colores) {
      if (c.tonos.length < 1 || c.tonos.length > 2) {
        throw new Error(`${donde}: color "${c.nombre}" debe tener uno o dos tonos`);
      }
      if (!c.tonos.every((t) => HEX.test(t.hex))) {
        throw new Error(`${donde}: color "${c.nombre}" con hex inválido`);
      }
    }
  }

  // Slugs de filtros sin choques y tallas conocidas.
  for (const [slug, nombre] of nombresCategoria) {
    try {
      obtenerFiltros(lista.filter((p) => p.categoria.slug === slug));
    } catch (error) {
      const motivo = error instanceof Error ? error.message : String(error);
      throw new Error(`productos.json (categoría ${nombre}): ${motivo}`);
    }
  }
  return lista;
}

export const productos: Producto[] = validar(datos as Producto[]);

/** Valores únicos en el orden en que aparecen en los datos. */
function unicos<T>(valores: T[], clave: (v: T) => string = String): T[] {
  const vistos = new Set<string>();
  return valores.filter((v) => {
    const k = clave(v);
    if (vistos.has(k)) return false;
    vistos.add(k);
    return true;
  });
}

export function obtenerCategorias(): Categoria[] {
  return unicos(
    productos.map((p) => p.categoria),
    (c) => c.slug,
  );
}

export function obtenerCategoria(slug: string): Categoria | undefined {
  return obtenerCategorias().find((c) => c.slug === slug);
}

export function productosDeCategoria(slug: string): Producto[] {
  return productos.filter((p) => p.categoria.slug === slug);
}

export function obtenerProducto(slug: string): Producto | undefined {
  return productos.find((p) => p.slug === slug);
}

/**
 * De la misma categoría y disponibles; primero los del mismo tipo. Si la
 * categoría tiene menos de 2 disponibles, completa con otras categorías.
 */
export function productosRelacionados(producto: Producto, maximo = 4): Producto[] {
  const disponibles = productos.filter((p) => p.disponible);
  const deLaCategoria = disponibles.filter((p) => p.categoria.slug === producto.categoria.slug);
  const otras =
    deLaCategoria.length < 2
      ? disponibles.filter((p) => p.categoria.slug !== producto.categoria.slug).sort(porDestacado)
      : [];
  return [
    ...deLaCategoria.sort(
      (a, b) => Number(b.tipo === producto.tipo) - Number(a.tipo === producto.tipo),
    ),
    ...otras,
  ]
    .filter((p) => p.slug !== producto.slug)
    .slice(0, maximo);
}
