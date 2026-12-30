import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { contenido } from "@/config/contenido";
import { tienda } from "@/config/tienda";
import { TAMANO_COMPARTIR } from "@/lib/compartir";
import { formatearPrecio } from "@/lib/formato";
import { obtenerProducto, productos } from "@/lib/productos";

// Imágenes para compartir enlaces: /compartir/inicio.jpg y una por producto.
// Se generan al compilar, así que siempre llevan el nombre y precio actuales.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return ["inicio", ...productos.map((p) => p.slug)].map((n) => ({ imagen: `${n}.jpg` }));
}

const PESO_MAXIMO = 300 * 1000;
// Los mismos colores de globals.css.
const FONDO = "#faf5ee";
const TEXTO = "#3b2a22";
const ACENTO = "#a4553a";

const { width, height } = TAMANO_COMPARTIR;
const anchoFoto = Math.round((height * 3) / 4); // 3:4: la foto sale completa

const enProyecto = (...ruta: string[]) => path.join(process.cwd(), ...ruta);
const fuentes = Promise.all([
  readFile(enProyecto("src", "fuentes", "Fraunces-SemiBold.ttf")),
  readFile(enProyecto("src", "fuentes", "DMSans-Regular.ttf")),
]);

export async function GET(_: Request, { params }: { params: Promise<{ imagen: string }> }) {
  const nombre = (await params).imagen.replace(/\.jpg$/, "");
  const producto = obtenerProducto(nombre);
  const src = producto ? producto.fotos[0].src : contenido.portada.foto?.src;

  // ImageResponse no lee WebP: la foto entra como JPG de buena calidad.
  const foto =
    src &&
    (await sharp(enProyecto("public", src))
      .resize(anchoFoto, height, { fit: "cover" })
      .jpeg({ quality: 95 })
      .toBuffer());
  const [fraunces, dmSans] = await fuentes;

  const png = await new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: FONDO,
          color: TEXTO,
          fontFamily: "DM Sans",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            flex: 1,
            padding: "0 64px 0 72px",
          }}
        >
          <div style={{ fontFamily: "Fraunces", fontSize: producto ? 40 : 120, lineHeight: 1.1 }}>
            {tienda.nombre}
          </div>
          <div
            style={{ width: 72, height: 6, borderRadius: 3, background: ACENTO, margin: "28px 0" }}
          />
          {producto ? (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontFamily: "Fraunces", fontSize: 64, lineHeight: 1.15 }}>
                {producto.nombre}
              </div>
              <div style={{ fontSize: 52, marginTop: 24 }}>{formatearPrecio(producto.precio)}</div>
            </div>
          ) : (
            <div style={{ fontSize: 48, lineHeight: 1.3, textWrap: "balance" }}>{contenido.portada.titulo}</div>
          )}
        </div>
        {foto && (
          // eslint-disable-next-line @next/next/no-img-element -- no es HTML: se dibuja en la imagen
          <img
            alt=""
            src={`data:image/jpeg;base64,${foto.toString("base64")}`}
            width={anchoFoto}
            height={height}
          />
        )}
      </div>
    ),
    {
      width,
      height,
      fonts: [
        { name: "Fraunces", data: fraunces, weight: 600 },
        { name: "DM Sans", data: dmSans, weight: 400 },
      ],
    },
  ).arrayBuffer();

  const jpg = await sharp(Buffer.from(png)).jpeg({ quality: 85, mozjpeg: true }).toBuffer();
  if (jpg.length > PESO_MAXIMO) {
    throw new Error(`compartir/${nombre}.jpg pesa ${jpg.length} bytes; el máximo es ${PESO_MAXIMO}`);
  }
  return new Response(new Uint8Array(jpg), { headers: { "Content-Type": "image/jpeg" } });
}
