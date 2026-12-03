/* =============================================================
   DATOS DE LA BODA — edita solo este archivo
   Lo que dejes vacío ("" o []) no aparece en la invitación:
   nunca se muestran datos inventados.
   ============================================================= */
window.BODA = {
  novios: { el: "Marco", ella: "Fabiana", iniciales: ["M", "F"] },

  // Opcional: nombres de los padres. Vacío = no se muestra.
  padres: {
    el: [],   // ej: ["Nombre del papá", "Nombre de la mamá"]
    ella: []
  },

  // Día de la boda (hora de Lima = -05:00). Se usa para la cuenta regresiva y el calendario.
  fecha: "2030-12-07T00:00:00-05:00",
  fechaTexto: "Sábado 7 de diciembre de 2030",
  fechaCorta: "07 · 12 · 2030",

  // Hora de inicio y fin. Vacío = "Hora por definir" y el calendario guarda el día completo.
  // Cuando la tengas: hora: "2030-12-07T11:30:00-05:00", fin: "2030-12-07T20:00:00-05:00", horaTexto: "11:30 de la mañana"
  hora: "",
  fin: "",
  horaTexto: "",

  // Lo que se muestra en lugar de un dato que todavía no está definido
  porDefinir: "Por definir",

  // Franja de "vista previa". Déjalo en false: ya no hay datos de ejemplo.
  notaEjemplo: false,

  textos: {
    bienvenida: "¡Tienes una invitación!",
    pista: "Toca el sello para abrir",
    intro: "Con la alegría de nuestras familias",
    invitacion: "te invitamos a celebrar nuestro matrimonio",
    mensaje: [
      "Después de tanto caminar juntos, queremos dar el sí rodeados de las personas que más queremos.",
      "Imaginamos un día de campo, con sol, rosas y mesa larga, para celebrar el amor que nos trajo hasta aquí. No estaría completo sin ti."
    ],
    cierre: "Gracias por ser parte de nuestra historia"
  },

  // Opcional: momentos de su historia. Vacío = la sección no aparece.
  historia: [
    // { fecha: "Setiembre 2026", titulo: "La propuesta", texto: "Le preparé una página web con nuestras fotos..." },
  ],

  // Lugares. Lo que quede vacío sale como "Por definir"; los botones de mapa solo aparecen si hay link.
  ceremonia: {
    titulo: "Ceremonia",
    hora: "",
    lugar: "",
    direccion: "",
    mapa: "",   // ej: "https://maps.app.goo.gl/..."
    waze: ""    // ej: "https://waze.com/ul?q=..."
  },
  recepcion: {
    titulo: "Recepción",
    hora: "",
    lugar: "",
    direccion: "",
    mapa: "",
    waze: ""
  },

  // Itinerario. Vacío = "Pronto compartiremos el itinerario".
  // Íconos: sol, anillos, copas, cubiertos, musica, corazon, camara
  itinerario: [
    // { hora: "11:30", titulo: "Ceremonia", detalle: "Bajo el arco de flores", icono: "anillos" },
  ],

  // Código de vestimenta. Vacío = "Por definir".
  vestimenta: {
    titulo: "",
    detalle: "",
    tips: [
      // "Taco ancho o zapato cómodo: la ceremonia es sobre césped",
    ],
    paleta: [
      // { nombre: "Rosa", color: "#ffb3c7" },
    ]
  },

  regalos: {
    texto: "",   // vacío = "Pronto te contaremos los detalles."
    datos: [
      // { etiqueta: "Yape / Plin", valor: "999 999 999" },
    ]
  },

  rsvp: {
    fechaLimite: "",   // ej: "7 de noviembre de 2030". Vacío = "La fecha límite está por definir".
    maxPersonas: 4,                 // máximo cuando el link no trae ?pases=
    preguntarRestricciones: true,   // pregunta por alergias o comida especial
    // Guardar respuestas en una hoja de Google (ver docs/RSVP-GOOGLE-SHEETS.md).
    // Vacío = la confirmación se envía por WhatsApp.
    googleSheets: "",
    // Número que recibe las confirmaciones por WhatsApp, con código de país. Ej: "51987654321"
    whatsapp: ""
  },

  // Opcional: fotos en assets/fotos/
  fotos: [
    // { src: "assets/fotos/01.jpg", alt: "Marco y Fabiana" },
  ],

  // Opcional: música (suena al abrir el sobre). Usa un MP3 con permiso de uso. Ej: "assets/musica.mp3"
  musica: "",

  hashtag: "#MarcoYFabiana2030"
};
