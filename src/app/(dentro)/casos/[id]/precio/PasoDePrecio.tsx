"use client";

import { useState, useTransition } from "react";
import { CalculadoraDePrecios } from "@/componentes/CalculadoraDePrecios";
import type { CatalogoDeCotizacion, UnidadParaCotizar } from "@/lib/cotizador";
import { guardarEntregaRapida } from "../../acciones";
import { ejecutar } from "@/lib/acciones-cliente";

export function PasoDePrecio({
  casoId,
  unidades,
  catalogo,
  entregaRapidaInicial,
  detallesPorClave,
}: {
  casoId: string;
  unidades: UnidadParaCotizar[];
  catalogo: CatalogoDeCotizacion;
  entregaRapidaInicial: boolean;
  detallesPorClave: Record<string, string[]>;
}) {
  const [entregaRapida, setEntregaRapida] = useState(entregaRapidaInicial);
  const [, empezar] = useTransition();

  function cambiarEntrega(rapida: boolean) {
    setEntregaRapida(rapida);
    empezar(async () => {
      await ejecutar(() => guardarEntregaRapida(casoId, rapida));
    });
  }

  return (
    <CalculadoraDePrecios
      unidades={unidades}
      catalogo={catalogo}
      entregaRapida={entregaRapida}
      alCambiarEntregaRapida={cambiarEntrega}
      detallesPorClave={detallesPorClave}
      className="border border-borde"
    />
  );
}
