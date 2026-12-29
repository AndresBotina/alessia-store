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
    page.tsx                   inicio TEMPORAL (muestra colores, tipografías y una tarjeta)
    catalogo/[categoria]/      una página por categoría: grilla y filtros
    nosotros/  contacto/       páginas mínimas
    not-found.tsx              404 en español
    icon.svg                   favicon
  components/
    Encabezado.tsx             arma los enlaces (categorías desde los datos)
    Navegacion.tsx             cliente: menú de escritorio y de celular
    PiePagina.tsx
    TarjetaProducto.tsx
    catalogo/
      Catalogo.tsx             cliente: conecta filtros y orden con la URL
      VistaCatalogo.tsx        grilla, resumen, orden; también es el fallback estático
      PanelFiltros.tsx         <dialog> de celular y tablet, con borrador
      OpcionesFiltros.tsx      casillas (panel y columna lateral)
  config/tienda.ts             nombre, WhatsApp, Instagram (provisionales, con TODO)
  data/productos.json          fuente única de productos
  lib/
    productos.ts               tipos, validación y categorías
    catalogo.ts                filtros, orden y URL (lógica pura; no importa el JSON)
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
  `cuidados`, `descripcion`, `fotos` (`{ src, alt }`), `destacado`,
  `disponible`.
- Para agregar una categoría basta con usar un `categoria.slug` nuevo en el
  JSON: aparecen solos su página y su enlace en el menú.

## Rutas

| Ruta                    | Estado                                              |
| ----------------------- | --------------------------------------------------- |
| `/`                     | Inicio temporal (fase 1)                            |
| `/catalogo/[categoria]` | Grilla con filtros y orden (fase 2)                 |
| `/nosotros`             | Página mínima                                       |
| `/contacto`             | Página mínima con enlace a WhatsApp                 |
| `/producto/[slug]`      | **Reservada para la fase 3. No existe todavía.**    |

Mientras `/producto/[slug]` no exista, `TarjetaProducto` **no enlaza** a esa
ruta. No dejar enlaces rotos ni anclas temporales: cada enlace interno debe
llevar a una página que exista.

## Catálogo

- La URL es la única fuente de filtros y orden:
  `?tipo=short&talla=s,m&color=lila&orden=precio-asc`. Los valores inválidos
  se ignoran. Cada cambio es un `router.push`, para que funcione Atrás.
- Dentro de un filtro los valores se suman; entre filtros se combinan. Un
  filtro con una sola opción no se muestra. Los agotados van al final.
- El orden de las tallas se deduce del orden en `tallas` de cada producto.
- `useSearchParams` obliga a un `<Suspense>`: su fallback es `VistaCatalogo`
  sin `onCambiar`, con **todos** los productos y el espacio de los controles
  reservado (oculto sin JavaScript con `noscript:`). Si cambia la vista,
  comprobar que la carga siga sin saltos.
- Si la URL trae filtros, un script de `layout.tsx` y `globals.css` ocultan
  esa grilla estática hasta que se apliquen (máximo 4 s).
- Columna lateral desde `lg` (cambios inmediatos); por debajo, panel cuyo
  borrador solo se aplica con "Ver N resultados".

## Diseño

- Colores (clases de Tailwind `bg-*`, `text-*`, `border-*`):
  `fondo` #FAF5EE · `superficie` #FFFFFF · `texto` #3B2A22 · `acento` #A4553A
  · `borde` #E8DDD0. `acento-oscuro` #8A4630 solo para `:hover`.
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
- `src/config/tienda.ts`: nombre definitivo, número real de WhatsApp (el
  actual, `570000000000`, es inválido a propósito) y usuario de Instagram
  (vacío: el enlace no se muestra).
- Reemplazar las fotos provisionales de `public/fotos/`.
- Texto real de `/nosotros`.
