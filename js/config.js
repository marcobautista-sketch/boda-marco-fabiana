/* =============================================================
   DATOS DE LA BODA — edita solo este archivo
   Todo lo que pongas aquí aparece en la invitación.
   Si dejas una lista vacía [], esa parte no se muestra.
   ============================================================= */
window.BODA = {
  novios: { el: "Marco", ella: "Fabiana" },

  // Inicio y fin del evento (hora de Lima = -05:00).
  // Se usan para la cuenta regresiva y el botón de agregar al calendario.
  fecha: "2030-12-07T11:30:00-05:00",
  fin:   "2030-12-07T20:00:00-05:00",
  fechaTexto: "Sábado 7 de diciembre de 2030",
  fechaCorta: "07 · 12 · 2030",
  ciudad: "Lima, Perú",

  // Franja arriba que avisa que lugar y horas son de ejemplo.
  // Ponlo en false cuando ya tengas los datos reales.
  notaEjemplo: true,

  // Sobre con sello que se abre al entrar. false = entra directo a la invitación.
  sobre: true,

  mensaje: "Después de tanto caminar juntos, queremos dar el sí rodeados de las personas que más queremos. Nos encantaría que nos acompañes a pasar un día de campo, sol y mucho amor.",

  // Opcional: padres, padrinos, etc.
  familia: [
    // { titulo: "Padres del novio",  nombres: ["Nombre Apellido", "Nombre Apellido"] },
    // { titulo: "Padres de la novia", nombres: ["Nombre Apellido", "Nombre Apellido"] },
  ],

  ceremonia: {
    titulo: "Ceremonia",
    hora: "11:30 a. m.",
    lugar: "Casa hacienda en Cieneguilla",
    direccion: "Cieneguilla, Lima",
    mapa: "https://www.google.com/maps/search/?api=1&query=Cieneguilla%2C%20Lima"
  },
  recepcion: {
    titulo: "Recepción",
    hora: "1:30 p. m.",
    lugar: "En el jardín de la misma casa",
    direccion: "Cieneguilla, Lima",
    mapa: "https://www.google.com/maps/search/?api=1&query=Cieneguilla%2C%20Lima"
  },

  // Íconos disponibles: sol, anillos, copas, cubiertos, musica, corazon
  itinerario: [
    { hora: "11:00 a. m.", titulo: "Llegada",            detalle: "Limonada de bienvenida y música suave en el jardín", icono: "sol" },
    { hora: "11:30 a. m.", titulo: "Ceremonia",          detalle: "Al aire libre, bajo el arco de flores",              icono: "anillos" },
    { hora: "12:30 p. m.", titulo: "Brindis y fotos",    detalle: "Un rato para abrazarnos y celebrar",                 icono: "copas" },
    { hora: "1:30 p. m.",  titulo: "Almuerzo campestre", detalle: "Mesa larga, comida rica y sobremesa",                icono: "cubiertos" },
    { hora: "3:30 p. m.",  titulo: "Fiesta",             detalle: "A bailar hasta que se ponga el sol",                 icono: "musica" },
    { hora: "8:00 p. m.",  titulo: "Despedida",          detalle: "Gracias por ser parte de este día",                  icono: "corazon" }
  ],

  vestimenta: {
    titulo: "Campestre elegante",
    detalle: "Es de día y al aire libre: piensa en telas ligeras y colores claros.",
    tips: [
      "Taco ancho o zapato cómodo: la ceremonia es sobre césped",
      "Lentes de sol y bloqueador, que el sol de diciembre pega",
      "El blanco se lo dejamos a la novia"
    ],
    paleta: [
      { nombre: "Crema",     color: "#f4e7cd" },
      { nombre: "Salvia",    color: "#cfdcbf" },
      { nombre: "Rosa palo", color: "#f2d1cc" },
      { nombre: "Celeste",   color: "#d6e6ef" },
      { nombre: "Arena",     color: "#e8d6b5" }
    ]
  },

  regalos: {
    texto: "Tu compañía es nuestro mejor regalo. Si quieres tener un detalle con nosotros, el día de la boda habrá una cajita para sobres.",
    // Opcional: datos para transferencias. Salen con un botón de copiar.
    datos: [
      // { etiqueta: "Yape / Plin", valor: "999 999 999" },
    ]
  },

  rsvp: {
    // Número que recibe las confirmaciones, con código de país y sin espacios. Ej: "51987654321".
    // Si lo dejas vacío, WhatsApp le pide al invitado elegir a quién mandarlo.
    whatsapp: "",
    fechaLimite: "7 de noviembre de 2030",
    maxPersonas: 4 // máximo cuando el link no trae ?pases=
  },

  // Opcional: fotos en assets/fotos/
  fotos: [
    // { src: "assets/fotos/01.jpg", alt: "Marco y Fabiana" },
  ],

  // Opcional: música de fondo, suena al abrir el sobre. Ej: "assets/musica.mp3"
  musica: "",

  hashtag: "#MarcoYFabiana2030"
};
