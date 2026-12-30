"use client";

import { useRef, useState, type MouseEvent, type ReactNode, type RefObject } from "react";
import Galeria from "@/components/producto/Galeria";
import GrupoOpciones from "@/components/producto/GrupoOpciones";
import { enlaceWhatsApp } from "@/config/tienda";
import { tallasPedibles } from "@/lib/catalogo";
import { formatearPrecio } from "@/lib/formato";
import { mensajeDisponibilidad, mensajePedido } from "@/lib/mensajes";
import type { Producto } from "@/lib/productos";

type Props = {
  producto: Pick<
    Producto,
    "slug" | "nombre" | "precio" | "tallas" | "tallasAgotadas" | "colores" | "fotos" | "disponible"
  >;
  guiaTallas?: ReactNode;
  /** Envíos, cambios y contraentrega en frases cortas */
  resumenCompra: string[];
  /** Descripción, tela y cuidados. */
  children: ReactNode;
};

const unica = (valores: string[]) => (valores.length === 1 ? valores[0] : undefined);

export default function FichaProducto({ producto, guiaTallas, resumenCompra, children }: Props) {
  const { tallas, tallasAgotadas = [], colores, fotos, disponible } = producto;

  const [talla, setTalla] = useState(unica(tallasPedibles(producto)));
  const [color, setColor] = useState(unica(colores.map((c) => c.nombre)));
  const [intento, setIntento] = useState(false);
  const [foto, setFoto] = useState(0);

  const pistaRef = useRef<HTMLUListElement>(null);
  const colorRef = useRef<HTMLFieldSetElement>(null);
  const tallaRef = useRef<HTMLFieldSetElement>(null);

  function mostrarFoto(i: number) {
    const pista = pistaRef.current;
    pista?.scrollTo({ left: i * pista.clientWidth });
    setFoto(i);
  }

  function elegirColor(nombre: string) {
    setColor(nombre);
    // Si ya se ve una foto de ese color, no la cambia.
    const i = fotos.findIndex((f) => f.color === nombre);
    if (i >= 0 && fotos[foto].color !== nombre) mostrarFoto(i);
  }

  function irA(grupo: RefObject<HTMLFieldSetElement | null>) {
    grupo.current?.scrollIntoView({ block: "center" });
    grupo.current?.querySelector<HTMLInputElement>("input:enabled")?.focus({ preventScroll: true });
  }

  function alPedir(e: MouseEvent) {
    if (!disponible || (talla && color)) return;
    e.preventDefault();
    setIntento(true);
    irA(color ? tallaRef : colorRef);
  }

  const mensaje = disponible
    ? mensajePedido(producto, talla, color)
    : mensajeDisponibilidad(producto);

  return (
    <div data-ficha className="mt-2 grid gap-6 md:grid-cols-2 md:gap-8 lg:gap-12">
      <div className="min-w-0">
        <Galeria
          fotos={fotos}
          nombre={producto.nombre}
          pistaRef={pistaRef}
          indice={foto}
          onIndice={setFoto}
          onElegir={mostrarFoto}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-6">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">{producto.nombre}</h1>
          <p className="mt-2 text-2xl font-semibold text-texto">
            {formatearPrecio(producto.precio)}
          </p>
          {!disponible && (
            <p className="mt-3 inline-block rounded-full bg-texto px-3 py-1 text-sm font-medium text-superficie">
              Agotado
            </p>
          )}
        </div>

        {disponible ? (
          <>
            <GrupoOpciones
              titulo="Color"
              nombre="color"
              grupoRef={colorRef}
              opciones={colores.map((c) => ({ valor: c.nombre, tonos: c.tonos }))}
              elegida={color}
              onElegir={elegirColor}
              error={intento && !color ? "Elige un color para hacer el pedido." : undefined}
            />
            <GrupoOpciones
              titulo="Talla"
              nombre="talla"
              grupoRef={tallaRef}
              opciones={tallas.map((t) => ({ valor: t, agotada: tallasAgotadas.includes(t) }))}
              elegida={talla}
              onElegir={setTalla}
              error={intento && !talla ? "Elige una talla para hacer el pedido." : undefined}
            />
          </>
        ) : (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
            <dt className="font-semibold">{colores.length === 1 ? "Color" : "Colores"}</dt>
            <dd>{colores.map((c) => c.nombre).join(", ")}</dd>
            <dt className="font-semibold">{tallas.length === 1 ? "Talla" : "Tallas"}</dt>
            <dd>{tallas.join(", ")}</dd>
          </dl>
        )}
        {guiaTallas}

        {/* Barra fija en celular y tablet; globals.css le reserva el espacio. */}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-borde bg-superficie px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:static lg:border-0 lg:bg-transparent lg:p-0">
          <a
            href={enlaceWhatsApp(mensaje)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={alPedir}
            className="flex min-h-12 items-center justify-center rounded-md bg-acento px-5 text-center font-medium text-superficie hover:bg-acento-oscuro"
          >
            {disponible ? "Pedir por WhatsApp" : "Preguntar disponibilidad"}
            <span className="sr-only">
              {disponible ? "" : " por WhatsApp"} (abre en una pestaña nueva)
            </span>
          </a>
        </div>

        {resumenCompra.length > 0 && (
          <ul aria-label="Envíos, cambios y pago" className="flex flex-col gap-1 text-sm">
            {resumenCompra.map((frase) => (
              <li key={frase}>{frase}</li>
            ))}
          </ul>
        )}

        {children}
      </div>
    </div>
  );
}
