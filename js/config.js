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

  // Inicio y fin del evento (hora de Lima = -05:00): cuenta regresiva y calendario.
  fecha: "2030-12-07T11:30:00-05:00",
  fin:   "2030-12-07T20:00:00-05:00",
  fechaTexto: "Sábado 7 de diciembre de 2030",
  horaTexto: "11:30 de la mañana",
  fechaCorta: "07 · 12 · 2030",
  ciudad: "Lima, Perú",

  // Aviso pequeño de "vista previa". Ponlo en false cuando lugar y horas sean los reales.
  notaEjemplo: true,

  textos: {
    bienvenida: "Tienes una invitación",
    pista: "Toca el sello para abrir",
    intro: "Con la alegría de nuestras familias",
    invitacion: "te invitamos a celebrar nuestro matrimonio",
    mensaje: [
      "Después de tanto caminar juntos, queremos dar el sí rodeados de las personas que más queremos.",
      "Imaginamos un día de campo, con sol, flores y mesa larga. No estaría completo sin ti."
    ],
    cierre: "Gracias por ser parte de nuestra historia"
  },

  ceremonia: {
    titulo: "Ceremonia",
    hora: "11:30 a. m.",
    lugar: "Casa hacienda en Cieneguilla",
    direccion: "Cieneguilla, Lima",
    mapa: "https://www.google.com/maps/search/?api=1&query=Cieneguilla%2C%20Lima",
    waze: "https://waze.com/ul?q=Cieneguilla%2C%20Lima"
  },
  recepcion: {
    titulo: "Recepción",
    hora: "1:30 p. m.",
    lugar: "Almuerzo bajo el molle",
    direccion: "En el jardín de la misma casa hacienda",
    mapa: "",
    waze: ""
  },

  // Íconos: sol, anillos, copas, cubiertos, musica, corazon, camara
  itinerario: [
    { hora: "11:00", titulo: "Llegada",            detalle: "Limonada de bienvenida en el jardín", icono: "sol" },
    { hora: "11:30", titulo: "Ceremonia",          detalle: "Al aire libre, bajo el arco de flores", icono: "anillos" },
    { hora: "12:30", titulo: "Brindis y fotos",    detalle: "Abrazos, risas y muchas fotos",        icono: "copas" },
    { hora: "13:30", titulo: "Almuerzo campestre", detalle: "Mesa larga y sobremesa sin apuro",     icono: "cubiertos" },
    { hora: "15:30", titulo: "Fiesta",             detalle: "A bailar hasta que caiga el sol",      icono: "musica" },
    { hora: "20:00", titulo: "Despedida",          detalle: "Gracias por quedarte hasta el final",  icono: "corazon" }
  ],

  vestimenta: {
    titulo: "Campestre elegante",
    detalle: "Es de día y al aire libre: telas ligeras y colores claros.",
    tips: [
      "Taco ancho o zapato cómodo: la ceremonia es sobre césped",
      "Lentes de sol y bloqueador, que el sol de diciembre pega",
      "El blanco se lo dejamos a la novia"
    ],
    paleta: [
      { nombre: "Crema",     color: "#f2e4c9" },
      { nombre: "Salvia",    color: "#c9d9b6" },
      { nombre: "Rosa palo", color: "#f0cbc5" },
      { nombre: "Celeste",   color: "#cfe1ec" },
      { nombre: "Lavanda",   color: "#ddd2ec" }
    ]
  },

  regalos: {
    texto: "Tu compañía es nuestro mejor regalo. Si deseas tener un detalle con nosotros, el día de la boda habrá una cajita para sobres.",
    datos: [
      // { etiqueta: "Yape / Plin", valor: "999 999 999" },
    ]
  },

  rsvp: {
    fechaLimite: "7 de noviembre de 2030",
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
