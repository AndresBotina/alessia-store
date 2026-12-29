import datos from "@/data/guias-tallas.json";
import { obtenerCategoria, productosDeCategoria } from "@/lib/productos";

/**
 * Guía de tallas de una categoría. En guias-tallas.json va con el slug de la
 * categoría como clave; mientras no haya medidas reales, el archivo queda en
 * `{}` y la ficha no muestra ninguna guía.
 */
export type GuiaTallas = {
  /** Encabezados con su unidad, p. ej. el nombre de una medida y "(cm)" */
  columnas: string[];
  /** Una medida por columna, en el mismo orden */
  filas: { talla: string; medidas: string[] }[];
};

function validar(guias: Record<string, GuiaTallas>): Record<string, GuiaTallas> {
  for (const [slug, guia] of Object.entries(guias)) {
    const donde = `guias-tallas.json (${slug})`;
    if (!obtenerCategoria(slug)) throw new Error(`${donde}: la categoría no existe`);
    if (!guia.columnas?.length || !guia.filas?.length) {
      throw new Error(`${donde}: necesita columnas y filas`);
    }
    const tallas = new Set(productosDeCategoria(slug).flatMap((p) => p.tallas));
    for (const { talla, medidas } of guia.filas) {
      if (!tallas.has(talla)) throw new Error(`${donde}: ningún producto tiene la talla "${talla}"`);
      if (medidas.length !== guia.columnas.length) {
        throw new Error(`${donde}: la talla "${talla}" debe tener ${guia.columnas.length} medidas`);
      }
    }
  }
  return guias;
}

const guias = validar(datos as Record<string, GuiaTallas>);

export function obtenerGuiaTallas(categoria: string): GuiaTallas | undefined {
  return guias[categoria];
}
