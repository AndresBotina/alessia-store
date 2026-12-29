import type { Foto } from "@/lib/productos";

/**
 * Textos y fotos de Inicio, Nosotros y Contacto. Lo que quede vacío ("" o [])
 * no se muestra; si falta todo un bloque, el bloque tampoco aparece.
 * Ciudad, horario, WhatsApp e Instagram están en tienda.ts.
 */
type Contenido = {
  portada: {
    titulo: string;
    frase: string;
    boton: string;
    /** Slug de la categoría que abre el botón */
    categoria: string;
    foto: Foto | null;
  };
  tipos: { titulo: string; tituloCategorias: string };
  destacadas: { titulo: string; verTodas: string };
  compra: { titulo: string; envios: string; cambios: string; mediosDePago: string };
  cierre: { titulo: string; frase: string; boton: string };
  nosotros: { parrafos: string[]; invitacion: string; foto: Foto | null };
  contacto: { frase: string; boton: string };
};

export const contenido: Contenido = {
  portada: {
    titulo: "Pijamas para estar a gusto en casa",
    frase: "Elige tu modelo, talla y color, y haz tu pedido por WhatsApp.",
    boton: "Ver pijamas",
    categoria: "pijamas",
    // TODO: foto real. Se recorta distinto en celular (horizontal) y en
    // computador (casi cuadrada): deja lo importante en el centro.
    foto: { src: "/fotos/provisional-portada.svg", alt: "Foto provisional de la portada" },
  },

  tipos: {
    titulo: "Elige tu pijama",
    // Se usa cuando la tienda tenga más de una categoría.
    tituloCategorias: "Explora por categoría",
  },

  destacadas: { titulo: "Destacadas", verTodas: "Ver todas" },

  compra: {
    titulo: "Antes de comprar",
    // TODO: a dónde se envía, cuánto cuesta y cuánto tarda.
    envios: "",
    // TODO: condiciones y plazo para cambios.
    cambios: "",
    // TODO: medios de pago que se aceptan.
    mediosDePago: "",
  },

  cierre: {
    titulo: "¿Tienes dudas con la talla o el color?",
    frase: "Escríbenos y te ayudamos a elegir.",
    boton: "Escribir por WhatsApp",
  },

  nosotros: {
    // TODO: reemplazar por la historia real de la marca. Un texto por párrafo.
    parrafos: [
      "Alessia es una tienda colombiana de pijamas. Aquí puedes ver cada modelo con sus tallas, colores y tela, y hacer tu pedido por WhatsApp.",
    ],
    invitacion: "¿Quieres saber algo más? Escríbenos.",
    // TODO: foto real.
    foto: { src: "/fotos/provisional-nosotros.svg", alt: "Foto provisional de la tienda" },
  },

  contacto: {
    frase: "Escríbenos por WhatsApp para hacer tu pedido o resolver una duda.",
    boton: "Escribir por WhatsApp",
  },
};
