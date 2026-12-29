import { enlaceWhatsApp } from "@/config/tienda";
import { MENSAJE_DUDAS } from "@/lib/mensajes";

/** Dudas generales. En la ficha de producto lo oculta globals.css. */
export default function BotonFlotante() {
  return (
    <a
      data-boton-flotante
      href={enlaceWhatsApp(MENSAJE_DUDAS)}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed right-4 bottom-4 z-30 flex h-14 min-w-14 items-center justify-center gap-2 rounded-full bg-acento px-4 font-medium text-superficie shadow-md hover:bg-acento-oscuro sm:px-5"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 20l1.4-4.2A8 8 0 1 1 8.5 19L4 20z" />
        <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" />
      </svg>
      <span className="max-sm:sr-only">¿Dudas? Escríbenos</span>
      <span className="sr-only"> por WhatsApp (abre en una pestaña nueva)</span>
    </a>
  );
}
