import ordenTallas from "@/data/orden-tallas.json";
import type { Producto } from "@/lib/productos";

// Lógica pura del catálogo: opciones, URL, filtrado y orden. La usan el
// servidor y el navegador, así que no debe importar productos.json.

export type ProductoCatalogo = Pick<
  Producto,
  | "slug"
  | "nombre"
  | "tipo"
  | "precio"
  | "tallas"
  | "tallasAgotadas"
  | "colores"
  | "fotos"
  | "destacado"
  | "disponible"
>;

/** Cada clave es también el nombre del parámetro en la URL. */
export const CLAVES_FILTRO = ["tipo", "talla", "color"] as const;
export type ClaveFiltro = (typeof CLAVES_FILTRO)[number];

export type Opcion = { slug: string; nombre: string; hex?: string };
export type Filtro = { clave: ClaveFiltro; titulo: string; opciones: Opcion[] };

export const ORDENES = [
  { valor: "destacados", nombre: "Destacados" },
  { valor: "precio-asc", nombre: "Menor precio" },
  { valor: "precio-desc", nombre: "Mayor precio" },
] as const;
export type Orden = (typeof ORDENES)[number]["valor"];

export type Seleccion = Record<ClaveFiltro, string[]>;
export type EstadoCatalogo = { seleccion: Seleccion; orden: Orden };

export const SELECCION_VACIA: Seleccion = { tipo: [], talla: [], color: [] };
export const ESTADO_INICIAL: EstadoCatalogo = {
  seleccion: SELECCION_VACIA,
  orden: "destacados",
};

/** Tallas que no están agotadas. */
export function tallasPedibles(p: Pick<Producto, "tallas" | "tallasAgotadas">): string[] {
  return p.tallas.filter((t) => !p.tallasAgotadas?.includes(t));
}

