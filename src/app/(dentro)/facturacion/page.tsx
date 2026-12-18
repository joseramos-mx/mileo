import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { exigirRol, filtroDeCasos } from "@/lib/autorizacion";
import { EstadoVacio } from "@/componentes/EstadoVacio";
import { INDICACIONES } from "@/lib/vocabulario";
import type { CotizacionGuardada } from "@/lib/cotizador";
import { TablaDePagos, type MovimientoDePago } from "./TablaDePagos";

export const metadata: Metadata = { title: "Facturación · Mileo" };

/**
 * Facturación y pagos (O-9).
 *
 * Muestra los pagos individuales por caso (50% de anticipo al enviar y 50% de
 * liquidación al terminar/entregar), para clínica y punto de venta.
 */
export default async function PaginaFacturacion() {
  const usuario = await exigirRol(["CLINICA", "PUNTO_VENTA", "ADMIN"]);

  const casos = await prisma.caso.findMany({
    where: {
      ...filtroDeCasos(usuario),
      esBorrador: false,
    },
    select: {
      id: true,
      folio: true,
      indicacion: true,
      etapa: true,
      enviadoEn: true,
      entregadoEn: true,
      creadoEn: true,
      cotizacion: true,
      paciente: { select: { folio: true, iniciales: true } },
      doctorPuntoVenta: { select: { nombre: true } },
    },
    orderBy: [{ enviadoEn: "desc" }, { creadoEn: "desc" }],
  });

  const movimientos: MovimientoDePago[] = [];

  for (const caso of casos) {
    const cot = caso.cotizacion as Partial<CotizacionGuardada> | null;
    if (!cot || typeof cot.totalCentavos !== "number" || cot.totalCentavos <= 0) {
      continue;
    }

    const total = cot.totalCentavos;
    const anticipo = Math.round(total / 2);
    const liquidacion = total - anticipo;
    const fechaAnticipo = (caso.enviadoEn ?? caso.creadoEn).toISOString();
    const liquidado = Boolean(caso.entregadoEn) || caso.etapa === "ENTREGADO";
    const fechaLiquidacion = caso.entregadoEn
      ? caso.entregadoEn.toISOString()
      : null;

    const detalleBase = [
      INDICACIONES[caso.indicacion].nombre,
      `Paciente ${caso.paciente.folio} · ${caso.paciente.iniciales}`,
      caso.doctorPuntoVenta ? `Dr. ${caso.doctorPuntoVenta.nombre}` : null,
    ]
      .filter(Boolean)
      .join(" · ");

    movimientos.push({
      id: `${caso.id}-liquidacion`,
      casoId: caso.id,
      folio: caso.folio,
      concepto: "Liquidación 50%",
      detalle: detalleBase,
      fecha: fechaLiquidacion,
      montoCentavos: liquidacion,
      estado: liquidado ? "Pagado" : "Pendiente",
    });

    movimientos.push({
      id: `${caso.id}-anticipo`,
      casoId: caso.id,
      folio: caso.folio,
      concepto: "Anticipo 50%",
      detalle: detalleBase,
      fecha: fechaAnticipo,
      montoCentavos: anticipo,
      estado: "Pagado",
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl 2xl:max-w-[90rem] flex-col gap-6 pb-8">
      <header>
        <h1 className="text-titulo font-semibold text-primario">Facturación</h1>
        <p className="mt-1 text-menor text-secundario">
          Historial de pagos por caso divididos en anticipo (50%) y liquidación
          (50%).
        </p>
      </header>

      {movimientos.length === 0 ? (
        <EstadoVacio
          titulo="Todavía no hay pagos registrados"
          explicacion="En cuanto envíes un caso al laboratorio, aquí aparecerán tus pagos de anticipo (50%) y liquidación (50%)."
          ayuda={
            <Link
              className="text-enlace underline underline-offset-4"
              href="/casos/nuevo"
            >
              Crear un caso nuevo
            </Link>
          }
        />
      ) : (
        <TablaDePagos movimientos={movimientos} />
      )}
    </div>
  );
}
