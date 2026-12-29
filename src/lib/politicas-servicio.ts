export type BloqueDeTerminos =
  | { tipo: "parrafo"; texto: string }
  | { tipo: "lista"; items: string[] }
  | { tipo: "tabla"; encabezados: [string, string]; filas: [string, string][] };

export type SeccionDeTerminos = {
  titulo: string;
  bloques: BloqueDeTerminos[];
};

export const TERMINOS_ENCABEZADO = {
  titulo: "TÉRMINOS Y CONDICIONES DE SERVICIO",
  subtitulo: "MILEO – RMS Zahnfacturing",
  ultimaActualizacion: "29 de diciembre de 2026",
  introduccion:
    "Al utilizar la plataforma Mileo y solicitar cualquiera de los servicios de RMS Zahnfacturing, el usuario acepta los presentes Términos y Condiciones. Estos establecen las reglas aplicables a la solicitud, fabricación, pago, entrega y garantía de los trabajos dentales.",
};

export const TERMINOS_SECCIONES: SeccionDeTerminos[] = [
  {
    titulo: "1. Objeto del servicio",
    bloques: [
      {
        tipo: "parrafo",
        texto:
          "RMS Zahnfacturing ofrece servicios de diseño, fabricación y elaboración de trabajos dentales personalizados, de acuerdo con las especificaciones, archivos digitales, indicaciones y requerimientos proporcionados por el cliente a través de Mileo o por los medios de comunicación autorizados.",
      },
      {
        tipo: "parrafo",
        texto:
          "La plataforma Mileo permite gestionar solicitudes, consultar cotizaciones, realizar pagos y dar seguimiento al estado de los casos.",
      },
    ],
  },
  {
    titulo: "2. Solicitud y registro de casos",
    bloques: [
      {
        tipo: "parrafo",
        texto:
          "Para iniciar un trabajo, el cliente deberá proporcionar la información y los archivos necesarios para su elaboración, incluyendo, según corresponda:",
      },
      {
        tipo: "lista",
        items: [
          "Escaneos intraorales o modelos digitales.",
          "Tipo de trabajo solicitado.",
          "Material y características requeridas.",
          "Color y especificaciones estéticas.",
          "Indicaciones técnicas necesarias para su fabricación.",
        ],
      },
      {
        tipo: "parrafo",
        texto:
          "El cliente será responsable de verificar que la información y los archivos proporcionados sean correctos, completos y correspondan al paciente y trabajo solicitados.",
      },
      {
        tipo: "parrafo",
        texto:
          "RMS Zahnfacturing podrá solicitar información adicional o un nuevo escaneo cuando los archivos recibidos no cumplan con las condiciones necesarias para iniciar la fabricación.",
      },
    ],
  },
  {
    titulo: "3. Precios y condiciones de pago",
    bloques: [
      {
        tipo: "parrafo",
        texto:
          "Para iniciar la fabricación de un trabajo se requiere un anticipo equivalente al 50 % del importe total del trabajo cotizado.",
      },
      {
        tipo: "parrafo",
        texto:
          "El 50 % restante deberá liquidarse conforme a la modalidad de entrega seleccionada:",
      },
      {
        tipo: "lista",
        items: [
          "Entrega local: el cliente deberá cubrir el 50 % restante del trabajo y el costo de envío correspondiente, cuando aplique. El costo del envío dependerá de la zona de entrega.",
          "Envío nacional: el cliente deberá liquidar el 50 % restante del trabajo y el 100 % del costo del envío seleccionado, ya sea estándar o exprés, antes de realizar el despacho del paquete.",
          "Recolección en sucursal: el cliente deberá liquidar el 50 % restante del trabajo antes de recibirlo en la sucursal. Esta modalidad no genera costos de envío.",
        ],
      },
      {
        tipo: "parrafo",
        texto:
          "Los costos de envío se determinarán de acuerdo con el destino, la modalidad seleccionada y las tarifas vigentes del servicio de mensajería o entrega.",
      },
      {
        tipo: "parrafo",
        texto:
          "En todos los casos, cualquier saldo pendiente deberá estar liquidado antes de liberar o entregar el trabajo al cliente.",
      },
      {
        tipo: "parrafo",
        texto:
          "Los precios serán los establecidos en la cotización correspondiente a cada caso. Cualquier modificación solicitada después de iniciar la fabricación podrá generar costos adicionales y ajustes en los tiempos de entrega.",
      },
      {
        tipo: "parrafo",
        texto:
          "Los servicios adicionales, como escaneos independientes, nuevos registros o trabajos extraordinarios, se cobrarán conforme a las tarifas vigentes.",
      },
    ],
  },
  {
    titulo: "4. Tiempos de fabricación y entrega",
    bloques: [
      {
        tipo: "parrafo",
        texto:
          "Los tiempos estimados de fabricación comenzarán a contabilizarse únicamente cuando RMS Zahnfacturing haya recibido y validado toda la información necesaria para trabajar en el caso.",
      },
      {
        tipo: "parrafo",
        texto: "Se considerará un caso completo cuando cuente con:",
      },
      {
        tipo: "lista",
        items: [
          "Archivos y escaneos necesarios.",
          "Selección de color, cuando corresponda.",
          "Indicaciones y especificaciones del trabajo.",
          "Información adicional requerida para su elaboración.",
        ],
      },
      {
        tipo: "parrafo",
        texto:
          "Los tiempos de entrega son estimados y pueden variar dependiendo de la complejidad del caso, las características del trabajo, las pruebas necesarias o las modificaciones solicitadas.",
      },
      {
        tipo: "parrafo",
        texto:
          "RMS Zahnfacturing notificará al cliente cuando exista alguna situación que pueda afectar el tiempo inicialmente estimado.",
      },
    ],
  },
  {
    titulo: "5. Servicio de escaneo",
    bloques: [
      {
        tipo: "parrafo",
        texto:
          "RMS Zahnfacturing ofrece servicio de escaneo en el consultorio del cliente bajo las siguientes condiciones:",
      },
      {
        tipo: "lista",
        items: [
          "El escaneo estará incluido sin costo adicional cuando el trabajo sea realizado con RMS Zahnfacturing, siempre que el pedido sea de al menos $1,400 MXN y se encuentre dentro de la zona de cobertura establecida.",
          "Cuando el cliente solicite únicamente un escaneo o un nuevo registro de paciente sin contratar un trabajo, el servicio tendrá un costo de $499 MXN.",
          "Si es necesario repetir un escaneo porque el paciente o el caso no se encontraba preparado en la visita programada, se aplicará nuevamente el costo de $499 MXN.",
        ],
      },
      {
        tipo: "parrafo",
        texto:
          "La cobertura del servicio de escaneo estará sujeta a las zonas y condiciones operativas establecidas por RMS Zahnfacturing.",
      },
    ],
  },
  {
    titulo: "6. Trabajos de prótesis removibles",
    bloques: [
      {
        tipo: "parrafo",
        texto:
          "Los trabajos de prótesis removibles pueden requerir diferentes etapas de elaboración y validación.",
      },
      {
        tipo: "parrafo",
        texto: "Como referencia, los tiempos estimados por etapa son:",
      },
      {
        tipo: "tabla",
        encabezados: ["Etapa", "Tiempo estimado"],
        filas: [
          ["Prueba de rodillos", "2 días"],
          ["Prueba de dientes", "3 días"],
          ["Acabado final", "3 días"],
        ],
      },
      {
        tipo: "parrafo",
        texto:
          "Estos tiempos corresponden a estimaciones por etapa y pueden extenderse dependiendo de las características del caso, las observaciones del cliente o los ajustes necesarios.",
      },
      {
        tipo: "parrafo",
        texto:
          "La continuidad de cada etapa dependerá de la revisión y aprobación correspondiente por parte del cliente.",
      },
    ],
  },
  {
    titulo: "7. Modificaciones y ajustes",
    bloques: [
      {
        tipo: "parrafo",
        texto:
          "Cuando el cliente solicite modificaciones a un trabajo después de haber aprobado las especificaciones iniciales, RMS Zahnfacturing evaluará si estas pueden realizarse y si generan costos o tiempos adicionales.",
      },
      {
        tipo: "parrafo",
        texto:
          "Las modificaciones derivadas de información incorrecta, archivos incompletos o indicaciones equivocadas proporcionadas por el cliente podrán generar cargos adicionales.",
      },
      {
        tipo: "parrafo",
        texto:
          "Los ajustes cubiertos por la garantía se atenderán conforme a las condiciones establecidas en el apartado correspondiente.",
      },
    ],
  },
  {
    titulo: "8. Garantía de los trabajos",
    bloques: [
      {
        tipo: "parrafo",
        texto:
          "RMS Zahnfacturing ofrece una garantía de 90 días naturales a partir de la entrega del trabajo, sujeta a las siguientes condiciones:",
      },
      {
        tipo: "parrafo",
        texto: "La garantía cubre:",
      },
      {
        tipo: "lista",
        items: [
          "Defectos atribuibles a la fabricación.",
          "Problemas de ajuste atribuibles al proceso de elaboración, dentro del alcance técnico del trabajo.",
        ],
      },
      {
        tipo: "parrafo",
        texto:
          "Para hacer válida la garantía, el trabajo deberá haber sido manipulado, probado, ajustado y cementado, cuando corresponda, siguiendo las indicaciones técnicas proporcionadas por RMS Zahnfacturing.",
      },
      {
        tipo: "parrafo",
        texto:
          "La garantía no cubrirá daños derivados de manipulación incorrecta, modificaciones realizadas por terceros o incumplimiento de las indicaciones técnicas, ni aquellos supuestos que se establezcan expresamente en las condiciones particulares de garantía.",
      },
      {
        tipo: "parrafo",
        texto:
          "Para solicitar una revisión por garantía, el cliente deberá proporcionar el folio del caso y la información o evidencia necesaria para evaluar el problema.",
      },
      {
        tipo: "parrafo",
        texto:
          "RMS Zahnfacturing determinará, previa revisión, si el inconveniente corresponde a un defecto cubierto por la garantía.",
      },
    ],
  },
  {
    titulo: "9. Responsabilidades del cliente",
    bloques: [
      {
        tipo: "parrafo",
        texto: "El cliente se compromete a:",
      },
      {
        tipo: "lista",
        items: [
          "Proporcionar información y archivos correctos y completos.",
          "Verificar las especificaciones del trabajo solicitado.",
          "Revisar y aprobar las pruebas correspondientes.",
          "Realizar los pagos en los plazos establecidos.",
          "Seguir las indicaciones técnicas proporcionadas para la manipulación, colocación y cuidado de los trabajos.",
          "Contar con las autorizaciones y consentimientos necesarios para compartir los datos y archivos de sus pacientes con RMS Zahnfacturing.",
        ],
      },
    ],
  },
  {
    titulo: "10. Responsabilidades de RMS Zahnfacturing",
    bloques: [
      {
        tipo: "parrafo",
        texto: "RMS Zahnfacturing se compromete a:",
      },
      {
        tipo: "lista",
        items: [
          "Elaborar los trabajos conforme a las especificaciones acordadas y aprobadas.",
          "Mantener comunicación sobre el estado de los casos.",
          "Informar sobre situaciones que puedan afectar los tiempos de fabricación o entrega.",
          "Proporcionar las indicaciones técnicas necesarias para el manejo de los trabajos.",
          "Atender las solicitudes de revisión que correspondan conforme a las condiciones de garantía.",
        ],
      },
    ],
  },
  {
    titulo: "11. Aceptación de los términos",
    bloques: [
      {
        tipo: "parrafo",
        texto:
          "El registro y uso de la plataforma Mileo, así como la solicitud de servicios a través de ella, estarán sujetos a estos Términos y Condiciones.",
      },
      {
        tipo: "parrafo",
        texto:
          "El cliente declara haber leído, comprendido y aceptado las disposiciones aquí establecidas antes de contratar los servicios.",
      },
    ],
  },
  {
    titulo: "12. Modificaciones a los términos y condiciones",
    bloques: [
      {
        tipo: "parrafo",
        texto:
          "RMS Zahnfacturing podrá actualizar estos Términos y Condiciones cuando existan cambios en sus servicios, procesos operativos o disposiciones legales aplicables.",
      },
      {
        tipo: "parrafo",
        texto:
          "Las modificaciones serán publicadas en la plataforma Mileo, indicando la fecha de su última actualización.",
      },
      {
        tipo: "parrafo",
        texto:
          "Para cualquier duda relacionada con estos términos, el cliente podrá comunicarse mediante rms.innovationindustries@gmail.com.",
      },
    ],
  },
];

export const POLITICAS_SERVICIO_MARKDOWN = [
  `# ${TERMINOS_ENCABEZADO.titulo}`,
  `**${TERMINOS_ENCABEZADO.subtitulo}**`,
  `Última actualización: ${TERMINOS_ENCABEZADO.ultimaActualizacion}`,
  "",
  TERMINOS_ENCABEZADO.introduccion,
  "",
  ...TERMINOS_SECCIONES.flatMap((seccion) => [
    `## ${seccion.titulo}`,
    ...seccion.bloques.flatMap((bloque) => {
      if (bloque.tipo === "parrafo") return [bloque.texto, ""];
      if (bloque.tipo === "lista") {
        return [...bloque.items.map((item) => `- ${item}`), ""];
      }
      return [
        `| ${bloque.encabezados[0]} | ${bloque.encabezados[1]} |`,
        "| --- | --- |",
        ...bloque.filas.map(([a, b]) => `| ${a} | ${b} |`),
        "",
      ];
    }),
  ]),
].join("\n");
