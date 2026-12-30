@AGENTS.md

# Alessia: catálogo web de ropa

Catálogo de una tienda de ropa colombiana. Hoy solo vende pijamas; luego
tendrá más categorías. **No hay carrito ni pagos**: los pedidos se hacen por
WhatsApp.

## Stack

- Next.js 16.5 (App Router) + React 19, TypeScript, Tailwind CSS 4 (configurado
  en CSS con `@theme`, sin `tailwind.config`). ESLint con `eslint-config-next`.
- npm (no usar pnpm ni yarn).
- **Sitio estático**: `output: "export"` en `next.config.ts`; `next build`
  genera `out/`. Sin base de datos ni servidor:
  - Nada de Server Actions, Route Handlers que lean la petición, cookies,
    headers, rewrites, redirects, proxy, ISR ni optimización de imágenes
    (`images.unoptimized: true`).
  - Toda ruta dinámica necesita `generateStaticParams` y
    `export const dynamicParams = false`.
  - `cacheComponents` y `partialPrefetching` están **desactivados** a
    propósito: Next 16.5 no los admite con `output: "export"`. No volver a
    activarlos.
- Antes de usar una API de Next, consultar `node_modules/next/dist/docs/`
  (esta versión tiene cambios respecto a versiones anteriores).

## Comandos

- `npm run dev`: desarrollo en http://localhost:3000
- `npm run lint`
- `npm run build`: genera el sitio estático en `out/`
- Ver el export: `npx serve out` (sirve las rutas sin `.html`)

## Estructura

```
src/
  app/
    layout.tsx                 fuentes (next/font), Encabezado, PiePagina, enlace "Saltar al contenido"
    globals.css                colores y fuentes como variables (@theme)
    page.tsx                   inicio: portada, tipos, destacadas, compra y cierre
    catalogo/[categoria]/      una página por categoría: grilla y filtros
    producto/[slug]/           una ficha por producto
    nosotros/  contacto/       textos en config/contenido.ts
    not-found.tsx              404 en español
    icon.svg                   favicon
  components/
    Encabezado.tsx             arma los enlaces (categorías desde los datos)
    Navegacion.tsx             cliente: menú de escritorio y de celular
    PiePagina.tsx
    TarjetaProducto.tsx        enlaza a la ficha
    FilaTarjetas.tsx           fila centrada para 1 a 4 tarjetas o más
    BotonWhatsApp.tsx          botón principal para escribir
    BotonFlotante.tsx          WhatsApp para dudas (oculto en la ficha)
    catalogo/
      Catalogo.tsx             cliente: conecta filtros y orden con la URL
      VistaCatalogo.tsx        grilla, resumen, orden; también es el fallback estático
      PanelFiltros.tsx         <dialog> de celular y tablet, con borrador
      OpcionesFiltros.tsx      casillas (panel y columna lateral)
    producto/
      FichaProducto.tsx        cliente: color, talla, foto visible y pedido
      Galeria.tsx              pista con scroll-snap y miniaturas
      GrupoOpciones.tsx        botones de opción de color y talla
      VolverCatalogo.tsx  TablaTallas.tsx
  config/tienda.ts             nombre, urlSitio, WhatsApp, Instagram, ciudad, horario
  config/contenido.ts          textos y fotos de Inicio, Nosotros y Contacto; datos de compra
  data/productos.json          fuente única de productos
  data/guias-tallas.json       guías por categoría (vacío: no hay medidas reales)
  lib/
    productos.ts               tipos, validación y categorías
    catalogo.ts                filtros, orden y URL (lógica pura; no importa el JSON)
    inicio.ts                  destacadas, tarjetas de tipos y validación de contenido.ts
    mensajes.ts                textos que se envían por WhatsApp
    guias-tallas.ts            tipo y validación de las guías de tallas
    ultimo-catalogo.ts         última URL y posición del catálogo (sessionStorage)
    formato.ts                 formatearPrecio
public/fotos/                  fotos de producto (hoy, SVG provisionales)
```

## Datos

- `src/data/productos.json` es la única fuente. El tipo `Producto` está en
  `src/lib/productos.ts`, que además valida los datos al compilar (slugs
  únicos, precio entero, hex válido, `alt` en cada foto, valores de filtro
  sin slugs repetidos, tallas en un orden coherente entre productos): si algo
  falla, `next build` falla.
- Campos: `slug`, `nombre`, `categoria` (`{ slug, nombre }`), `tipo`,
  `precio` (entero en COP), `tallas`, `colores` (`{ nombre, hex }`), `tela`,
  `cuidados`, `descripcion`, `fotos` (`{ src, alt, color? }`), `destacado`,
  `disponible`. Opcional: `tallasAgotadas`.
- `tallasAgotadas` debe ser parte de `tallas`; si se agotan todas, se usa
  `disponible: false`. El `color` de una foto debe ser un color del producto.
- Guía de tallas: `{ "<categoria.slug>": { "columnas": [...], "filas":
  [{ "talla": "M", "medidas": [...] }] } }`. No inventar medidas.
- Para agregar una categoría basta con usar un `categoria.slug` nuevo en el
  JSON: aparecen solos su página y su enlace en el menú.

## Rutas

| Ruta                    | Estado                                              |
| ----------------------- | --------------------------------------------------- |
| `/`                     | Inicio (fase 4)                                     |
| `/catalogo/[categoria]` | Grilla con filtros y orden (fase 2)                 |
| `/nosotros`             | Texto y foto (fase 4)                               |
| `/contacto`             | WhatsApp, Instagram, ciudad y horario               |
| `/producto/[slug]`      | Ficha con pedido por WhatsApp (fase 3)              |

