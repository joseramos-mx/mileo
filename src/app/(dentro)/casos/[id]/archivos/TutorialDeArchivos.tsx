"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Compass } from "@phosphor-icons/react";
import { Boton } from "@/componentes/Boton";
import {
  buscarElementoSpotlight,
  TourSpotlight,
  type PasoSpotlight,
} from "@/componentes/TourSpotlight";

const PASOS_ARCHIVOS: PasoSpotlight[] = [
  {
    clave: "ESCANEO_PREPARACION",
    titulo: "1. Escaneo de la preparación",
    descripcion:
      "Sube aquí el escaneo de la arcada que preparaste (o el conjunto completo). Se aceptan archivos STL, PLY, OBJ, DICOM o ZIP.",
    posicionPreferida: "derecha",
  },
  {
    clave: "ESCANEO_ANTAGONISTA",
    titulo: "2. Antagonista y mordida",
    descripcion:
      "Sube el escaneo de la arcada opuesta y el registro de mordida para que el técnico monte el caso con precisión.",
    posicionPreferida: "derecha",
  },
  {
    clave: "FOTO_COLOR",
    titulo: "3. Foto del color",
    descripcion:
      "Adjunta una fotografía con buena luz (idealmente con guía de color) para igualar el tono exacto del paciente.",
    posicionPreferida: "derecha",
  },
  {
    clave: "OTRO",
    titulo: "4. Archivo sobre implantes digitales",
    descripcion:
      "Como incluiste unidades sobre implante, sube aquí el escaneo con cuerpo de escaneo (scanbody) o librería digital.",
    posicionPreferida: "derecha",
  },
  {
    clave: "lista-admision",
    titulo: "Antes de mandarlo",
    descripcion:
      "Aquí ves en tiempo real qué requisitos faltan para enviar el caso sin riesgo de devoluciones.",
    posicionPreferida: "izquierda",
  },
  {
    clave: "boton-enviar",
    titulo: "Mandar el caso al laboratorio",
    descripcion:
      "En cuanto todos los puntos de la lista estén en verde, este botón se activa para enviar tu caso al laboratorio.",
    posicionPreferida: "izquierda",
  },
];

export function TutorialDeArchivos({
  casoId,
  abrirAlInicio = false,
  forzarAbrir = false,
}: {
  casoId: string;
  abrirAlInicio?: boolean;
  forzarAbrir?: boolean;
}) {
  const [abierto, setAbierto] = useState(false);
  const [pasosActivos, setPasosActivos] = useState<PasoSpotlight[]>([]);
  const [indice, setIndice] = useState(0);

  const claveStorage = `mileo-tutorial-archivos-${casoId}`;

  const cerrar = useCallback(() => {
    setAbierto(false);
    try {
      window.localStorage.setItem(claveStorage, "1");
    } catch {
      // Ignorar si localStorage no está disponible.
    }
  }, [claveStorage]);

  const iniciar = useCallback(() => {
    const disponibles = PASOS_ARCHIVOS.filter(
      (p) => buscarElementoSpotlight("data-tour-archivos", p.clave) !== null,
    );
    if (disponibles.length === 0) return;
    setPasosActivos(disponibles);
    setIndice(0);
    setAbierto(true);
  }, []);

  useEffect(() => {
    if (forzarAbrir) {
      const t = window.setTimeout(iniciar, 180);
      return () => window.clearTimeout(t);
    }
    if (!abrirAlInicio) return;

    let yaVisto = false;
    try {
      yaVisto = window.localStorage.getItem(claveStorage) === "1";
    } catch {
      yaVisto = false;
    }
    if (yaVisto) return;

    const t = window.setTimeout(iniciar, 250);
    return () => window.clearTimeout(t);
  }, [abrirAlInicio, claveStorage, forzarAbrir, iniciar]);

  const pasosNumerados = useMemo(
    () =>
      pasosActivos.map((p, i) => ({
        ...p,
        titulo: p.titulo.replace(/^\d+\.\s*/, `${i + 1}. `),
      })),
    [pasosActivos],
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
        atributoData="data-tour-archivos"
        pasos={pasosNumerados}
        indice={indice}
        alCambiarIndice={setIndice}
        alCerrar={cerrar}
      />
    </>
  );
}
