import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { exigirUsuario, esDelLaboratorio } from "@/lib/autorizacion";
import { casosQueLeTocan, borradoresDeLaClinica } from "@/lib/casos";
import {
  casosEnCurso,
  disenosRecientes,
  escanerDeLaClinica,
} from "@/lib/inicio";
import { RENDERS_3D } from "@/lib/entrada";
import { PanelDeBienvenida } from "@/componentes/PanelDeBienvenida";
import { TarjetaDeEscaner } from "@/componentes/TarjetaDeEscaner";
import { TarjetaDeDiseno } from "@/componentes/TarjetaDeDiseno";
import { TarjetaDeCaso } from "@/componentes/TarjetaDeCaso";
import { TablaDeBorradores } from "@/componentes/TablaDeBorradores";
import { EstadoVacio } from "@/componentes/EstadoVacio";
import { BotonEnlace } from "@/componentes/Boton";
import { TutorialDeInicio } from "@/componentes/TutorialDeInicio";
import { RequiereAtencion } from "@/app/(dentro)/RequiereAtencion";

export const metadata: Metadata = { title: "Inicio · Mileo" };

/**
 * El inicio del doctor (SKILL.md §6.10).
 *
 * No es un tablero: es una bandeja de pendientes. Lo más grande de la pantalla
 * dice cuántos casos necesitan de él; abajo, el estado de sus casos y lo último
 * que pasó con cada diseño. Nada que no pueda accionar.
 *
 * En escritorio el panel de bienvenida y el recuadro de abajo llenan
 * exactamente lo que queda de ventana: el recuadro se estira a lo que sobra y
 * lo que no cabe se desplaza dentro de sus columnas, en vez de alargar la
 * página. Los borradores quedan después del recuadro.
 */
