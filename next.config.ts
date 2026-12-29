import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sitio 100 % estático: `next build` genera la carpeta `out/`.
  output: "export",
  // La optimización de imágenes por defecto necesita servidor.
  images: { unoptimized: true },
  // `cacheComponents` y `partialPrefetching` no son compatibles con
  // `output: "export"` en Next 16.5 (ver docs/app/guides/static-exports.md).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
