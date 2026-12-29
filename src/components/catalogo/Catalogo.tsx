"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { startTransition, useEffect, useLayoutEffect, useOptimistic } from "react";
import VistaCatalogo from "@/components/catalogo/VistaCatalogo";
import {
  escribirEstado,
  leerEstado,
  type EstadoCatalogo,
  type Filtro,
  type ProductoCatalogo,
} from "@/lib/catalogo";
import { guardarPosicion, recordarCatalogo, restaurarPosicion } from "@/lib/ultimo-catalogo";

type Props = { productos: ProductoCatalogo[]; filtros: Filtro[] };

/** Conecta el catálogo con la URL, que es la única fuente de filtros y orden. */
export default function Catalogo({ productos, filtros }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  // Valor optimista: la casilla responde al instante, y dos clics seguidos no
  // se pisan mientras la URL termina de cambiar.
  const [estado, setEstado] = useOptimistic(leerEstado(params, filtros));

  // Para "Volver al catálogo" desde la ficha de un producto.
  const consultaActual = params.toString();
  useLayoutEffect(restaurarPosicion, []);
  useEffect(recordarCatalogo, [pathname, consultaActual]);

  function cambiar(nuevo: EstadoCatalogo, { reemplazar } = { reemplazar: false }) {
    const consulta = escribirEstado(nuevo);
    if (consulta === escribirEstado(estado)) return;
    startTransition(() => {
      setEstado(nuevo);
      const url = consulta ? `${pathname}?${consulta}` : pathname;
      if (reemplazar) router.replace(url, { scroll: false });
      else router.push(url, { scroll: false });
    });
  }

  return (
    <div onClickCapture={guardarPosicion}>
      <VistaCatalogo productos={productos} filtros={filtros} estado={estado} onCambiar={cambiar} />
    </div>
  );
}