/** "Pantalón largo" → "pantalon-largo" */
export function aSlug(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** "S-M" sirve para S y para M: al filtrar cuenta en las dos. */
function tallasSueltas(tallas: string[]): string[] {
  return tallas.flatMap((t) => t.split("-"));
}

/** Tallas sueltas de la lista, en el orden de orden-tallas.json. */
function ordenarTallas(lista: ProductoCatalogo[]): string[] {
  const usadas = new Set(lista.flatMap((p) => tallasSueltas(p.tallas)));
  for (const t of usadas) {
    if (!ordenTallas.includes(t)) throw new Error(`la talla "${t}" no está en orden-tallas.json`);
  }
  return ordenTallas.filter((t) => usadas.has(t));
}

/** Quita repetidos y falla si dos valores distintos comparten slug. */
function crearOpciones(titulo: string, valores: Omit<Opcion, "slug">[]): Opcion[] {
  const porSlug = new Map<string, Opcion>();
  for (const valor of valores) {
    const slug = aSlug(valor.nombre);
    if (!slug) {
      throw new Error(`filtro ${titulo}: "${valor.nombre}" no tiene letras ni números para la URL`);
    }
    const previa = porSlug.get(slug);
    if (previa && previa.nombre !== valor.nombre) {
      throw new Error(
        `filtro ${titulo}: "${previa.nombre}" y "${valor.nombre}" generan el mismo slug "${slug}"; unifica el nombre o usa uno distinto`,
      );
    }
    if (!previa) porSlug.set(slug, { slug, ...valor });
  }
  return [...porSlug.values()];
}

/** Filtros de una lista de productos. Omite los que tienen una sola opción. */
export function obtenerFiltros(lista: ProductoCatalogo[]): Filtro[] {
  // Una talla que no se puede pedir en ningún producto disponible no se ofrece.
  const pedibles = new Set(lista.filter((p) => p.disponible).flatMap((p) => tallasSueltas(tallasPedibles(p))));

  const filtros: Filtro[] = [
    {
      clave: "tipo",
      titulo: "Tipo",
      opciones: crearOpciones("Tipo", lista.map((p) => ({ nombre: p.tipo }))),
    },
    {
      clave: "talla",
      titulo: "Talla",
      opciones: crearOpciones("Talla", ordenarTallas(lista).map((nombre) => ({ nombre }))).filter(
        (o) => pedibles.has(o.nombre),
      ),
    },
    {
      clave: "color",
      titulo: "Color",
      // La muestra es el tono del primer producto con ese color.
      opciones: crearOpciones(
        "Color",
        lista.flatMap((p) =>
          p.colores.flatMap((c) => c.tonos.map((t) => ({ nombre: t.filtro, hex: t.hex }))),
        ),
      ),
    },
  ];
  return filtros.filter((f) => f.opciones.length > 1);
}

/** Lee el estado desde la URL e ignora todo valor que no exista en los filtros. */
export function leerEstado(
  params: Pick<URLSearchParams, "get" | "getAll">,
  filtros: Filtro[],
): EstadoCatalogo {
  const seleccion = { ...SELECCION_VACIA };
  for (const { clave, opciones } of filtros) {
    const pedidos = new Set(params.getAll(clave).flatMap((v) => v.split(",")));
    seleccion[clave] = opciones.map((o) => o.slug).filter((slug) => pedidos.has(slug));
  }
  const orden = ORDENES.find((o) => o.valor === params.get("orden"))?.valor;
  return { seleccion, orden: orden ?? ESTADO_INICIAL.orden };
}

/** Parámetros de la URL, sin "?". Vacío si es el estado inicial. */
export function escribirEstado({ seleccion, orden }: EstadoCatalogo): string {
  // Se arma a mano porque URLSearchParams convertiría las comas en %2C. Los
  // valores son slugs, así que no necesitan escaparse.
  const partes = CLAVES_FILTRO.filter((c) => seleccion[c].length > 0).map(
    (c) => `${c}=${seleccion[c].join(",")}`,
  );
  if (orden !== ESTADO_INICIAL.orden) partes.push(`orden=${orden}`);
  return partes.join("&");
}

/** Marca o desmarca una opción, conservando el orden de las opciones. */
export function alternarOpcion(seleccion: Seleccion, filtro: Filtro, slug: string): Seleccion {
  const actuales = seleccion[filtro.clave];
  return {
    ...seleccion,
    [filtro.clave]: filtro.opciones
      .map((o) => o.slug)
      .filter((s) => (s === slug ? !actuales.includes(s) : actuales.includes(s))),
  };
}

export function contarActivos(seleccion: Seleccion): number {
  return CLAVES_FILTRO.reduce((n, c) => n + seleccion[c].length, 0);
}

/** Valores del mismo filtro se suman (O); filtros distintos se combinan (Y). */
export function filtrarProductos<P extends ProductoCatalogo>(lista: P[], seleccion: Seleccion): P[] {
  const cumple = (clave: ClaveFiltro, valores: string[]) =>
    seleccion[clave].length === 0 || valores.some((v) => seleccion[clave].includes(aSlug(v)));

  return lista.filter(
    (p) =>
      cumple("tipo", [p.tipo]) &&
      cumple("talla", tallasSueltas(tallasPedibles(p))) &&
      cumple("color", p.colores.flatMap((c) => c.tonos.map((t) => t.filtro))),
  );
}

/** Los destacados primero, por su puesto; el resto conserva el orden de los datos. */
export function porDestacado(
  a: Pick<Producto, "destacado">,
  b: Pick<Producto, "destacado">,
): number {
  return (a.destacado ?? Number.MAX_SAFE_INTEGER) - (b.destacado ?? Number.MAX_SAFE_INTEGER);
}

/** Los agotados van siempre al final; los empates conservan el orden de los datos. */
export function ordenarProductos<P extends ProductoCatalogo>(lista: P[], orden: Orden): P[] {
  return [...lista].sort((a, b) => {
    if (a.disponible !== b.disponible) return a.disponible ? -1 : 1;
    if (orden === "precio-asc") return a.precio - b.precio;
    if (orden === "precio-desc") return b.precio - a.precio;
    return porDestacado(a, b);
  });
}

export function textoResultados(n: number): string {
  return n === 1 ? "1 producto" : `${n} productos`;
}
