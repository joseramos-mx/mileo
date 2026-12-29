import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { prisma } from "@/lib/prisma";
import {
  exigirUsuario,
  esDelLaboratorio,
  filtroDeCasos,
} from "@/lib/autorizacion";
import {
  llevaSobreImplante,
  revisarAdmision,
  sePuedeEnviar,
} from "@/lib/admision";
import { resumirUnidades } from "@/lib/casos";
import { PasosDelCaso, pasosDelAlta } from "@/componentes/PasosDelCaso";
import { ArchivosDelCaso } from "./ArchivosDelCaso";
import { ListaDeAdmision } from "./ListaDeAdmision";
import { TutorialDeArchivos } from "./TutorialDeArchivos";

export const metadata: Metadata = { title: "Archivos del caso · Mileo" };

/**
 * Alta de caso, paso 3: los archivos y la revisión (SKILL.md O-2).
 *
 * Aquí se sube el escaneo y se revisa que el caso venga completo antes de
 * mandarlo. La lista de admisión bloquea el envío mientras falte algo, y dice
 * qué hacer para completarlo, no qué falló (§6.5). La misma lista corre en el
 * servidor: apagar el botón desde el navegador no sirve de nada.
 */
export default async function PaginaDeArchivos({
  params,
  searchParams,
}: PageProps<"/casos/[id]/archivos">) {
  const usuario = await exigirUsuario();
  const { id } = await params;
  const consulta = await searchParams;
  const forzarTutorial = consulta.tutorial === "1";

  const caso = await prisma.caso.findFirst({
    where: { id, ...filtroDeCasos(usuario) },
    include: {
      paciente: true,
      unidades: { orderBy: { diente: "asc" } },
      archivos: { orderBy: { creadoEn: "asc" } },
    },
  });

  if (!caso) notFound();
  if (!caso.esBorrador) redirect(`/casos/${caso.id}`);

  const delLaboratorio = esDelLaboratorio(usuario);
  const admision = revisarAdmision(caso);
  const listo = sePuedeEnviar(caso);
  const esSobreImplante = llevaSobreImplante(caso.unidades);

  return (
    <div className="mx-auto flex w-full max-w-[80rem] flex-col gap-5 pb-8">
      <header className="flex flex-col gap-3">
        <Link
          href={
            delLaboratorio
              ? `/casos/${caso.id}/capturar`
              : `/casos/${caso.id}/precio`
          }
          className="inline-flex w-fit items-center gap-1.5 text-menor text-enlace underline underline-offset-4"
        >
          <ArrowLeftIcon aria-hidden="true" size={14} />
          {delLaboratorio ? "Regresar al trabajo" : "Regresar a precio y prioridad"}
        </Link>

        <PasosDelCaso
          pasos={pasosDelAlta(caso.id, !delLaboratorio)}
          actual={delLaboratorio ? 3 : 4}
        />

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-titulo font-semibold text-primario">
              Paciente {caso.paciente.folio} · {caso.paciente.iniciales}
            </h1>
            <TutorialDeArchivos
              casoId={caso.id}
              abrirAlInicio={!usuario.tutorialVisto && caso.archivos.length === 0}
              forzarAbrir={forzarTutorial}
            />
          </div>
          {/* Lo que quedó capturado en el paso anterior, para no tener que
              regresar a verificarlo antes de mandar el caso. */}
          <p className="w-full text-cuerpo text-secundario">
            {resumirUnidades(caso.unidades)}
          </p>
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_26rem] xl:items-start">
        <div className="flex flex-col gap-4">
          {caso.requiereCorreccion && caso.motivoCierre ? (
            <p
              role="alert"
              className="rounded-contenedor border border-pendiente/40 bg-pendiente-fondo p-4 text-cuerpo text-pendiente-texto"
            >
              <strong>El laboratorio solicitó corrección de archivos:</strong>{" "}
              {caso.motivoCierre}
            </p>
          ) : null}

          <ArchivosDelCaso
            casoId={caso.id}
            esSobreImplante={esSobreImplante}
            delLaboratorio={delLaboratorio}
            archivos={caso.archivos.map((a) => ({
              id: a.id,
              nombre: a.nombre,
              tipo: a.tipo,
              estado: a.estado,
              bytesTotales: Number(a.bytesTotales),
            }))}
          />
        </div>

        <ListaDeAdmision
          casoId={caso.id}
          puntos={admision}
          listo={listo}
          delLaboratorio={delLaboratorio}
        />
      </div>
    </div>
  );
}
