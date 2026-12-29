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

/**
 * Deduce el orden de las tallas a partir del orden que traen dentro de cada
 * producto. Falla si dos productos (o una cadena de ellos) se contradicen.
 */
function ordenarTallas(lista: ProductoCatalogo[]): string[] {
  // anteriores.get("M").get("S") = producto donde S va justo antes de M
  const anteriores = new Map<string, Map<string, string>>();
  for (const p of lista) {
    p.tallas.forEach((talla, i) => {
      const previas = anteriores.get(talla) ?? new Map<string, string>();
      anteriores.set(talla, previas);
      if (i > 0 && !previas.has(p.tallas[i - 1])) previas.set(p.tallas[i - 1], p.slug);
    });
  }

  const ordenadas: string[] = [];
  const pendientes = new Set(anteriores.keys());
  const previasPendientes = (talla: string) =>
    [...anteriores.get(talla)!].filter(([previa]) => pendientes.has(previa));

  while (pendientes.size > 0) {
    const siguiente = [...pendientes].find((t) => previasPendientes(t).length === 0);
    if (siguiente !== undefined) {
      ordenadas.push(siguiente);
      pendientes.delete(siguiente);
      continue;
    }

    // Todas tienen una anterior pendiente: hay un ciclo. Lo recorremos hacia
    // atrás para nombrar en el error los productos que se contradicen.
    const camino = [[...pendientes][0]];
    const motivos: string[] = [];
    for (;;) {
      const actual = camino[camino.length - 1];
      const [previa, slug] = previasPendientes(actual)[0];
      motivos.push(`"${previa}" antes de "${actual}" en ${slug}`);
      const inicio = camino.indexOf(previa);
      if (inicio >= 0) {
        throw new Error(
          `el orden de las tallas se contradice: ${motivos.slice(inicio).reverse().join("; ")}`,
        );
      }
      camino.push(previa);
    }
  }
  return ordenadas;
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
  const pedibles = new Set(lista.filter((p) => p.disponible).flatMap(tallasPedibles));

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
      opciones: crearOpciones("Color", lista.flatMap((p) => p.colores)),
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
      cumple("talla", tallasPedibles(p)) &&
      cumple("color", p.colores.map((c) => c.nombre)),
  );
}

/** Los agotados van siempre al final; los empates conservan el orden de los datos. */
export function ordenarProductos<P extends ProductoCatalogo>(lista: P[], orden: Orden): P[] {
  return [...lista].sort((a, b) => {
    if (a.disponible !== b.disponible) return a.disponible ? -1 : 1;
    if (orden === "precio-asc") return a.precio - b.precio;
    if (orden === "precio-desc") return b.precio - a.precio;
    return Number(b.destacado) - Number(a.destacado);
  });
}

export function textoResultados(n: number): string {
  return n === 1 ? "1 producto" : `${n} productos`;
}
