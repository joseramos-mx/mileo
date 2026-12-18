"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRightIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utilidades";

export type MovimientoDePago = {
  id: string;
  casoId: string;
  folio: string;
  concepto: "Anticipo 50%" | "Liquidación 50%";
  detalle: string;
  fecha: string | null;
  montoCentavos: number;
  estado: "Pagado" | "Pendiente";
};

const PESOS = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const FECHA_CORTA = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatearFecha(iso: string | null) {
  if (!iso) return "Al finalizar el caso";
  return FECHA_CORTA.format(new Date(iso)).replace(".", "");
}

export function TablaDePagos({
  movimientos,
}: {
  movimientos: MovimientoDePago[];
}) {
  const [filtroEstado, setFiltroEstado] = useState<
    "TODOS" | "Pagado" | "Pendiente"
  >("TODOS");
  const [busqueda, setBusqueda] = useState("");

  const filtrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    return movimientos.filter((m) => {
      if (filtroEstado !== "TODOS" && m.estado !== filtroEstado) return false;
      if (!termino) return true;
      return `${m.folio} ${m.concepto} ${m.detalle}`
        .toLowerCase()
        .includes(termino);
    });
  }, [movimientos, filtroEstado, busqueda]);

  return (
    <div className="flex flex-col gap-6">
      <section className="vidrio overflow-hidden rounded-contenedor">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-borde p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["TODOS", "Pagado", "Pendiente"] as const).map((estado) => (
              <button
                key={estado}
                type="button"
                onClick={() => setFiltroEstado(estado)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-menor font-medium transition-colors",
                  filtroEstado === estado
                    ? "bg-accion text-sobre-accion"
                    : "bg-superficie-suave text-secundario hover:text-primario",
                )}
              >
                {estado === "TODOS"
                  ? "Todos"
                  : estado === "Pagado"
                    ? "Pagados"
                    : "Pendientes"}
              </button>
            ))}
          </div>

          <label className="relative flex w-full items-center sm:w-72">
            <span className="sr-only">Buscar por folio o paciente</span>
            <MagnifyingGlassIcon
              aria-hidden="true"
              size={16}
              className="pointer-events-none absolute left-3 text-secundario"
            />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar folio, paciente o concepto…"
              className="alto-tactil w-full rounded-control border border-borde bg-superficie-suave pr-3 pl-9 text-menor text-primario outline-none placeholder:text-secundario focus-visible:ring-2 focus-visible:ring-foco"
            />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[42rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-borde text-menor text-secundario">
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Concepto</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borde text-cuerpo">
              {filtrados.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-menor text-secundario"
                  >
                    No hay movimientos que coincidan con el filtro.
                  </td>
                </tr>
              ) : (
                filtrados.map((m) => (
                  <tr key={m.id} className="hover:bg-primario/[0.02]">
                    <td className="px-4 py-3.5 whitespace-nowrap text-menor text-primario">
                      {formatearFecha(m.fecha)}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-primario">
                        {m.folio} · {m.concepto}
                      </p>
                      <p className="text-minimo text-secundario">{m.detalle}</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap font-medium text-primario tabular-nums">
                      {PESOS.format(m.montoCentavos / 100)} MXN
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-minimo font-medium",
                          m.estado === "Pagado"
                            ? "bg-terminado/15 text-terminado"
                            : "bg-pendiente-fondo text-pendiente-texto",
                        )}
                      >
                        {m.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <Link
                        href={`/casos/${m.casoId}`}
                        className="inline-flex items-center gap-1 text-menor text-enlace underline underline-offset-4"
                      >
                        Ver caso
                        <ArrowUpRightIcon aria-hidden="true" size={14} />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
