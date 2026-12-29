import Link from "next/link";

export default function NoEncontrada() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold sm:text-4xl">Página no encontrada</h1>
      <p className="mt-3 max-w-prose">La página que buscas no existe o cambió de dirección.</p>
      <Link
        href="/"
        className="mt-6 inline-block font-medium text-acento underline underline-offset-4 hover:text-acento-oscuro"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
