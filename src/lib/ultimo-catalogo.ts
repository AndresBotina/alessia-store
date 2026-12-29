// Recuerda, por pestaña, la última URL del catálogo (con filtros) y la
// posición, para que "Volver al catálogo" funcione aunque la persona haya
// pasado por varios productos.

const CLAVE = "ultimo-catalogo";
type Ultimo = { ruta: string; consulta: string; y: number };

let restaurarAlMontar = false;

function leer(): Ultimo | null {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE) ?? "null");
  } catch {
    return null; // almacenamiento bloqueado
  }
}

function escribir(y: number) {
  const { pathname: ruta, search: consulta } = window.location;
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify({ ruta, consulta, y }));
  } catch {
    // Sin almacenamiento, "Volver" lleva a la categoría sin filtros.
  }
}

function esLaActual(u: Ultimo | null): u is Ultimo {
  return u?.ruta === window.location.pathname && u.consulta === window.location.search;
}

/** Al entrar al catálogo o cambiar los filtros. */
export function recordarCatalogo() {
  if (!esLaActual(leer())) escribir(0);
}

/** Al hacer clic en el catálogo, antes de que la página cambie. */
export function guardarPosicion() {
  escribir(window.scrollY);
}

/** URL para volver: la última de esa categoría o, si no hay, la categoría. */
export function urlParaVolver(rutaCategoria: string): string {
  const ultimo = leer();
  return ultimo?.ruta === rutaCategoria ? rutaCategoria + ultimo.consulta : rutaCategoria;
}

/** La próxima vez que se monte el catálogo, irá a la posición guardada. */
export function pedirRestauracion() {
  restaurarAlMontar = true;
}

export function restaurarPosicion() {
  if (!restaurarAlMontar) return;
  restaurarAlMontar = false;
  const ultimo = leer();
  window.scrollTo(0, esLaActual(ultimo) ? ultimo.y : 0);
}