No dejar enlaces rotos ni anclas temporales: cada enlace interno debe
llevar a una página que exista.

## Inicio y contenido

- Un dato vacío de `contenido.ts` o `tienda.ts` no se muestra; si falta todo
  un bloque, tampoco aparece. Nunca rellenarlo con datos inventados.
- "Tipos" muestra tipos con una sola categoría y categorías cuando hay
  varias. Evita repetir las fotos de "Destacadas" si hay otra del grupo.
- Destacadas: hasta 4 con `destacado: true` y disponibles.
- El botón flotante siempre está visible (salvo en la ficha). `globals.css`
  reserva su espacio en `[data-fin-pagina]` y respeta el área segura.

## Catálogo

- La URL es la única fuente de filtros y orden:
  `?tipo=short&talla=s,m&color=lila&orden=precio-asc`. Los valores inválidos
  se ignoran. Cada cambio es un `router.push`, para que funcione Atrás.
- Dentro de un filtro los valores se suman; entre filtros se combinan. Un
  filtro con una sola opción no se muestra. Los agotados van al final.
- Un producto no sale al filtrar por una talla que tiene agotada. Una talla
  que ningún producto disponible puede vender no aparece en el filtro.
- El orden de las tallas se deduce del orden en `tallas` de cada producto.
- `useSearchParams` obliga a un `<Suspense>`: su fallback es `VistaCatalogo`
  sin `onCambiar`, con **todos** los productos y el espacio de los controles
  reservado (oculto sin JavaScript con `noscript:`). Si cambia la vista,
  comprobar que la carga siga sin saltos.
- Si la URL trae filtros, un script de `layout.tsx` y `globals.css` ocultan
  esa grilla estática hasta que se apliquen (máximo 4 s).
- Columna lateral desde `lg` (cambios inmediatos), sin desplazamiento propio:
  se mueve con la página. Por debajo, panel cuyo borrador solo se aplica con
  "Ver N resultados".
- El filtro de color muestra 6 opciones y "Ver más colores"; un color elegido
  siempre se ve, aunque esté entre los ocultos.
- Abrir el panel agrega una entrada al historial para que Atrás solo lo
  cierre. Al aplicar se usa `router.replace` sobre esa entrada; al cerrar de
  otra forma se retira con `history.back()`.

## Ficha de producto

- Color y talla son obligatorios para pedir. Una opción única viene elegida.
  Si el producto está agotado, no se eligen y el botón pregunta por la
  disponibilidad.
- Sin JavaScript, el enlace de pedido va sin talla ni color.
- "Volver al catálogo" navega a la última URL del catálogo de esa categoría y
  restaura la posición; no usa el historial. Sin visita previa, va a la
  categoría.
- `data-ficha` activa en `globals.css` el espacio de la barra fija de pedido
  y oculta el botón flotante.

## Diseño

- Colores (clases de Tailwind `bg-*`, `text-*`, `border-*`):
  `fondo` #FAF5EE · `superficie` #FFFFFF · `texto` #3B2A22 · `acento` #A4553A
  · `borde` #E8DDD0. `acento-oscuro` #8A4630 solo para `:hover`.
- `acento` (terracota) solo en botones principales, opciones elegidas y foco.
  Precios, enlaces (subrayados) y botón flotante van en `texto`.
- Contrastes medidos: texto/fondo 12,57:1; acento/fondo 4,92:1;
  blanco/acento 5,33:1; borde/fondo 1,23:1.
- `borde` es **solo decorativo** (divisores, contornos de tarjetas). Si un
  control depende de su borde para verse (campos, casillas), usar un color
  con al menos 3:1.
- Tipografías: Fraunces (`font-titulo`, ya aplicada a h1–h3) y DM Sans
  (`font-cuerpo`, por defecto en el body).

## Reglas

- Diseñar primero para celular (estilos base = celular; `sm:`/`md:`/`lg:`
  amplían). Verificar que no haya desplazamiento horizontal a 360 px.
- Textos en español de Colombia.
- Precios siempre con `formatearPrecio`: `79900` → `"$79.900"`, sin espacio
  después del signo (no usar `style: "currency"`, que mete un U+00A0).
- Categorías, tipos, tallas, colores y filtros salen de los datos (funciones
  de `src/lib/productos.ts` y `src/lib/catalogo.ts`), **nunca** listas fijas en el código.
- Accesibilidad: contraste AA, todo operable con teclado y foco visible,
  `alt` descriptivo en cada foto, `aria-current` en el enlace activo.
- Sin emojis en la interfaz. Sin librerías innecesarias.
- No inventar reseñas, descuentos, testimonios ni datos del negocio. Lo que
  falte va como TODO en `src/config/tienda.ts`.
- Fotos provisionales neutras y propias; nunca imágenes de otras marcas.

## Pendientes (TODO)

- **Al lanzar, quitar el noindex**: `sitioProvisional: false` en
  `src/config/tienda.ts`. Mientras sea `true`, todo el sitio lleva
  `noindex, nofollow`.
- `src/config/tienda.ts`: cambiar `urlSitio` (hoy
  `https://alessia-quality.vercel.app`) por el dominio definitivo y llenar el
  usuario de Instagram (vacío: el enlace no se muestra).
- Reemplazar las fotos provisionales de `public/fotos/` y las tallas agotadas
  de ejemplo de `productos.json`.
- Medidas reales para `src/data/guias-tallas.json`.
- `src/config/tienda.ts`: ciudad y horario.
- `src/config/contenido.ts`: envíos, cambios, medios de pago, foto de portada,
  y texto y foto de Nosotros.