export default async function PaginaDeInicio({
  searchParams,
}: {
  searchParams: Promise<{ tutorial?: string }>;
}) {
  const usuario = await exigirUsuario();
  const consulta = await searchParams;
  const forzarTutorial = consulta.tutorial === "1";

  // El laboratorio abre en "requiere atención": es su primera pantalla de la
  // mañana (O-5).
  if (esDelLaboratorio(usuario)) return <RequiereAtencion />;

  const mostrarEscaner = usuario.rol === "CLINICA" && usuario.tieneEscaner;
  const [leTocan, borradores, enCurso, disenos, escaner] = await Promise.all([
    casosQueLeTocan(usuario),
    borradoresDeLaClinica(usuario),
    casosEnCurso(usuario),
    disenosRecientes(usuario),
    mostrarEscaner ? escanerDeLaClinica(usuario) : Promise.resolve(null),
  ]);

  const nombreDePila = usuario.nombreCompleto.split(" ")[0];
  const sinNada =
    leTocan.length === 0 && enCurso.length === 0 && borradores.length === 0;

  // Qué renders 3D ya entregó el equipo de diseño. Se pregunta una vez, aquí,
  // y no una vez por tarjeta.
  const renders = Object.fromEntries(
    RENDERS_3D.map((render) => [
      render.ruta,
      fs.existsSync(path.join(process.cwd(), "public", render.ruta)),
    ]),
  );

  if (sinNada) {
    return (
      <div className="flex flex-col gap-4">
        <PanelDeBienvenida
          nombreDePila={nombreDePila}
          cuantosLeTocan={0}
          puedeCrearCasos
          renders={renders}
        />
        <EstadoVacio
          titulo="Aquí van a aparecer sus casos"
          explicacion={
            "Para empezar, cree un caso y suba el escaneo desde el equipo que ya tiene. " +
            "Mileo recibe STL, PLY, OBJ, DICOM y ZIP, venga de la marca que venga."
          }
          accion={
            <BotonEnlace href="/casos/nuevo" tono="principal" tamano="grande">
              Crear mi primer caso
            </BotonEnlace>
          }
          ayuda={
            <div className="flex flex-wrap items-center justify-center gap-4">
              <TutorialDeInicio
                tutorialVisto={usuario.tutorialVisto}
                abrirAlInicio
                forzarAbrir={forzarTutorial}
                etiquetaBoton="Ver tutorial de inicio"
                varianteBoton="texto"
              />
              <Link
                className="text-enlace underline underline-offset-4"
                href="/ayuda/guias-de-exportacion"
              >
                Ver cómo exportar desde mi escáner
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Lo que cabe en una pantalla: la bienvenida y el recuadro. */}
      <div className="flex flex-col gap-4">
        <PanelDeBienvenida
          nombreDePila={nombreDePila}
          cuantosLeTocan={leTocan.length}
          puedeCrearCasos
          renders={renders}
        />

        <hr className="linea-suave shrink-0" />

        <div
          className={
            mostrarEscaner
              ? "grid grid-cols-1 gap-3 lg:grid-cols-2 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(15.5rem,19rem)_minmax(0,1fr)_minmax(18rem,23.75rem)] 2xl:grid-cols-[minmax(17rem,21rem)_minmax(0,1fr)_minmax(20rem,26rem)]"
              : "grid grid-cols-1 gap-3 lg:grid-cols-2 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,1fr)_minmax(18rem,23.75rem)] 2xl:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)]"
          }
        >
          {mostrarEscaner ? <TarjetaDeEscaner escaner={escaner} /> : null}

          {/* Lo último que pasó con cada diseño. */}
          <div className="flex min-w-0 flex-col gap-3">
            {disenos.length === 0 ? (
              <p className="vidrio rounded-contenedor p-6 text-cuerpo text-secundario">
                Todavía no hay diseños en curso. En cuanto su técnico termine
                uno, se lo mando aquí para que lo apruebe.
              </p>
            ) : (
              disenos.map((diseno) => (
                <TarjetaDeDiseno key={diseno.casoId} diseno={diseno} />
              ))
            )}
          </div>

          {/* El estado de cada caso, con la misma tarjeta que en todas las
              demás pantallas. Lo que no cabe se desplaza dentro de la columna. */}
          <aside
            aria-labelledby="en-curso"
            className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 lg:col-span-2 xl:col-span-1 xl:flex xl:flex-col"
          >
            <h2 id="en-curso" className="sr-only">
              Sus casos en curso
            </h2>

            {enCurso.map((caso) => (
              <TarjetaDeCaso key={caso.id} caso={caso} className="shrink-0" />
            ))}

            <Link
              href="/casos"
              className={
                enCurso.length % 2 === 0
                  ? "alto-tactil relative inline-flex w-fit shrink-0 items-center self-start rounded-full bg-accion px-6 text-cuerpo font-medium text-sobre-accion transition-colors duration-150 hover:bg-accion-encima md:col-span-2"
                  : "alto-tactil relative inline-flex w-fit shrink-0 items-center self-start rounded-full bg-accion px-6 text-cuerpo font-medium text-sobre-accion transition-colors duration-150 hover:bg-accion-encima md:place-self-center xl:place-self-auto xl:self-start"
              }
            >
              Ver mis casos
              {leTocan.length > 0 ? (
                <>
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 -right-1 size-3 rounded-full bg-pendiente"
                  />
                  <span className="sr-only">
                    , {leTocan.length} necesitan de usted
                  </span>
                </>
              ) : null}
            </Link>
          </aside>
        </div>
      </div>

      {/* Los borradores van después del recuadro, no adentro. */}
      {borradores.length > 0 ? (
        <section
          aria-labelledby="borradores"
          className="flex flex-col gap-3"
        >
          <hr className="linea-suave" />
          <div>
            <h2
              id="borradores"
              className="text-subtitulo font-semibold text-primario"
            >
              Sin terminar de capturar
            </h2>
            <p className="text-menor text-secundario">
              Guardé lo que llevaba. Puede continuar donde se quedó.
            </p>
          </div>
          <TablaDeBorradores borradores={borradores} />
        </section>
      ) : null}
      {forzarTutorial || !usuario.tutorialVisto ? (
        <TutorialDeInicio
          tutorialVisto={usuario.tutorialVisto}
          abrirAlInicio={!usuario.tutorialVisto}
          forzarAbrir={forzarTutorial}
          mostrarBoton={false}
        />
      ) : null}
    </div>
  );
}
