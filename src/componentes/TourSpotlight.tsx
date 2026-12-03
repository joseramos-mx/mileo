"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, X } from "@phosphor-icons/react";
import { Boton } from "@/componentes/Boton";

export type PasoSpotlight = {
  clave: string;
  titulo: string;
  descripcion: string;
  posicionPreferida?: "derecha" | "izquierda" | "arriba" | "abajo";
};

type Rectangulo = {
  top: number;
  left: number;
  width: number;
  height: number;
};

export function buscarElementoSpotlight(
  atributo: string,
  clave: string,
): HTMLElement | null {
  const candidatos = document.querySelectorAll<HTMLElement>(
    `[${atributo}="${clave}"]`,
  );
  for (const el of candidatos) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

/**
 * Popover + spotlight reutilizable que oscurece toda la pantalla excepto el
 * elemento indicado por `[atributoData]="clave"`.
 */
export function TourSpotlight({
  abierto,
  atributoData,
  pasos,
  indice,
  alCambiarIndice,
  alCerrar,
  accionFinalExtra,
}: {
  abierto: boolean;
  atributoData: string;
  pasos: PasoSpotlight[];
  indice: number;
  alCambiarIndice: (nuevoIndice: number) => void;
  alCerrar: () => void;
  accionFinalExtra?: ReactNode;
}) {
  const [rect, setRect] = useState<Rectangulo | null>(null);
  const [ventana, setVentana] = useState({ ancho: 1280, alto: 800 });

  const pasoActual = pasos[indice] ?? null;

  const recalcular = useCallback(() => {
    if (!abierto || !pasoActual) return;
    setVentana({ ancho: window.innerWidth, alto: window.innerHeight });

    const el = buscarElementoSpotlight(atributoData, pasoActual.clave);
    if (!el) {
      setRect(null);
      return;
    }

    const r = el.getBoundingClientRect();
    setRect({
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height,
    });
  }, [abierto, atributoData, pasoActual]);

  useEffect(() => {
    if (!abierto || !pasoActual) return;

    const tScroll = window.setTimeout(() => {
      const el = buscarElementoSpotlight(atributoData, pasoActual.clave);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 60);

    const t1 = window.setTimeout(recalcular, 100);
    const t2 = window.setTimeout(recalcular, 360);

    const contenedor = document.getElementById("contenido");
    window.addEventListener("resize", recalcular);
    window.addEventListener("scroll", recalcular, true);
    contenedor?.addEventListener("scroll", recalcular);

    return () => {
      window.clearTimeout(tScroll);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("resize", recalcular);
      window.removeEventListener("scroll", recalcular, true);
      contenedor?.removeEventListener("scroll", recalcular);
    };
  }, [abierto, atributoData, pasoActual, recalcular]);

  useEffect(() => {
    if (!abierto) return;
    function alTeclear(evento: KeyboardEvent) {
      if (evento.key === "Escape") alCerrar();
    }
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [abierto, alCerrar]);

  const estiloTarjeta = useMemo(() => {
    const anchoTarjeta = Math.min(350, ventana.ancho - 24);
    const altoEstimado = 235;
    const margen = 14;

    if (!rect || !pasoActual) {
      return {
        width: anchoTarjeta,
        top: Math.max(16, (ventana.alto - altoEstimado) / 2),
        left: Math.max(12, (ventana.ancho - anchoTarjeta) / 2),
      };
    }

    let top = rect.top + rect.height + margen;
    let left = rect.left;
    const pref = pasoActual.posicionPreferida ?? "abajo";

    if (
      pref === "derecha" &&
      rect.left + rect.width + margen + anchoTarjeta <= ventana.ancho - 12
    ) {
      left = rect.left + rect.width + margen;
      top = Math.max(16, rect.top);
    } else if (
      pref === "izquierda" &&
      rect.left - margen - anchoTarjeta >= 12
    ) {
      left = rect.left - margen - anchoTarjeta;
      top = Math.max(16, rect.top);
    } else if (pref === "arriba" && rect.top - altoEstimado - margen >= 12) {
      top = rect.top - altoEstimado - margen;
      left = rect.left + rect.width / 2 - anchoTarjeta / 2;
    } else if (
      rect.top + rect.height + margen + altoEstimado <=
      ventana.alto - 12
    ) {
      top = rect.top + rect.height + margen;
      left = rect.left + rect.width / 2 - anchoTarjeta / 2;
    } else if (rect.top - altoEstimado - margen >= 12) {
      top = rect.top - altoEstimado - margen;
      left = rect.left + rect.width / 2 - anchoTarjeta / 2;
    } else {
      top = Math.max(16, (ventana.alto - altoEstimado) / 2);
      left = Math.max(12, (ventana.ancho - anchoTarjeta) / 2);
    }

    left = Math.max(12, Math.min(left, ventana.ancho - anchoTarjeta - 12));
    top = Math.max(12, Math.min(top, ventana.alto - altoEstimado - 12));

    return { width: anchoTarjeta, top, left };
  }, [pasoActual, rect, ventana]);

  if (!abierto || !pasoActual || typeof document === "undefined") return null;

  const esPrimero = indice === 0;
  const esUltimo = indice === pasos.length - 1;
  const paddingSpotlight = 6;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-tour-spotlight"
      className="pointer-events-none fixed inset-0 z-100"
    >
      {rect ? (
        <>
          {/* Cuatro bandas alrededor del elemento iluminado: permiten interactuar
              libremente con el elemento destacado sin cerrar el tutorial. */}
          <div
            aria-hidden="true"
            onClick={alCerrar}
            className="pointer-events-auto fixed inset-x-0 top-0 bg-transparent"
            style={{ height: Math.max(0, rect.top - paddingSpotlight) }}
          />
          <div
            aria-hidden="true"
            onClick={alCerrar}
            className="pointer-events-auto fixed inset-x-0 bottom-0 bg-transparent"
            style={{
              top: rect.top + rect.height + paddingSpotlight,
            }}
          />
          <div
            aria-hidden="true"
            onClick={alCerrar}
            className="pointer-events-auto fixed left-0 bg-transparent"
            style={{
              top: Math.max(0, rect.top - paddingSpotlight),
              height: rect.height + paddingSpotlight * 2,
              width: Math.max(0, rect.left - paddingSpotlight),
            }}
          />
          <div
            aria-hidden="true"
            onClick={alCerrar}
            className="pointer-events-auto fixed right-0 bg-transparent"
            style={{
              top: Math.max(0, rect.top - paddingSpotlight),
              height: rect.height + paddingSpotlight * 2,
              left: rect.left + rect.width + paddingSpotlight,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed rounded-tarjeta border-2 border-accion transition-all duration-200 ease-out"
            style={{
              top: rect.top - paddingSpotlight,
              left: rect.left - paddingSpotlight,
              width: rect.width + paddingSpotlight * 2,
              height: rect.height + paddingSpotlight * 2,
              boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.72)",
            }}
          />
        </>
      ) : (
        <div
          aria-hidden="true"
          onClick={alCerrar}
          className="pointer-events-auto fixed inset-0 bg-black/72"
        />
      )}

      <div
        className="pointer-events-auto fixed z-10 flex flex-col gap-3 rounded-contenedor border border-borde bg-superficie p-4 shadow-2xl transition-all duration-200 ease-out"
        style={{
          width: estiloTarjeta.width,
          top: estiloTarjeta.top,
          left: estiloTarjeta.left,
        }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-minimo font-medium text-enlace">
              Paso {indice + 1} de {pasos.length}
            </p>
            <h2
              id="titulo-tour-spotlight"
              className="mt-0.5 text-realce font-semibold text-primario"
            >
              {pasoActual.titulo}
            </h2>
          </div>
          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar tutorial"
            className="flex size-8 shrink-0 items-center justify-center rounded-control text-secundario transition-colors hover:bg-superficie-suave hover:text-primario"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <p className="text-menor text-secundario">{pasoActual.descripcion}</p>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={alCerrar}
            className="text-minimo text-secundario underline-offset-4 hover:text-primario hover:underline"
          >
            Saltar
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {!esPrimero ? (
              <Boton
                type="button"
                tono="borde"
                onClick={() => alCambiarIndice(Math.max(0, indice - 1))}
                className="px-3 text-menor"
              >
                <ArrowLeft aria-hidden="true" size={15} />
                Anterior
              </Boton>
            ) : null}

            {esUltimo ? (
              <>
                {accionFinalExtra}
                <Boton
                  type="button"
                  tono={accionFinalExtra ? "borde" : "principal"}
                  onClick={alCerrar}
                  className="px-4 text-menor"
                >
                  Finalizar
                </Boton>
              </>
            ) : (
              <Boton
                type="button"
                tono="principal"
                onClick={() =>
                  alCambiarIndice(Math.min(pasos.length - 1, indice + 1))
                }
                className="px-4 text-menor"
              >
                Siguiente
                <ArrowRight aria-hidden="true" size={15} />
              </Boton>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
