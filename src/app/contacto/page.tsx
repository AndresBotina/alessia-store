import type { Metadata } from "next";
import { enlaceWhatsApp } from "@/config/tienda";

export const metadata: Metadata = { title: "Contacto" };

export default function Contacto() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold sm:text-4xl">Contacto</h1>
      <p className="mt-3 max-w-prose">
        Escríbenos por WhatsApp para hacer tu pedido o resolver tus dudas.
      </p>
      <a
        href={enlaceWhatsApp()}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex min-h-11 items-center rounded-md bg-acento px-5 font-medium text-superficie hover:bg-acento-oscuro"
      >
        Escribir por WhatsApp<span className="sr-only"> (abre en una pestaña nueva)</span>
      </a>
    </div>
  );
}
