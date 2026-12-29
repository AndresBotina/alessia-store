import type { Metadata } from "next";
import BotonWhatsApp from "@/components/BotonWhatsApp";
import { contenido } from "@/config/contenido";
import { enlaceInstagram, tienda } from "@/config/tienda";

export const metadata: Metadata = { title: "Contacto" };

export default function Contacto() {
  const { frase, boton } = contenido.contacto;
  const instagram = enlaceInstagram();
  const datos = [
    instagram && {
      titulo: "Instagram",
      valor: (
        <a
          href={instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center font-medium underline underline-offset-4 hover:text-acento-oscuro"
        >
          @{tienda.instagram.usuario}
          <span className="sr-only"> (abre en una pestaña nueva)</span>
        </a>
      ),
    },
    tienda.ciudad.trim() && { titulo: "Ciudad", valor: tienda.ciudad },
    tienda.horario.trim() && { titulo: "Horario", valor: tienda.horario },
  ].filter((d) => d !== null && d !== "");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-16">
      <h1 className="text-3xl font-semibold sm:text-4xl">Contacto</h1>
      {frase && <p className="mt-4 mb-6 max-w-prose">{frase}</p>}
      <BotonWhatsApp texto={boton} />
      {datos.length > 0 && (
        <dl className="mt-10 flex flex-col gap-6">
          {datos.map((d) => (
            <div key={d.titulo}>
              <dt className="font-semibold">{d.titulo}</dt>
              <dd className="whitespace-pre-line">{d.valor}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
