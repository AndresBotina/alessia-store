"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

export type EnlaceNav = { href: string; texto: string };

export default function Navegacion({ enlaces }: { enlaces: EnlaceNav[] }) {
  const [abierto, setAbierto] = useState(false);
  const pathname = usePathname();
  const botonRef = useRef<HTMLButtonElement>(null);
  const idMenu = useId();

  const esActual = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  // Esc cierra el menú y devuelve el foco al botón.
  useEffect(() => {
    if (!abierto) return;
    const alPresionar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAbierto(false);
        botonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", alPresionar);
    return () => document.removeEventListener("keydown", alPresionar);
  }, [abierto]);

  const claseEnlace = (href: string) =>
    `rounded-md px-3 py-2 font-medium transition-colors hover:text-acento-oscuro ${
      esActual(href) ? "text-acento underline underline-offset-8" : "text-texto"
    }`;

  return (
    <>
      {/* Escritorio */}
      <nav aria-label="Principal" className="hidden md:block">
        <ul className="flex items-center gap-2">
          {enlaces.map((e) => (
            <li key={e.href}>
              <Link
                href={e.href}
                className={claseEnlace(e.href)}
                aria-current={esActual(e.href) ? "page" : undefined}
              >
                {e.texto}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Celular */}
      <div className="md:hidden">
        <button
          ref={botonRef}
          type="button"
          aria-expanded={abierto}
          aria-controls={idMenu}
          onClick={() => setAbierto((v) => !v)}
          className="flex h-11 w-11 items-center justify-center rounded-md text-texto hover:bg-superficie"
        >
          <span className="sr-only">{abierto ? "Cerrar menú" : "Abrir menú"}</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {abierto ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>

        <nav
          id={idMenu}
          aria-label="Principal"
          hidden={!abierto}
          className="absolute inset-x-0 top-full z-40 border-b border-borde bg-fondo shadow-sm"
        >
          <ul className="mx-auto flex max-w-6xl flex-col px-2 py-2">
            {enlaces.map((e) => (
              <li key={e.href}>
                <Link
                  href={e.href}
                  onClick={() => setAbierto(false)}
                  className={`block text-lg ${claseEnlace(e.href)}`}
                  aria-current={esActual(e.href) ? "page" : undefined}
                >
                  {e.texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
