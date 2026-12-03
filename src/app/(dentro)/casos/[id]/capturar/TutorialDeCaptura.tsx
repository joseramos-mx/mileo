"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass } from "@phosphor-icons/react";
import { Boton } from "@/componentes/Boton";
import { TourSpotlight, type PasoSpotlight } from "@/componentes/TourSpotlight";

type PasoDeCaptura = PasoSpotlight & {
  requiereDienteDemo: boolean;
};

const PASOS_CAPTURA: PasoDeCaptura[] = [
  {
    clave: "odontograma",
    titulo: "1. Selecciona los dientes",
    descripcion:
      "Toca cualquier diente del odontograma para agregarlo al caso. Si vas a armar un puente, toca las líneas que unen a dos dientes vecinos.",
    requiereDienteDemo: false,
    posicionPreferida: "derecha",
  },
  {
    clave: "catalogo-diente",
    titulo: "2. Elige qué se le va a hacer",
    descripcion:
      "Al tocar un diente se abre este panel con los trabajos disponibles (corona, cofia, póntico, carilla, implante, etc.). Si buscas una opción avanzada, toca 'Ver el catálogo completo'.",
    requiereDienteDemo: true,
    posicionPreferida: "izquierda",
  },
  {
    clave: "detalle-diente",
    titulo: "3. Material, método y color",
    descripcion:
      "Aquí defines si va sobre implante, el material, el método de fabricación, el tono de la guía Vita (o según foto) y notas para tu técnico.",
    requiereDienteDemo: true,
    posicionPreferida: "izquierda",
  },
  {
    clave: "pestanas-dientes-arcadas",
    titulo: "4. Trabajos por arcada entera",
    descripcion:
      "Si necesitas una guarda oclusal, prótesis, modelo o marcar un antagonista completo, cambia a la pestaña 'Arcadas'.",
    requiereDienteDemo: true,
    posicionPreferida: "abajo",
  },
  {
    clave: "tabla-caso",
    titulo: "5. Resumen de piezas capturadas",
    descripcion:
      "Debajo del odontograma se listan todas las piezas del caso. Toca cualquier renglón para editar ese diente o el ícono de basura para quitarlo.",
    requiereDienteDemo: true,
    posicionPreferida: "arriba",
  },
  {
    clave: "calculadora-precios",
    titulo: "6. Precio estimado y fecha de entrega",
    descripcion:
      "Aquí ves el desglose en tiempo real según tus piezas y materiales, y puedes elegir entre entrega estándar o prioridad en laboratorio.",
    requiereDienteDemo: true,
    posicionPreferida: "arriba",
  },
  {
    clave: "continuar-archivos",
    titulo: "7. Pasa a subir tus escaneos",
    descripcion:
      "Todo se guarda automáticamente. Cuando termines de capturar las piezas, toca 'Continuar a los archivos' para subir tus STL, PLY, OBJ, DICOM o fotos.",
    requiereDienteDemo: false,
    posicionPreferida: "abajo",
  },
];

export function TutorialDeCaptura({
  casoId,
  abrirAlInicio = false,
  alCambiarDemo,
}: {
  casoId: string;
  abrirAlInicio?: boolean;
  alCambiarDemo: (activo: boolean) => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const [indice, setIndice] = useState(0);

  const claveStorage = `mileo-tutorial-captura-${casoId}`;

  const marcarVisto = useCallback(() => {
    try {
      window.localStorage.setItem(claveStorage, "1");
    } catch {
      // Ignorar si localStorage no está disponible.
    }
  }, [claveStorage]);

  const cerrar = useCallback(() => {
    setAbierto(false);
    alCambiarDemo(false);
    marcarVisto();
  }, [alCambiarDemo, marcarVisto]);

  const iniciar = useCallback(() => {
    setIndice(0);
    alCambiarDemo(PASOS_CAPTURA[0].requiereDienteDemo);
    setAbierto(true);
  }, [alCambiarDemo]);

  useEffect(() => {
    if (!abrirAlInicio) return;
    let yaVisto = false;
    try {
      yaVisto = window.localStorage.getItem(claveStorage) === "1";
    } catch {
      yaVisto = false;
    }
    if (yaVisto) return;

    const t = window.setTimeout(() => {
      iniciar();
    }, 250);
    return () => window.clearTimeout(t);
  }, [abrirAlInicio, claveStorage, iniciar]);

  const irAPaso = useCallback(
    (nuevoIndice: number) => {
      const clamped = Math.max(0, Math.min(PASOS_CAPTURA.length - 1, nuevoIndice));
      alCambiarDemo(PASOS_CAPTURA[clamped].requiereDienteDemo);
      setIndice(clamped);
    },
    [alCambiarDemo],
  );

  return (
    <>
      <Boton
        type="button"
        tono="borde"
        onClick={iniciar}
        className="px-3 text-menor"
      >
        <Compass aria-hidden="true" size={16} />
        Ver tutorial
      </Boton>

      <TourSpotlight
        abierto={abierto}
        atributoData="data-tour-captura"
        pasos={PASOS_CAPTURA}
        indice={indice}
        alCambiarIndice={irAPaso}
        alCerrar={cerrar}
        accionFinalExtra={
          <Link
            href={`/casos/${casoId}/archivos?tutorial=1`}
            onClick={() => {
              alCambiarDemo(false);
              marcarVisto();
            }}
            className="area-tactil inline-flex items-center gap-1.5 rounded-control bg-accion px-3 text-menor font-medium text-sobre-accion transition-colors hover:bg-accion-encima"
          >
            Ir a archivos
            <ArrowRight aria-hidden="true" size={15} />
          </Link>
        }
      />
    </>
  );
}
