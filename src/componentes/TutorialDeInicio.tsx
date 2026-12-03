"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { Compass } from "@phosphor-icons/react";
import { Boton } from "@/componentes/Boton";
import {
  buscarElementoSpotlight,
  TourSpotlight,
  type PasoSpotlight,
} from "@/componentes/TourSpotlight";
import { marcarTutorialVisto } from "@/app/(dentro)/acciones-tutorial";

const PASOS_DEL_TOUR: PasoSpotlight[] = [
  {
    clave: "accesos-rapidos",
    titulo: "Empieza un caso rápido",
    descripcion:
      "Elige el tipo de trabajo que necesitas (Coronas y puentes, Sobre implante, Guardas, Modelo 3D, etc.) para iniciar la captura en 3 pasos: paciente, odontograma y escaneos.",
    posicionPreferida: "abajo",
  },
  {
    clave: "nuevo-caso",
    titulo: "Botón de Nuevo caso",
    descripcion:
      "Desde aquí también puedes crear un caso nuevo en cualquier momento, sin importar en qué pantalla te encuentres.",
    posicionPreferida: "abajo",
  },
  {
    clave: "meta-mes",
    titulo: "Meta del mes",
    descripcion:
      "Muestra cuántos casos entregados lleva tu clínica en el mes respecto al objetivo mensual.",
    posicionPreferida: "abajo",
  },
  {
    clave: "nav-inicio",
    titulo: "Inicio",
    descripcion:
      "Tu bandeja principal: aquí verás de un vistazo qué casos requieren tu aprobación, los diseños recientes y el avance de los que están en curso.",
    posicionPreferida: "derecha",
  },
  {
    clave: "nav-casos",
    titulo: "Casos",
    descripcion:
      "Consulta el listado completo de tus casos enviados, entregados y los borradores guardados en 'Sin terminar de capturar'.",
    posicionPreferida: "derecha",
  },
  {
    clave: "nav-meta",
    titulo: "Meta",
    descripcion:
      "Revisa a detalle el cumplimiento mensual de tu clínica y el historial de casos entregados.",
    posicionPreferida: "derecha",
  },
  {
    clave: "nav-facturacion",
    titulo: "Facturación",
    descripcion:
      "Consulta los costos, cotizaciones y movimientos de tus casos.",
    posicionPreferida: "derecha",
  },
  {
    clave: "nav-aprender",
    titulo: "Aprender",
    descripcion:
      "Encuentra guías para exportar archivos desde tu escáner (Medit, 3Shape, iTero, etc.) y vuelve a abrir este recorrido cuando lo necesites.",
    posicionPreferida: "derecha",
  },
  {
    clave: "nav-configuracion",
    titulo: "Configuración",
    descripcion:
      "Administra tus avisos por correo o WhatsApp, cambia entre tema claro y oscuro e invita a otros doctores de tu clínica.",
    posicionPreferida: "derecha",
  },
];

export function TutorialDeInicio({
  tutorialVisto,
  abrirAlInicio = false,
  forzarAbrir = false,
  etiquetaBoton = "Ver tutorial de inicio",
  varianteBoton = "borde",
  mostrarBoton = true,
}: {
  tutorialVisto: boolean;
  abrirAlInicio?: boolean;
  forzarAbrir?: boolean;
  etiquetaBoton?: string;
  varianteBoton?: "borde" | "texto";
  mostrarBoton?: boolean;
}) {
  const [abierto, setAbierto] = useState(false);
  const [pasosActivos, setPasosActivos] = useState<PasoSpotlight[]>([]);
  const [indice, setIndice] = useState(0);
  const [, empezar] = useTransition();

  const cerrar = useCallback(() => {
    setAbierto(false);
    if (!tutorialVisto) {
      empezar(() => void marcarTutorialVisto());
    }
  }, [tutorialVisto]);

  const iniciarTour = useCallback(() => {
    const disponibles = PASOS_DEL_TOUR.filter(
      (p) => buscarElementoSpotlight("data-tour", p.clave) !== null,
    );
    if (disponibles.length === 0) return;
    setPasosActivos(disponibles);
    setIndice(0);
    setAbierto(true);
  }, []);

  useEffect(() => {
    if (forzarAbrir) {
      const t = window.setTimeout(() => {
        iniciarTour();
      }, 150);
      return () => window.clearTimeout(t);
    }

    if (!abrirAlInicio || tutorialVisto) return;

    const temporizador = window.setTimeout(() => {
      iniciarTour();
    }, 220);

    return () => window.clearTimeout(temporizador);
  }, [abrirAlInicio, forzarAbrir, iniciarTour, tutorialVisto]);

  return (
    <>
      {mostrarBoton ? (
        <Boton
          type="button"
          tono={varianteBoton}
          onClick={iniciarTour}
          className="w-fit"
        >
          <Compass aria-hidden="true" size={18} />
          {etiquetaBoton}
        </Boton>
      ) : null}

      <TourSpotlight
        abierto={abierto}
        atributoData="data-tour"
        pasos={pasosActivos}
        indice={indice}
        alCambiarIndice={setIndice}
        alCerrar={cerrar}
      />
    </>
  );
}
