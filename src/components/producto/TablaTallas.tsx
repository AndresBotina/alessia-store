import type { GuiaTallas } from "@/lib/guias-tallas";

export default function TablaTallas({ guia }: { guia: GuiaTallas }) {
  return (
    <details>
      <summary className="min-h-11 cursor-pointer py-2 font-medium text-acento hover:text-acento-oscuro">
        Guía de tallas
      </summary>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr>
              {["Talla", ...guia.columnas].map((c) => (
                <th key={c} scope="col" className="border-b border-borde py-2 pr-4 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {guia.filas.map((f) => (
              <tr key={f.talla}>
                <th scope="row" className="border-b border-borde py-2 pr-4 font-semibold">
                  {f.talla}
                </th>
                {f.medidas.map((m, i) => (
                  <td key={guia.columnas[i]} className="border-b border-borde py-2 pr-4">
                    {m}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
