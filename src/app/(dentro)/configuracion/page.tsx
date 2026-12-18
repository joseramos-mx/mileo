import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import {
  exigirUsuario,
  puedeInvitar,
  rolesQuePuedeInvitar,
  VERSION_AVISO_PRIVACIDAD,
} from "@/lib/autorizacion";
import { ROLES } from "@/lib/vocabulario";
import { fechaLarga } from "@/lib/fechas";
import { InterruptorDeTema } from "@/componentes/InterruptorDeTema";
import { Avisos } from "./Avisos";
import { Invitaciones } from "./Invitaciones";

export const metadata: Metadata = { title: "Configuración · Mileo" };

export default async function PaginaDeConfiguracion() {
  const usuario = await exigirUsuario();
  const esAdmin = usuario.rol === "ADMIN";

  const [completo, invitaciones, clinicas] = await Promise.all([
    prisma.usuario.findUniqueOrThrow({
      where: { id: usuario.id },
      select: {
        avisoPorCorreo: true,
        avisoPorWhatsapp: true,
        telefono: true,
        clinica: { select: { nombre: true } },
      },
    }),
    puedeInvitar(usuario)
      ? prisma.invitacion.findMany({
        where: { creadaPorId: usuario.id },
        orderBy: { creadoEn: "desc" },
        take: 20,
      })
      : Promise.resolve([]),
    esAdmin
      ? prisma.clinica.findMany({
        select: { id: true, nombre: true },
        orderBy: { nombre: "asc" },
      })
      : Promise.resolve([]),
  ]);

  const mostrarInvitaciones = puedeInvitar(usuario);

  return (
    <div className="mx-auto flex w-full max-w-7xl 2xl:max-w-[90rem] flex-col gap-6 pb-8">
      <h1 className="pt-4 pb-4 text-titulo font-semibold text-primario">
        Configuración
      </h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="flex flex-col gap-3 rounded-contenedor border border-borde bg-superficie p-5">
          <h2 className="text-subtitulo font-semibold text-primario">
            Su cuenta
          </h2>
          <dl className="flex flex-col gap-2 text-cuerpo">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="shrink-0 text-secundario">Nombre</dt>
              <dd className="text-right text-primario">
                {usuario.nombreCompleto}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="shrink-0 text-secundario">Correo</dt>
              <dd className="text-right break-all text-primario">
                {usuario.correo}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="shrink-0 text-secundario">Rol</dt>
              <dd className="text-right text-primario">
                {ROLES[usuario.rol]}
              </dd>
            </div>
            {completo.clinica ? (
              <div className="flex items-baseline justify-between gap-4">
                <dt className="shrink-0 text-secundario">Clínica</dt>
                <dd className="text-right text-primario">
                  {completo.clinica.nombre}
                </dd>
              </div>
            ) : null}
            <div className="flex items-baseline justify-between gap-4">
              <dt className="shrink-0 text-secundario">Aviso de privacidad</dt>
              <dd className="text-right text-primario">
                Versión {VERSION_AVISO_PRIVACIDAD}
                {usuario.avisoPrivacidadAceptadoEn
                  ? `, aceptado el ${fechaLarga(usuario.avisoPrivacidadAceptadoEn)}`
                  : ""}
              </dd>
            </div>
          </dl>
        </section>

        <Avisos
          porCorreo={completo.avisoPorCorreo}
          porWhatsapp={completo.avisoPorWhatsapp}
          telefono={completo.telefono}
        />

        <section
          className={`flex flex-col items-start gap-3 rounded-contenedor border border-borde bg-superficie p-5 ${mostrarInvitaciones ? "self-start" : "lg:col-span-2"
            }`}
        >
          <h2 className="text-subtitulo font-semibold text-primario">
            Cómo se ve Mileo
          </h2>
          <p className="text-menor text-secundario">
            El tema claro es el que recomiendo en el consultorio, donde hay mucha
            luz. Las pantallas donde se juzga color se quedan claras de todos
            modos.
          </p>
          <InterruptorDeTema />
        </section>

        {mostrarInvitaciones ? (
          <Invitaciones
            esAdmin={esAdmin}
            roles={rolesQuePuedeInvitar(usuario)}
            clinicas={clinicas}
            invitaciones={invitaciones.map((i) => ({
              id: i.id,
              correo: i.correo,
              rol: i.rol,
              aceptada: i.aceptadaEn !== null,
              expiraEn: i.expiraEn.toISOString(),
            }))}
          />
        ) : null}
      </div>
    </div>
  );
}
