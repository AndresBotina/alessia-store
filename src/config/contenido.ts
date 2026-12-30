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
  compra: {
    titulo: string;
    envios: string;
    cambios: string;
    mediosDePago: string;
    /** Frases cortas que salen en la ficha, debajo del botón de pedido */
    resumen: string[];
  };
  cierre: { titulo: string; frase: string; boton: string };
  /** `invitacion` es el párrafo final y enlaza a WhatsApp */
  nosotros: { parrafos: string[]; invitacion: string; foto: Foto | null };
  contacto: { frase: string; boton: string };
};

export const contenido: Contenido = {
  portada: {
    titulo: "Pijamas para estar a gusto en casa",
    frase: "Elige tu modelo, talla y color, y haz tu pedido por WhatsApp.",
    boton: "Ver pijamas",
    categoria: "pijamas",
    // Se recorta distinto en celular (horizontal) y en computador (casi
    // cuadrada): lo importante debe quedar en el centro o
    // un poco más arriba.
    foto: {
      src: "/fotos/pijama-mantequilla-con-monos-1-frente.webp",
      alt: "Pijama amarillo mantequilla de buso manga larga y short, con encaje y moños rosados",
    },
  },

  tipos: {
    titulo: "Elige tu pijama",
    // Se usa cuando al menos 2 categorías tengan 3 productos o más.
    tituloCategorias: "Explora por categoría",
  },

  destacadas: { titulo: "Nuestras prendas", verTodas: "Ver todas" },

  compra: {
    titulo: "Antes de comprar",
    envios:
      "Enviamos a toda Colombia. Medellín y Mocoa: 1 día aproximadamente. Resto del país: de 3 a 5 días. El valor del envío te lo confirmamos por WhatsApp.",
    cambios:
      "¿No te quedó la talla? Escríbenos dentro de los 3 días siguientes a recibirla. La prenda debe estar sin uso, limpia y con etiquetas. El cambio depende de la disponibilidad y el envío va por tu cuenta. Si llega con un defecto, lo solucionamos sin costo para ti.",
    mediosDePago: "Nequi, llave, transferencia, efectivo y contraentrega en todo el país.",
    resumen: [
      "Envíos a toda Colombia.",
      "Cambios de talla: escríbenos dentro de los 3 días siguientes a recibirla.",
      "Contraentrega en todo el país.",
    ],
  },

  cierre: {
    titulo: "¿Tienes dudas con la talla o el color?",
    frase: "Escríbenos y te ayudamos a elegir.",
    boton: "Escribir por WhatsApp",
  },

  nosotros: {
    // Un texto por párrafo.
    parrafos: [
      "Alessia es una tienda colombiana de prendas lindas, cómodas y a buen precio. Escogemos cada pijama pensando en esos ratos que son solo tuyos: dormir rico, descansar el domingo o quedarte en casa sintiéndote bonita.",
      "Nos encantan los moños, los encajes y las telas suaves, y queremos que encuentres algo que te den ganas de estrenar esta misma noche.",
    ],
    invitacion: "¿Te gustó alguna? Escríbenos por WhatsApp y te ayudamos a elegir.",
    // TODO: foto real. Con null no se muestra ninguna.
    foto: null,
  },

  contacto: {
    frase: "Escríbenos por WhatsApp para hacer tu pedido o resolver una duda.",
    boton: "Escribir por WhatsApp",
  },
};
