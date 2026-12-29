import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { prisma } from "@/lib/prisma";
import {
  exigirUsuario,
  esDelLaboratorio,
  filtroDeCasos,
} from "@/lib/autorizacion";
import { PasosDelCaso, pasosDelAlta } from "@/componentes/PasosDelCaso";
import { BotonEnlace } from "@/componentes/Boton";
import { cargarCatalogoDeCotizacion } from "@/lib/cotizador-catalogo";
import {
  METODOS,
  RETENCIONES,
  nombreDelColor,
} from "@/lib/vocabulario";
import { PasoDePrecio } from "./PasoDePrecio";

export const metadata: Metadata = { title: "Precio y prioridad · Mileo" };

/**
 * Alta de caso, paso 3: resumen del trabajo, prioridad y precio estimado.
 *
 * Se ubica entre Trabajo y Archivos para que el doctor revise el detalle
 * completo de cada diente/arcada, escoja prioridad si aplica y pueda regresar
 * a Trabajo si desea ajustar algo antes de subir archivos.
 */
export default async function PaginaDePrecio({
  params,
}: PageProps<"/casos/[id]/precio">) {
  const usuario = await exigirUsuario();
  const { id } = await params;

  const caso = await prisma.caso.findFirst({
    where: { id, ...filtroDeCasos(usuario) },
    include: {
      paciente: true,
      unidades: { orderBy: { diente: "asc" } },
    },
  });

  if (!caso) notFound();
  if (!caso.esBorrador) redirect(`/casos/${caso.id}`);
  if (esDelLaboratorio(usuario)) redirect(`/casos/${caso.id}/archivos`);

  const catalogo = await cargarCatalogoDeCotizacion(prisma);

  const detallesPorClave: Record<string, string[]> = {};
  for (const u of caso.unidades) {
    const clave = `${u.diente ?? u.arcada ?? "caso"}-${u.rol}`;
    const detalles: string[] = [];

    if (u.metodo) detalles.push(METODOS[u.metodo]);
    if (u.color) detalles.push(`Color ${nombreDelColor(u.color)}`);
    if (u.colorBase) detalles.push(`Encía ${nombreDelColor(u.colorBase)}`);
    if (u.colorDientes) {
      detalles.push(`Dientes ${nombreDelColor(u.colorDientes)}`);
    }
    if (u.esImplante) {
      detalles.push(
        u.sistemaImplante
          ? `Implante ${u.sistemaImplante}`
          : "Sobre implante",
      );
    }
    if (u.retencion) detalles.push(RETENCIONES[u.retencion]);
    if (u.espesorAlivioMm !== null) {
      detalles.push(`Alivio ${u.espesorAlivioMm} mm`);
    }
    if (u.grosorMm !== null) detalles.push(`Grosor ${u.grosorMm} mm`);
    if (u.troqueles) detalles.push("Con troqueles");
    if (u.notas) detalles.push(`Nota: ${u.notas}`);

    if (detalles.length > 0) {
      detallesPorClave[clave] = detalles;
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 pb-8">
      <header className="flex flex-col gap-3">
        <Link
          href={`/casos/${caso.id}/capturar`}
          className="inline-flex w-fit items-center gap-1.5 text-menor text-enlace underline underline-offset-4"
        >
          <ArrowLeftIcon aria-hidden="true" size={14} />
          Regresar al trabajo
        </Link>

        <PasosDelCaso pasos={pasosDelAlta(caso.id, true)} actual={3} />

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-titulo font-semibold text-primario">
              Paciente {caso.paciente.folio} · {caso.paciente.iniciales}
            </h1>
            <p className="mt-1 text-cuerpo text-secundario">
              Revise el detalle del trabajo, el precio estimado y la fecha de
              entrega antes de subir archivos.
            </p>
          </div>

          <BotonEnlace href={`/casos/${caso.id}/archivos`} tono="principal">
            Continuar a los archivos
            <ArrowRightIcon aria-hidden="true" size={16} />
          </BotonEnlace>
        </div>
      </header>

      <PasoDePrecio
        casoId={caso.id}
        unidades={caso.unidades.map((u) => ({
          diente: u.diente,
          arcada: u.arcada,
          rol: u.rol,
          material: u.material,
          esImplante: u.esImplante,
          retencion: u.retencion,
          tramoId: u.tramoId,
        }))}
        catalogo={catalogo}
        entregaRapidaInicial={caso.entregaRapida}
        detallesPorClave={detallesPorClave}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <BotonEnlace href={`/casos/${caso.id}/capturar`}>
          <ArrowLeftIcon aria-hidden="true" size={16} />
          Editar trabajo
        </BotonEnlace>
        <BotonEnlace href={`/casos/${caso.id}/archivos`} tono="principal">
          Continuar a los archivos
          <ArrowRightIcon aria-hidden="true" size={16} />
        </BotonEnlace>
      </div>
    </div>
  );
}
