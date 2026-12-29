/**
 * Datos del negocio. Todos son provisionales: reemplázalos antes de publicar.
 */
export const tienda = {
  // TODO: pasar a false al lanzar, cuando no queden datos provisionales.
  // Mientras sea true, todo el sitio lleva noindex.
  sitioProvisional: true,

  // TODO: confirmar el nombre comercial definitivo.
  nombre: "Alessia",

  whatsapp: {
    // TODO: número real con indicativo de país y sin "+" ni espacios
    // (p. ej. 573001234567). El valor actual es inválido a propósito, para
    // que los enlaces no lleguen a un número ajeno.
    numero: "570000000000",
  },

  instagram: {
    // TODO: usuario real, sin "@". Mientras esté vacío no se muestra el enlace.
    usuario: "",
  },
} as const;

export function enlaceWhatsApp(mensaje?: string): string {
  const base = `https://wa.me/${tienda.whatsapp.numero}`;
  return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base;
}

export function enlaceInstagram(): string | null {
  const usuario: string = tienda.instagram.usuario;
  return usuario ? `https://www.instagram.com/${usuario}/` : null;
}
