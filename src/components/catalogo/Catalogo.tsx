"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { startTransition, useOptimistic } from "react";
import VistaCatalogo from "@/components/catalogo/VistaCatalogo";
import {
  escribirEstado,
  leerEstado,
  type EstadoCatalogo,
  type Filtro,
  type ProductoCatalogo,
} from "@/lib/catalogo";

type Props = { productos: ProductoCatalogo[]; filtros: Filtro[] };

/** Conecta el catálogo con la URL, que es la única fuente de filtros y orden. */
export default function Catalogo({ productos, filtros }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  // Valor optimista: la casilla responde al instante, y dos clics seguidos no
  // se pisan mientras la URL termina de cambiar.
  const [estado, setEstado] = useOptimistic(leerEstado(params, filtros));

  function cambiar(nuevo: EstadoCatalogo) {
    const consulta = escribirEstado(nuevo);
    if (consulta === escribirEstado(estado)) return;
    startTransition(() => {
      setEstado(nuevo);
      router.push(consulta ? `${pathname}?${consulta}` : pathname, { scroll: false });
    });
  }

  return (
    <VistaCatalogo productos={productos} filtros={filtros} estado={estado} onCambiar={cambiar} />
  );
}
