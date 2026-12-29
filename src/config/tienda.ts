/**
 * Datos del negocio. Los marcados con TODO son provisionales: reemplázalos
 * antes de publicar.
 */
export const tienda = {
  // TODO: pasar a false al lanzar, cuando no queden datos provisionales.
  // Mientras sea true, todo el sitio lleva noindex.
  sitioProvisional: true,

  nombre: "Alessia",

  // TODO: cambiar por el dominio definitivo, con https:// y sin "/" al final.
  // Se usa en los enlaces a productos de los mensajes de WhatsApp.
  urlSitio: "https://alessia-quality.vercel.app",

  whatsapp: {
    // Con indicativo de país (57) y sin "+" ni espacios.
    numero: "573227513539",
  },

  // TODO: ciudad. Vacía no se muestra.
  ciudad: "" as string,

  // TODO: horario de atención. Vacío no se muestra.
  horario: "" as string,

  instagram: {
    // TODO: usuario real, sin "@". Mientras esté vacío no se muestra el enlace.
    usuario: "" as string,
  },
} as const;

export function enlaceWhatsApp(mensaje?: string): string {
  const base = `https://wa.me/${tienda.whatsapp.numero}`;
  return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base;
}

export function enlaceInstagram(): string | null {
  const usuario = tienda.instagram.usuario;
  return usuario ? `https://www.instagram.com/${usuario}/` : null;
}
