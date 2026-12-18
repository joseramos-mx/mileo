"use client";

import { useActionState, useState } from "react";
import { UserPlusIcon } from "@phosphor-icons/react";
import { Campo, CampoDeSeleccion } from "@/componentes/Campo";
import { Boton } from "@/componentes/Boton";
import { ModalAgregarDoctor } from "@/componentes/ModalAgregarDoctor";
import { crearBorrador, type ResultadoDeBorrador } from "../acciones";

type DoctorOpcion = {
  id: string;
  nombre: string;
  telefono: string;
};

/**
 * Primer paso del alta: de quién es el caso (y para qué doctor cuando quien
 * captura tiene rol PUNTO_VENTA).
 */
export function FormularioDeCaso({
  folioSugerido,
  esPuntoVenta = false,
  doctoresIniciales = [],
}: {
  /** El siguiente número de paciente de la clínica, ya calculado. */
  folioSugerido: string;
  esPuntoVenta?: boolean;
  doctoresIniciales?: DoctorOpcion[];
}) {
  const [resultado, accion, enviando] = useActionState<
    ResultadoDeBorrador,
    FormData
  >(crearBorrador, {});
  const [doctores, setDoctores] = useState<DoctorOpcion[]>(doctoresIniciales);
  const [doctorId, setDoctorId] = useState<string>(
    doctoresIniciales[0]?.id ?? "",
  );
  const [modalAbierto, setModalAbierto] = useState(false);

  return (
    <>
      <form action={accion} className="flex flex-col gap-8">
        {esPuntoVenta ? (
          <fieldset className="flex flex-col gap-4 rounded-contenedor border border-borde bg-superficie p-4">
            <legend className="mb-2 flex flex-col gap-1">
              <span className="text-subtitulo font-semibold text-primario">
                ¿Para qué doctor es el caso?
              </span>
              <span className="text-menor font-normal text-secundario">
                Elija uno de los doctores que registró o agregue uno nuevo aquí
                mismo.
              </span>
            </legend>

            {doctores.length > 0 ? (
              <CampoDeSeleccion
                etiqueta="Doctor"
                name="doctorPuntoVentaId"
                requerido
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                error={resultado.errores?.doctorPuntoVentaId}
              >
                {doctores.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.nombre} · {doc.telefono}
                  </option>
                ))}
              </CampoDeSeleccion>
            ) : (
              <p className="rounded-control border border-pendiente/40 bg-pendiente-fondo px-3 py-2 text-menor text-pendiente-texto">
                Todavía no ha registrado ningún doctor. Agregue uno para
                continuar.
              </p>
            )}

            <Boton
              type="button"
              tono="borde"
              onClick={() => setModalAbierto(true)}
              className="self-start"
            >
              <UserPlusIcon aria-hidden="true" size={16} />
              Agregar nuevo doctor
            </Boton>
          </fieldset>
        ) : null}

        <fieldset className="flex flex-col gap-5">
          {/* El título y su explicación van dentro del <legend>: el navegador
              saca la leyenda del flujo del fieldset, así que el `gap` del flex no
              la separa de lo que sigue y cualquier margen negativo se la come. */}
          <legend className="mb-4 flex flex-col gap-1">
            <span className="text-subtitulo font-semibold text-primario">
              ¿De qué paciente?
            </span>
            <span className="text-menor font-normal text-secundario">
              Con el folio y las iniciales basta. El nombre completo es suyo y
              sólo se guarda si usted lo escribe. Si el paciente ya tiene
              casos, escriba su mismo folio para que queden juntos.
            </span>
          </legend>

          {/* El número lo da el sistema. Queda editable porque muchas clínicas
              usan el suyo, y porque escribir el de un paciente que ya tiene caso
              es justamente cómo se le manda trabajo otra vez. */}
          <input type="hidden" name="folioSugerido" value={folioSugerido} />
          <Campo
            etiqueta="Folio del paciente"
            name="folioPaciente"
            requerido
            defaultValue={folioSugerido}
            inputMode="text"
            autoComplete="off"
            ayuda="Se lo doy yo. Puede cambiarlo."
            error={resultado.errores?.folioPaciente}
          />

          <Campo
            etiqueta="Iniciales"
            name="iniciales"
            requerido
            autoComplete="off"
            placeholder="M.L.R."
            error={resultado.errores?.iniciales}
          />

          <Campo
            etiqueta="Nombre completo"
            name="nombreCompleto"
            autoComplete="off"
            error={resultado.errores?.nombreCompleto}
          />
        </fieldset>

        <p
          role="alert"
          aria-live="polite"
          className={
            resultado.error
              ? "rounded-control border border-pendiente/40 bg-pendiente-fondo px-3 py-2 text-menor text-pendiente-texto"
              : "sr-only"
          }
        >
          {resultado.error ?? ""}
        </p>

        <div className="flex flex-col gap-2">
          <Boton
            type="submit"
            tono="principal"
            tamano="grande"
            ancho="completo"
            disabled={enviando || (esPuntoVenta && doctores.length === 0)}
          >
            {enviando ? "Guardando…" : "Continuar"}
          </Boton>
          <p className="text-center text-minimo text-secundario">
            Todavía no se manda nada al laboratorio.
          </p>
        </div>
      </form>

      {esPuntoVenta ? (
        <ModalAgregarDoctor
          abierto={modalAbierto}
          alCerrar={() => setModalAbierto(false)}
          alAgregar={(nuevo) => {
            setDoctores((prev) => [...prev, nuevo]);
            setDoctorId(nuevo.id);
          }}
        />
      ) : null}
    </>
  );
}
