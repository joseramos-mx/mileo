"use client";

import { useState, useTransition } from "react";
import { CheckCircleIcon, CircleIcon } from "@phosphor-icons/react";
import { Boton } from "@/componentes/Boton";
import type { EstadoDeAdmision } from "@/lib/admision";
import { enviarCaso } from "../../acciones";
import { ejecutar } from "@/lib/acciones-cliente";

/**
 * Lista de admisión (SKILL.md O-2).
 *
 * Bloquea el envío mientras falte algo, y dice qué hacer para completarlo, no
 * qué falló (§6.5). La misma lista corre en el servidor: apagar el botón desde
 * el navegador no sirve de nada.
 */
export function ListaDeAdmision({
  casoId,
  puntos,
  listo,
  delLaboratorio = false,
}: {
  casoId: string;
  puntos: EstadoDeAdmision[];
  listo: boolean;
  delLaboratorio?: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [sinTodosLosArchivos, setSinTodosLosArchivos] = useState(false);
  const [enviando, empezar] = useTransition();

  const trabajoListo =
    puntos.find((p) => p.clave === "tipo-de-trabajo")?.cumplido ?? false;
  const puedeEnviarAhora =
    listo || (delLaboratorio && sinTodosLosArchivos && trabajoListo);

  return (
    <section
      data-tour-archivos="lista-admision"
      aria-labelledby="admision"
      className="flex flex-col gap-4 rounded-contenedor border border-borde bg-superficie p-5"
    >
      <div>
        <h2 id="admision" className="text-subtitulo font-semibold text-primario">
          Antes de mandarlo
        </h2>
        <p className="mt-1 text-menor text-secundario">
          Reviso esto para no tener que regresarle el caso después.
        </p>
      </div>

      <ul className="flex flex-col gap-3">
        {puntos.map((punto) => (
          <li key={punto.clave} className="flex items-start gap-2.5">
            {punto.cumplido ? (
              <CheckCircleIcon
                aria-hidden="true"
                size={20}
                weight="fill"
                className="mt-0.5 shrink-0 text-terminado"
              />
            ) : (
              <CircleIcon
                aria-hidden="true"
                size={20}
                className="mt-0.5 shrink-0 text-secundario"
              />
            )}
            <div>
              <p className="text-cuerpo text-primario">
                {punto.titulo}
                {delLaboratorio &&
                  punto.clave !== "tipo-de-trabajo" &&
                  !punto.cumplido ? (
                  <span className="ml-1.5 text-minimo text-secundario">
                    (opcional)
                  </span>
                ) : null}
                <span className="sr-only">
                  {punto.cumplido ? ": listo" : ": falta"}
                </span>
              </p>
              {!punto.cumplido ? (
                <p className="text-menor text-secundario">{punto.queHacer}</p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      {delLaboratorio ? (
        <label className="flex cursor-pointer items-start gap-2.5 rounded-control border border-borde bg-superficie-suave p-3">
          <input
            type="checkbox"
            checked={sinTodosLosArchivos}
            onChange={(e) => setSinTodosLosArchivos(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-[var(--rol-accion)]"
          />
          <span className="text-menor text-primario">
            No se cuenta con todos los archivos
            <span className="block text-minimo text-secundario">
              Permite registrar el caso directamente en Aceptado aunque falten
              escaneos o fotos.
            </span>
          </span>
        </label>
      ) : null}

      <p
        role="alert"
        aria-live="polite"
        className={
          error
            ? "rounded-control border border-pendiente/40 bg-pendiente-fondo px-3 py-2 text-menor text-pendiente-texto"
            : "sr-only"
        }
      >
        {error ?? ""}
      </p>

      <div data-tour-archivos="boton-enviar">
        <Boton
          type="button"
          tono="principal"
          tamano="grande"
          ancho="completo"
          disabled={!puedeEnviarAhora || enviando}
          onClick={() =>
            empezar(async () => {
              const resultado = await ejecutar(() =>
                enviarCaso(
                  casoId,
                  delLaboratorio && sinTodosLosArchivos,
                ),
              );
              if (resultado?.error) setError(resultado.error);
            })
          }
        >
          {enviando
            ? "Guardando…"
            : delLaboratorio
              ? "Registrar caso"
              : "Mandar el caso al laboratorio"}
        </Boton>
      </div>

      {!puedeEnviarAhora ? (
        <p className="text-center text-minimo text-secundario">
          En cuanto complete la lista se activa el botón.
        </p>
      ) : null}
    </section>
  );
}
