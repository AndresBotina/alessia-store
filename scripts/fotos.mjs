// npm run fotos: genera en public/fotos/ las copias WebP de las prendas de
// fotos-originales/ (que no está en git y nunca se modifica). Las fotos salen
// de la sección "Fotos:" de cada datos.txt, en orden, una por línea:
//   archivo.jpeg | vista
//   archivo.jpeg | vista | girar 90      (grados hacia la derecha)
//   archivo.jpeg | vista | corregir crema (tela crema que salió verdosa)
// Las prendas con "Publicar: no" se omiten.
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ORIGEN = "fotos-originales";
const DESTINO = "public/fotos";
const ANCHO_MAXIMO = 1200;
const PESO_IDEAL = 200 * 1024;
const CALIDADES = [82, 76, 70, 64];

const avisos = [];

// Igual que aSlug de src/lib/catalogo.ts.
const aSlug = (texto) =>
  texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function leerDatos(texto) {
  const campo = (nombre) =>
    texto.match(new RegExp(`^${nombre}:[ \\t]*(.*)$`, "m"))?.[1].trim() ?? "";
  const fotos = (texto.split(/^Fotos:.*$/m)[1] ?? "")
    .split("\n")
    .map((linea) => linea.trim())
    .filter(Boolean)
    .map((linea) => {
      const [archivo, vista = "", ...opciones] = linea.split("|").map((v) => v.trim());
      const foto = { archivo, vista, grados: 0, crema: false };
      for (const opcion of opciones) {
        const giro = opcion.match(/^girar (\d+)$/);
        if (giro) foto.grados = Number(giro[1]);
        else if (opcion === "corregir crema") foto.crema = true;
        else avisos.push(`${archivo}: no se entiende la opción "${opcion}"`);
      }
      return foto;
    });
  return { nombre: campo("Nombre"), publicar: campo("Publicar").toLowerCase() !== "no", fotos };
}

const suave = (desde, hasta, x) => {
  const t = Math.min(1, Math.max(0, (x - desde) / (hasta - desde)));
  return t * t * (3 - 2 * t);
};
const mediana = (valores) => valores.sort((a, b) => a - b)[valores.length >> 1];

/**
 * Lleva a blanco crema solo la tela verdosa: píxeles con más verde que azul y
 * sin rojo dominante. El fondo azulado y las etiquetas rosadas no cambian.
 */
async function corregirCrema(imagen) {
  const { data, info } = await sharp(imagen)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const total = width * height;
  const pesos = Buffer.alloc(total);
  const muestras = [[], [], []];
  for (let i = 0; i < total; i++) {
    const [r, g, b] = data.subarray(3 * i, 3 * i + 3);
    const peso = suave(-3, 8, g - b) * (1 - suave(8, 22, r - g));
    pesos[i] = peso * 255;
    if (peso > 0.95 && g > 120) [r, g, b].forEach((v, c) => muestras[c].push(v));
  }
  if (muestras[0].length === 0) return imagen;

  const tela = muestras.map(mediana);
  const luz = 0.299 * tela[0] + 0.587 * tela[1] + 0.114 * tela[2];
  const factores = [1.045, 0.992, 0.915].map((k, c) => (k * luz * 1.06) / tela[c]);
  // Máscara sin ruido y con bordes suaves.
  const mascara = await sharp(pesos, { raw: { width, height, channels: 1 } })
    .median(5)
    .blur(2)
    .extractChannel(0)
    .raw()
    .toBuffer();
  for (let i = 0; i < total; i++) {
    for (let c = 0; c < 3; c++) {
      const v = data[3 * i + c];
      const brillo = factores[c] > 1 ? 1 - (v / 255) ** 6 : 1; // no quema los reflejos
      data[3 * i + c] = Math.min(255, v * (1 + (factores[c] - 1) * (mascara[i] / 255) * brillo));
    }
  }
  return sharp(data, { raw: { width, height, channels: 3 } }).png().toBuffer();
}

async function convertir(origen, destino, { grados, crema }) {
  // sharp aplica la orientación EXIF, pasa a sRGB y no copia los metadatos.
  let derecha = await sharp(origen).autoOrient().png().toBuffer();
  if (crema) derecha = await corregirCrema(derecha);
  let salida;
  for (const quality of CALIDADES) {
    salida = await sharp(derecha)
      .rotate(grados)
      .resize({ width: ANCHO_MAXIMO, withoutEnlargement: true })
      .webp({ quality, effort: 6, smartSubsample: true })
      .toBuffer({ resolveWithObject: true });
    if (salida.data.length <= PESO_IDEAL) break;
  }
  await writeFile(destino, salida.data);
  const { width, height, size } = salida.info;
  console.log(`${path.basename(destino)}  ${width}x${height}  ${Math.round(size / 1024)} KB`);
  if (size > PESO_IDEAL) avisos.push(`${destino} pesa más de 200 KB`);
}

if (!existsSync(ORIGEN)) {
  console.error(`No existe ${ORIGEN}/ en este computador: no hay nada que convertir.`);
  process.exit(1);
}
await mkdir(DESTINO, { recursive: true });

const carpetas = (await readdir(ORIGEN)).filter((c) => /^prenda-\d+$/.test(c)).sort();
for (const carpeta of carpetas) {
  const ruta = path.join(ORIGEN, carpeta);
  if (!existsSync(path.join(ruta, "datos.txt"))) {
    avisos.push(`${carpeta}: falta datos.txt`);
    continue;
  }
  const { nombre, publicar, fotos } = leerDatos(await readFile(path.join(ruta, "datos.txt"), "utf8"));
  if (!publicar) {
    console.log(`${carpeta}: "Publicar: no", se omite`);
    continue;
  }
  if (!nombre || fotos.length === 0) {
    avisos.push(`${carpeta}: falta el nombre o la lista de fotos en datos.txt`);
    continue;
  }
  for (const [i, foto] of fotos.entries()) {
    const { archivo, vista } = foto;
    const origen = path.join(ruta, archivo);
    if (!vista || !existsSync(origen)) {
      avisos.push(`${carpeta}: ${vista ? "no existe la foto" : "falta la vista de"} ${archivo}`);
      continue;
    }
    const destino = path.join(DESTINO, `${aSlug(nombre)}-${i + 1}-${aSlug(vista)}.webp`);
    await convertir(origen, destino, foto);
  }
}

// Fotos que usa el sitio y no existen, o que ya nadie usa. No borra nada.
const usos = (
  await Promise.all(
    ["src/data/productos.json", "src/config/contenido.ts"].map((f) => readFile(f, "utf8")),
  )
).join("\n");
const usadas = new Set([...usos.matchAll(/"\/fotos\/([^"]+)"/g)].map((m) => m[1]));
const presentes = new Set(await readdir(DESTINO));
for (const f of usadas) if (!presentes.has(f)) avisos.push(`el sitio usa ${f}, que no existe`);
for (const f of presentes) if (!usadas.has(f)) avisos.push(`${f} no se usa en el sitio`);

for (const aviso of avisos) console.warn(`AVISO: ${aviso}`);
