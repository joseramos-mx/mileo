"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UserPlusIcon, XIcon } from "@phosphor-icons/react";
import { Boton } from "@/componentes/Boton";
import { Campo } from "@/componentes/Campo";
import { agregarDoctorPuntoVenta } from "@/app/(dentro)/doctores/acciones";
import { ejecutar } from "@/lib/acciones-cliente";

export function ModalAgregarDoctor({
  abierto,
  alCerrar,
  alAgregar,
}: {
  abierto: boolean;
  alCerrar: () => void;
  alAgregar?: (doctor: { id: string; nombre: string; telefono: string }) => void;
}) {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [guardando, empezar] = useTransition();

  if (!abierto) return null;

  function manejarEnvio(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    empezar(async () => {
      const resultado = await ejecutar(() =>
        agregarDoctorPuntoVenta(nombre, telefono),
      );
      if (resultado.error) {
        setError(resultado.error);
        return;
      }
      if (resultado.doctor) {
        alAgregar?.(resultado.doctor);
      }
      setNombre("");
      setTelefono("");
      router.refresh();
      alCerrar();
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-agregar-doctor"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      onClick={alCerrar}
    >
      <div
        className="w-full max-w-md rounded-contenedor border border-borde bg-superficie p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="titulo-agregar-doctor"
              className="flex items-center gap-2 text-subtitulo font-semibold text-primario"
            >
              <UserPlusIcon aria-hidden="true" size={20} />
              Agregar doctor
            </h2>
            <p className="mt-1 text-menor text-secundario">
              Registre al doctor para asignarle casos desde su punto de venta.
            </p>
          </div>
          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar"
            className="flex size-8 shrink-0 items-center justify-center rounded-control text-secundario hover:bg-superficie-suave hover:text-primario"
          >
            <XIcon aria-hidden="true" size={18} />
          </button>
        </div>

        <form onSubmit={manejarEnvio} className="mt-5 flex flex-col gap-4">
          <Campo
            etiqueta="Nombre del doctor"
            name="nombre"
            requerido
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Dr. Juan Pérez"
            autoFocus
          />

          <Campo
            etiqueta="Número de teléfono"
            name="telefono"
            type="tel"
            inputMode="tel"
            requerido
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            placeholder="618 123 4567"
          />

          {error ? (
            <p
              role="alert"
              className="rounded-control border border-pendiente/40 bg-pendiente-fondo px-3 py-2 text-menor text-pendiente-texto"
            >
              {error}
            </p>
          ) : null}

          <div className="mt-2 flex items-center justify-end gap-2">
            <Boton type="button" tono="borde" onClick={alCerrar}>
              Cancelar
            </Boton>
            <Boton type="submit" tono="principal" disabled={guardando}>
              {guardando ? "Guardando…" : "Guardar doctor"}
            </Boton>
          </div>
        </form>
      </div>
    </div>
  );
}
