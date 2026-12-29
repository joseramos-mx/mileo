"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PlusIcon, UserPlusIcon } from "@phosphor-icons/react";
import { ModalAgregarDoctor } from "@/componentes/ModalAgregarDoctor";
import { cn } from "@/lib/utilidades";

/**
 * La barra de arriba del inicio: la meta del mes, agregar doctor (en punto de
 * venta) y crear caso.
 *
 * La meta es una sola barra: la parte llena es lo que va del mes y el número de
 * la derecha lo dice también con cifras, porque el color nunca puede ser el
 * único portador de información (§7).
 */
export function BarraSuperior({
  meta,
  puedeCrearCasos,
  esPuntoVenta = false,
}: {
  meta: { hechos: number; objetivo: number } | null;
  puedeCrearCasos: boolean;
  esPuntoVenta?: boolean;
}) {
  const [modalDoctorAbierto, setModalDoctorAbierto] = useState(false);
  const ruta = usePathname();
  const estaCreandoCaso =
    ruta === "/casos/nuevo" ||
    (ruta?.startsWith("/casos/") &&
      (ruta.endsWith("/capturar") ||
        ruta.endsWith("/precio") ||
        ruta.endsWith("/archivos")));
  const mostrarNuevoCaso = puedeCrearCasos && !estaCreandoCaso;

  if (!meta && !mostrarNuevoCaso && !esPuntoVenta) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {meta ? <BarraDeMeta {...meta} /> : <span />}

      {mostrarNuevoCaso || esPuntoVenta ? (
        <div className="flex flex-1 flex-wrap items-center justify-end gap-3">
          {esPuntoVenta ? (
            <button
              type="button"
              onClick={() => setModalDoctorAbierto(true)}
              className={cn(
                "vidrio vidrio-toque area-tactil inline-flex shrink-0 items-center gap-1.5 rounded-full",
                "px-5 text-cuerpo font-medium text-primario",
                "transition-colors duration-150",
              )}
            >
              <UserPlusIcon aria-hidden="true" size={16} weight="bold" />
              Agregar doctor
            </button>
          ) : null}

          {mostrarNuevoCaso ? (
            <Link
              href="/casos/nuevo"
              data-tour="nuevo-caso"
              className={cn(
                "area-tactil inline-flex shrink-0 items-center gap-1.5 rounded-full",
                "bg-accion px-5 text-cuerpo font-medium text-sobre-accion",
                "transition-colors duration-150 hover:bg-accion-encima",
              )}
            >
              <PlusIcon aria-hidden="true" size={16} weight="bold" />
              Nuevo caso
            </Link>
          ) : null}
        </div>
      ) : null}

      {esPuntoVenta ? (
        <ModalAgregarDoctor
          abierto={modalDoctorAbierto}
          alCerrar={() => setModalDoctorAbierto(false)}
        />
      ) : null}
    </div>
  );
}

/** El ancho de la barra, en dos lugares porque la capa llena la copia. */
const ANCHO_DE_LA_META = "14rem";

function BarraDeMeta({
  hechos,
  objetivo,
}: {
  hechos: number;
  objetivo: number;
}) {
  const porcentaje = Math.min(100, Math.round((hechos / objetivo) * 100));

  const contenido = (
    <div
      className="flex h-full items-center justify-between px-4 text-minimo font-medium"
      style={{ width: ANCHO_DE_LA_META }}
    >
      <span>Meta del mes</span>
      <span>
        {hechos}/{objetivo}
      </span>
    </div>
  );

  return (
    <div
      data-tour="meta-mes"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={objetivo}
      aria-valuenow={hechos}
      aria-label={`Meta del mes: ${hechos} de ${objetivo} casos entregados`}
      style={{ width: ANCHO_DE_LA_META }}
      className="vidrio relative h-9 shrink-0 overflow-hidden rounded-full text-primario"
    >
      {contenido}

      {/* El relleno es proporcional de verdad: si va en cero, se ve en cero. */}
      <div
        aria-hidden="true"
        style={{ width: `${porcentaje}%` }}
        className="absolute inset-y-0 left-0 overflow-hidden transition-[width] duration-200"
      >
        <div className="h-full bg-accion text-sobre-accion">{contenido}</div>
      </div>
    </div>
  );
}
