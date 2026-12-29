import Link from "next/link";
import { enlaceInstagram, enlaceWhatsApp, tienda } from "@/config/tienda";
import { MENSAJE_DUDAS } from "@/lib/mensajes";

export default function PiePagina() {
  const instagram = enlaceInstagram();
  const anio = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-borde bg-superficie">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div>
          <p className="font-titulo text-xl font-semibold">{tienda.nombre}</p>
          <p className="mt-1 max-w-xs text-sm">
            Pedidos y preguntas por WhatsApp.
          </p>
        </div>

        <ul className="flex flex-col gap-2 text-sm">
          <li>
            <a
              href={enlaceWhatsApp(MENSAJE_DUDAS)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-texto underline underline-offset-4 hover:text-acento-oscuro"
            >
              WhatsApp<span className="sr-only"> (abre en una pestaña nueva)</span>
            </a>
          </li>
          {instagram && (
            <li>
              <a
                href={instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-texto underline underline-offset-4 hover:text-acento-oscuro"
              >
                Instagram<span className="sr-only"> (abre en una pestaña nueva)</span>
              </a>
            </li>
          )}
          <li>
            <Link
              href="/contacto"
              className="underline underline-offset-4 hover:text-acento-oscuro"
            >
              Contacto
            </Link>
          </li>
        </ul>
      </div>
      <p data-fin-pagina className="border-t border-borde px-4 py-4 text-center text-sm">
        © {anio} {tienda.nombre}
      </p>
    </footer>
  );
}
