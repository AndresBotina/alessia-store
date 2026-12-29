import type { Metadata } from "next";
import { tienda } from "@/config/tienda";

export const metadata: Metadata = { title: "Nosotros" };

export default function Nosotros() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold sm:text-4xl">Nosotros</h1>
      {/* TODO: reemplazar por la historia real de la marca. */}
      <p className="mt-3 max-w-prose">
        Muy pronto te contaremos la historia de {tienda.nombre}.
      </p>
    </div>
  );
}
