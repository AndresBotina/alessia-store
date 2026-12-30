import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { contenido } from "@/config/contenido";
import "@/lib/inicio"; // valida contenido.ts al compilar

export const metadata: Metadata = { title: "Nosotros" };

export default function Nosotros() {
  const { parrafos, invitacion, foto } = contenido.nosotros;

  return (
    <div
      className={`mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 md:gap-12 md:py-16 ${foto ? "md:grid-cols-2" : ""}`}
    >
      <div>
        <h1 className="text-3xl font-semibold sm:text-4xl">Nosotros</h1>
        {parrafos
          .filter((p) => p.trim())
          .map((p) => (
            <p key={p} className="mt-4 max-w-prose">
              {p}
            </p>
          ))}
        {invitacion && (
          <Link
            href="/contacto"
            className="mt-4 inline-flex min-h-11 items-center font-medium underline underline-offset-4 hover:text-acento-oscuro"
          >
            {invitacion}
          </Link>
        )}
      </div>
      {foto && (
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl">
          <Image
            src={foto.src}
            alt={foto.alt}
            fill
            loading="eager"
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      )}
    </div>
  );
}
