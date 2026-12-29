import { enlaceWhatsApp } from "@/config/tienda";
import { MENSAJE_DUDAS } from "@/lib/mensajes";

export default function BotonWhatsApp({ texto }: { texto: string }) {
  return (
    <a
      href={enlaceWhatsApp(MENSAJE_DUDAS)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-12 items-center rounded-md bg-acento px-6 font-medium text-superficie transition-colors hover:bg-acento-oscuro"
    >
      {texto}
      <span className="sr-only"> (abre en una pestaña nueva)</span>
    </a>
  );
}
