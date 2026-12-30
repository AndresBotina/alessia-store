import Image from "next/image";
import Link from "next/link";
import BotonWhatsApp from "@/components/BotonWhatsApp";
import FilaTarjetas from "@/components/FilaTarjetas";
import TarjetaProducto from "@/components/TarjetaProducto";
import { contenido } from "@/config/contenido";
import { destacadasInicio, tarjetasInicio } from "@/lib/inicio";
import { obtenerCategorias } from "@/lib/productos";

const claseSeccion = "mx-auto max-w-6xl px-4 pt-20 sm:px-6 lg:pt-28";
const claseTitulo = "text-center text-2xl font-semibold sm:text-3xl";

export default function Inicio() {
  const { portada, tipos, destacadas, compra, cierre } = contenido;
  const { porCategoria, tarjetas } = tarjetasInicio();
  const productosDestacados = destacadasInicio();
  const categorias = obtenerCategorias();
  const datosCompra = [
    { titulo: "Envíos", texto: compra.envios },
    { titulo: "Cambios", texto: compra.cambios },
    { titulo: "Medios de pago", texto: compra.mediosDePago },
  ].filter((d) => d.texto.trim());

  return (
    <>
      {/* En celular la foto cede altura para que título y botón se vean sin bajar. */}
      <section
        aria-labelledby="titulo-portada"
        className="mx-auto grid max-w-6xl items-center gap-5 px-4 pt-4 sm:px-6 md:grid-cols-2 md:gap-12 md:pt-8"
      >
        {portada.foto && (
          <div className="relative h-[38svh] max-h-96 min-h-36 overflow-hidden rounded-2xl md:order-last md:h-[70svh] md:max-h-[40rem] md:min-h-80">
            <Image
              src={portada.foto.src}
              alt={portada.foto.alt}
              fill
              preload
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover object-[50%_25%]"
            />
          </div>
        )}
        <div className="text-center md:text-left">
          <h1
            id="titulo-portada"
            className="text-3xl leading-tight font-semibold sm:text-4xl lg:text-5xl"
          >
            {portada.titulo}
          </h1>
          {portada.frase && (
            <p className="mx-auto mt-3 max-w-md md:mx-0 md:mt-5 md:text-lg">{portada.frase}</p>
          )}
          <Link
            href={`/catalogo/${portada.categoria}`}
            className="mt-5 inline-flex min-h-12 items-center rounded-md bg-acento px-6 font-medium text-superficie transition-colors hover:bg-acento-oscuro md:mt-8"
          >
            {portada.boton}
          </Link>
        </div>
      </section>

      {tarjetas.length > 0 && (
        <section aria-labelledby="titulo-tipos" className={claseSeccion}>
          <h2 id="titulo-tipos" className={claseTitulo}>
            {porCategoria ? tipos.tituloCategorias : tipos.titulo}
          </h2>
          <FilaTarjetas
            tarjetas={tarjetas.map((t) => ({
              clave: t.href,
              contenido: (
                <div className="group relative rounded-2xl has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-acento">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-2xl">
                    <Image
                      src={t.foto.src}
                      alt={t.foto.alt}
                      fill
                      sizes="(min-width: 768px) 25vw, 50vw"
                      className="object-cover duration-300 motion-safe:transition-transform motion-safe:group-hover:scale-[1.02]"
                    />
                  </div>
                  <h3 className="mt-3 text-center font-semibold sm:text-lg">
                    <Link
                      href={t.href}
                      className="outline-none group-hover:text-acento-oscuro after:absolute after:inset-0"
                    >
                      {t.nombre}
                    </Link>
                  </h3>
                </div>
              ),
            }))}
          />
        </section>
      )}

      {productosDestacados.length > 0 && (
        <section aria-labelledby="titulo-destacadas" className={claseSeccion}>
          <h2 id="titulo-destacadas" className={claseTitulo}>
            {destacadas.titulo}
          </h2>
          <FilaTarjetas
            tarjetas={productosDestacados.map((p) => ({
              clave: p.slug,
              contenido: <TarjetaProducto producto={p} />,
            }))}
          />
          {/* No hay una página con todo el catálogo: con varias categorías,
              un enlace a cada una. */}
          <ul className="mt-6 flex flex-wrap justify-center gap-x-6">
            {categorias.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/catalogo/${c.slug}`}
                  className="inline-flex min-h-11 items-center font-medium underline underline-offset-4 hover:text-acento-oscuro"
                >
                  {categorias.length === 1 ? destacadas.verTodas : `Ver ${c.nombre.toLowerCase()}`}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {datosCompra.length > 0 && (
        <section aria-labelledby="titulo-compra" className={claseSeccion}>
          <h2 id="titulo-compra" className={claseTitulo}>
            {compra.titulo}
          </h2>
          <div className="mt-8 flex flex-col gap-8 md:flex-row md:justify-center md:gap-12">
            {datosCompra.map((d) => (
              <div key={d.titulo} className="text-center md:max-w-xs md:flex-1">
                <h3 className="text-lg font-semibold">{d.titulo}</h3>
                <p className="mx-auto mt-2 max-w-prose whitespace-pre-line">{d.texto}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="titulo-cierre" className={`${claseSeccion} text-center`}>
        <h2 id="titulo-cierre" className={claseTitulo}>
          {cierre.titulo}
        </h2>
        {cierre.frase && <p className="mt-3 mb-6">{cierre.frase}</p>}
        <BotonWhatsApp texto={cierre.boton} />
      </section>
    </>
  );
}
