"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FoldersIcon,
  GearIcon,
  GraduationCapIcon,
  HouseIcon,
  KanbanIcon,
  PencilSimpleIcon,
  QuestionIcon,
  ReceiptIcon,
  TargetIcon,
  TrayIcon,
  UsersIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { cn } from "@/lib/utilidades";

/**
 * Navegación de Mileo.
 *
 * En escritorio vive en la barra lateral (`BarraLateral`). En celular baja al
 * pie, al alcance del pulgar.
 */

export type Destino = {
  href: string;
  nombre: string;
  /** Nombre para la barra de abajo, donde no caben los nombres largos. */
  corto?: string;
  icono: Icon;
};

export const DESTINOS_DE_LA_CLINICA: Destino[] = [
  { href: "/", nombre: "Inicio", icono: HouseIcon },
  { href: "/casos", nombre: "Casos", icono: FoldersIcon },
  { href: "/meta", nombre: "Meta", icono: TargetIcon },
  {
    href: "/facturacion",
    nombre: "Facturación",
    corto: "Facturas",
    icono: ReceiptIcon,
  },
  { href: "/aprender", nombre: "Aprender", icono: GraduationCapIcon },
  {
    href: "/configuracion",
    nombre: "Configuración",
    corto: "Ajustes",
    icono: GearIcon,
  },
];

export const DESTINOS_DE_LA_CLINICA_SIN_META: Destino[] =
  DESTINOS_DE_LA_CLINICA.filter((d) => d.href !== "/meta");

export const DESTINOS_DEL_LABORATORIO: Destino[] = [
  { href: "/", nombre: "Requiere atención", corto: "Atención", icono: WarningIcon },
  { href: "/mi-bandeja", nombre: "Mi bandeja", corto: "Bandeja", icono: TrayIcon },
  { href: "/tablero", nombre: "Tablero", icono: KanbanIcon },
  { href: "/casos", nombre: "Casos", icono: FoldersIcon },
  {
    href: "/configuracion",
    nombre: "Configuración",
    corto: "Ajustes",
    icono: GearIcon,
  },
];

/** Igual que el laboratorio, más la administración de usuarios. */
export const DESTINOS_DEL_ADMIN: Destino[] = [
  { href: "/", nombre: "Requiere atención", corto: "Atención", icono: WarningIcon },
  { href: "/mi-bandeja", nombre: "Mi bandeja", corto: "Bandeja", icono: TrayIcon },
  { href: "/tablero", nombre: "Tablero", icono: KanbanIcon },
  { href: "/casos", nombre: "Casos", icono: FoldersIcon },
  {
    href: "/usuarios",
    nombre: "Configuración de usuarios",
    corto: "Usuarios",
    icono: UsersIcon,
  },
  {
    href: "/configuracion",
    nombre: "Configuración",
    corto: "Ajustes",
    icono: GearIcon,
  },
];

/** Los enlaces de apoyo del pie de la barra lateral. */
export const APOYO: Destino[] = [
  { href: "/ayuda", nombre: "Comentarios", icono: PencilSimpleIcon },
  { href: "/ayuda", nombre: "Soporte", icono: QuestionIcon },
];

export function estaActivo(ruta: string, href: string) {
  if (href === "/") return ruta === "/";
  return ruta === href || ruta.startsWith(`${href}/`);
}

export function NavegacionInferior({ destinos }: { destinos: Destino[] }) {
  const ruta = usePathname();

  return (
    <nav
      aria-label="Secciones de Mileo"
      className="shrink-0 border-t border-borde bg-superficie lg:hidden"
    >
      <ul className="flex">
        {destinos.map(({ href, nombre, corto, icono: Icono }) => {
          const activo = estaActivo(ruta, href);
          return (
            // min-w-0 para que los renglones puedan encogerse: con el texto
            // al 200%, "Facturación" y "Configuración" empujaban la página
            // entera a lo ancho (§7, zoom al 200%).
            <li key={href} className="min-w-0 flex-1">
              <Link
                href={href}
                data-tour={
                  href === "/"
                    ? "nav-inicio"
                    : `nav-${href.replace(/^\//, "").replace(/\//g, "-")}`
                }
                aria-current={activo ? "page" : undefined}
                className={cn(
                  "alto-tactil flex flex-col items-center justify-center gap-1 px-1 py-2",
                  "text-minimo",
                  activo ? "font-medium text-primario" : "text-secundario",
                )}
              >
                <Icono
                  aria-hidden="true"
                  size={22}
                  weight={activo ? "fill" : "regular"}
                />
                <span className="w-full text-center leading-tight wrap-break-word hyphens-auto">
                  {corto ?? nombre}
                </span>
                {corto ? <span className="sr-only">{nombre}</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}