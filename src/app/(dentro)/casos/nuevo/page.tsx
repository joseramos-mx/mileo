import type { Metadata } from "next";
import Link from "next/link";
import {
  exigirUsuario,
  esDelLaboratorio,
  esPuntoDeVenta,
} from "@/lib/autorizacion";
import { prisma } from "@/lib/prisma";
import { siguienteFolioDePaciente } from "@/lib/casos";
import { PasosDelCaso, pasosDelAlta } from "@/componentes/PasosDelCaso";
import { FormularioDeCaso } from "./FormularioDeCaso";

export const metadata: Metadata = { title: "Crear caso · Mileo" };

export default async function PaginaDeCasoNuevo() {
  const usuario = await exigirUsuario();
  const puntoVenta = esPuntoDeVenta(usuario);
  const delLaboratorio = esDelLaboratorio(usuario);
  const requiereDoctorAsociado = puntoVenta || delLaboratorio;

  let clinicaIdParaFolio = usuario.clinicaId;
  if (!clinicaIdParaFolio && delLaboratorio) {
    const interna = await prisma.clinica.findFirst({
      where: { nombre: "Laboratorio · Casos directos" },
      select: { id: true },
    });
    clinicaIdParaFolio = interna?.id ?? null;
  }

  const [folioSugerido, doctores] = await Promise.all([
    clinicaIdParaFolio ? siguienteFolioDePaciente(clinicaIdParaFolio) : "1",
    puntoVenta
      ? prisma.doctorPuntoVenta.findMany({
          where: { puntoVentaId: usuario.id },
          select: { id: true, nombre: true, telefono: true },
          orderBy: { nombre: "asc" },
        })
      : delLaboratorio
        ? prisma.doctorPuntoVenta.findMany({
            where: {
              puntoVenta: { rol: { in: ["LABORATORIO", "ADMIN"] } },
            },
            select: { id: true, nombre: true, telefono: true },
            orderBy: { nombre: "asc" },
          })
        : Promise.resolve([]),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <header className="flex flex-col gap-3">
        <Link
          href="/"
          className="text-menor text-enlace underline underline-offset-4"
        >
          Regresar al inicio
        </Link>

        <PasosDelCaso pasos={pasosDelAlta()} actual={1} />

        <div>
          <h1 className="text-titulo font-semibold text-primario">
            Crear caso
          </h1>
          <p className="mt-1 text-cuerpo text-secundario">
            Guardo lo que escriba conforme avanza; si se sale, lo encuentra
            igual.
          </p>
        </div>
      </header>

      <FormularioDeCaso
        folioSugerido={folioSugerido}
        esPuntoVenta={requiereDoctorAsociado}
        doctoresIniciales={doctores}
      />
    </div>
  );
}
