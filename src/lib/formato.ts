const numeroCOP = new Intl.NumberFormat("es-CO", {
  maximumFractionDigits: 0,
  // En español Intl no agrupa números de 4 cifras ("9900"); forzamos "9.900".
  useGrouping: "always",
});

/**
 * Formatea un precio en pesos colombianos: 79900 → "$79.900".
 *
 * No se usa `style: "currency"` porque Intl devuelve "$ 79.900" con un
 * espacio duro (U+00A0) después del signo.
 */
export function formatearPrecio(precio: number): string {
  return `$${numeroCOP.format(precio)}`;
}
