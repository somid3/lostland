/**
 * Feast Cards — Spanish UI dictionary (FR-17.1/17.4).
 * Register: warm, invitational, region-neutral (ustedes-friendly "tú" for
 * the intimate card voice, per localization-plan.md §4.5). No scripture is
 * quoted in chrome, so the sacred-content policy does not apply here.
 */
import type { Dictionary } from '@/i18n/types';

export const es: Dictionary = {
  meta: {
    title: 'Lostland',
    description:
      'Saca una carta. Enciende la conversación. Mazos de cartas que hacen más divertida la Fiesta de Diecinueve Días.',
    deckTitle: '{deck} — Feast Cards',
    notFoundTitle: 'Mazo no encontrado — Feast Cards',
    transcendentalTitle: 'Meditation — Lostland',
    dailyTitle: 'Daily — Lostland',
    savedTitle: "Guardados — Lostland",
  },

  /* v4 FR-41.1 — el hub de secciones (nombres de sección invariantes). */
  hub: {
    welcome: "Tres salas, un hogar tranquilo. Elige por dónde empezar.",
    ffTitle: 'Feast Cards',
    ffDesc: 'Barajas para animar la conversación en la Fiesta.',
    ffEnter: 'Abrir las barajas',
    trKicker: 'Una ayuda devocional',
    trTitle: 'Meditation',
    trDesc: 'Cuenta los noventa y cinco diarios, sin prisa.',
    trEnter: 'Abrir el contador',
    dyTitle: 'Daily',
    dyDesc: "Una cita y una oración para cada día del año bahá’í.",
    dyEnter: "Abrir la página de hoy",
  },

  /* Daily — today's quote and prayer. */
  daily: {
    quoteLabel: "Cita",
    prayerLabel: "Oración",
    loading: "Buscando la fecha de hoy…",
    unavailable: "No se pudieron cargar los textos de hoy.",
    excerpt: "extracto",
    sourceLabel: "Fuente",
    lengthLabel: "Extensión de la oración",
    lengths: { short: "Corta", medium: "Media", long: "Larga" },
    sourceNote: "Textos de la Biblioteca de Referencia Bahá’í:",
    englishNote: "Los textos se muestran en inglés.",
    prevDay: "Día anterior",
    nextDay: "Día siguiente",
    today: "Hoy",
    bookmark: "Guardar",
    removeBookmark: "Quitar de guardados",
    share: "Compartir",
    listen: "Escuchar",
    stopListening: "Detener",
    smallerText: "Texto más pequeño",
    largerText: "Texto más grande",
    saved: "Guardados",
    savedEmpty: "Aún no has guardado nada. Selecciona unas palabras de una cita u oración, o toca el marcador de una tarjeta.",
    remove: "Quitar",
    shareTitle: "Compartir este pasaje",
    shareImage: "Compartir imagen",
    shareVideo: "Compartir video",
    preparing: "Preparando…",
    close: "Cerrar",
    tips: "Consejos",
    tipsTitle: "Cómo usar Daily",
    tipSelect: "Selecciona cualquier palabra de la cita o la oración para guardar o compartir solo esa parte.",
    tipShare: "Toca Compartir para enviar un pasaje como imagen o vídeo corto.",
    tipSave: "Toca el marcador para conservar un pasaje. Lo encontrarás en Guardados.",
    tipListen: "Toca Escuchar para oír un pasaje en voz alta.",
    tipBrowse: "Usa las flechas junto a la fecha para leer otros días, y A A para cambiar el tamaño del texto.",
    tipSong: "Toca la nota musical, cuando aparezca, para escuchar el pasaje cantado.",
    playerLabel: "Abrir canciones en",
    songYoutube: "Ver en YouTube",
    songSuggest: "Sugerir una canción",
    songSuggestSoon: "Pronto habrá un formulario para sugerir canciones.",
    songSuggestBack: "Volver a Daily",
  },

  /* Daily's next-Feast card: countdown, notepad, email drafts. */
  feastPrep: {
    label: "Próxima Fiesta",
    feastOf: "Fiesta de {name}",
    eveNote: "El día bahá’í comienza con la puesta del sol, así que la Fiesta puede celebrarse desde la tarde anterior.",
    openCards: "Abrir sus Feast Cards",
    notesLabel: "Ideas para consultar en la próxima Fiesta",
    notesPlaceholder: "Ideas para la comunidad, temas de consulta, cosas que podríamos mejorar…",
    assemblyLabel: "Correo de tu institución local",
    emailIdeas: "Enviar a la institución local",
    requestHost: "Ofrecerme como anfitrión de la Fiesta",
    privateNote: "Tus notas se quedan en este dispositivo. Los botones abren un borrador en tu propia aplicación de correo; nada se envía hasta que tú lo envíes.",
    ideasSubject: "Ideas para la Fiesta de {name}",
    ideasIntro: "Queridos amigos:\n\nAquí tienen algunas ideas y temas de consulta para la Fiesta de {name} ({date}):",
    hostSubject: "Ofrecimiento para ser anfitrión de la Fiesta de {name}",
    hostBody: "Queridos amigos:\n\nMe encantaría ser anfitrión de la Fiesta de {name} ({date}). Por favor, díganme si sería de ayuda.\n\nCon cariñosos saludos,",
  },

  /* v4 FR-41.2/41.4 — navegación entre secciones. */
  nav: {
    home: 'Inicio',
    homeAria: 'Inicio — Lostland',
    sectionsAria: 'Secciones',
    themeToggle: 'Cambiar entre modo claro y oscuro',
  },

  /* v4 FR-42..46 — el contador Transcendental (reverente). */
  counter: {
    frame: 'Un contador para el Más Grande Nombre diario.',
    targetLabel: 'Repeticiones',
    quickAria: 'Ajuste rápido',
    dwellLabel: 'Tiempo de espera',
    dwellValue: '{s} s',
    dwellTap: 'Toca',
    finishSoundLabel: 'Sonido al terminar',
    eachSoundBefore: 'Sonido cada',
    eachSoundAfter: 'repeticiones',
    eachSoundAfterOne: 'repetición',
    zLess: 'Menos',
    zMore: 'Más',
    hapticLabel: 'Vibración',
    hapticSub: 'Donde el dispositivo lo permita',
    trackLabel: 'Banda sonora',
    trackSub: 'Un bucle sereno mientras practicas',
    trackOff: 'Apagada',
    trackVolLabel: 'Volumen de la música',
    micStart: 'Contar con el micrófono',
    micStop: 'Detener el micrófono',
    micErr: 'Micrófono no disponible',
    micInfo:
      'El audio nunca sale del dispositivo. Todo el análisis se hace en el teléfono y se descarta al terminar la meditación.',
    secCounting: 'Conteo',
    secSound: 'Sonido',
    micSensLabel: 'Sensibilidad del micrófono',
    micSensQuiet: 'Susurro',
    micSensLoud: 'En voz alta',
    journalTitle: 'Notas de la sesión',
    journalPlaceholder: '¿Qué surgió en esta sesión?',
    journalRecord: 'Grabar una nota',
    journalStop: 'Detener la grabación',
    journalDelete: 'Eliminar la grabación',
    reset: 'Reiniciar',
    more: 'Más opciones',
    instr: 'Mantén pulsado y suelta para contar uno.',
    holdToCount: 'Mantén para contar',
    holding: 'Mantén…',
    armed: 'Suelta para contar',
    doneTitle: 'Completo',
    doneSaid: '{t} recitadas',
    glossLabel: 'significado',
    gloss: 'Dios es el Más Glorioso',
    srCount: 'Quedan {n}',
    srMile: '{k} recitadas',
    srDone: 'Completo — {t} recitadas',
  },

  gallery: {
    tagline: 'Saca una carta. Enciende la conversación.',
    footer: 'HECHO PARA LA FIESTA DE DIECINUEVE DÍAS · ELIGE UN MAZO Y A JUGAR',
    gridAria: 'Todos los mazos',
    langLabel: 'Idioma',
    chipsAria: 'Filtrar mazos por categoría',
  },

  /* FR-23 — etiquetas de categoría: una sola fuente para fichas y chips. */
  categories: {
    all: 'Todos',
    Icebreakers: 'Rompehielos',
    Discussion: 'Conversación',
    'Party Games': 'Juegos',
    Knowledge: 'Conocimiento',
    Reflection: 'Reflexión',
  },

  /* v3 FR-32/35/36.1 — chrome de la colección de Fiestas (reverente). */
  feast: {
    collectionGame: 'Mazos de juego',
    collectionFeasts: 'Fiestas de Diecinueve Días',
    chooseAria: 'Elige una colección',
    word: 'Fiesta',
    byDate: 'Según la fecha de hoy',
    thisFeast: 'Esta Fiesta',
    nextFeast: 'Próxima Fiesta',
  },

  play: {
    backToDecks: '← Todos los mazos',
    cardCountOne: '1 carta',
    cardCountOther: '{n} cartas',
    rankedByLabel: 'ordenadas por',
    howToPlayLabel: 'Cómo se juega',
    modeGroupAria: 'Modo de juego',
    modeRandom: 'Al azar',
    modeSorted: 'Por {noun}',
    drawCard: 'Sacar carta',
    drawNext: 'Sacar otra carta',
    drawFinish: 'Era la última carta — terminar',
    remainingLine: 'Quedan {remaining} de {total} cartas',
    pileAria: 'Mazo de cartas de {deck}, quedan {remaining}. Saca una carta.',
    chipLeft: 'Quedan {remaining} de {total}',
    drawToBegin: 'Saca una carta para empezar',
    deckEmpty: 'mazo vacío',
    hintReveal: 'Toca la carta para revelarla',
    hintBack: 'Toca la carta para voltearla',
    hintTeach: 'Toca ⤢ para verla en grande',
    nudge: '¡No olvides revelar esta última!',
    cardAriaFaceDown: 'Carta de {deck}, boca abajo. Pulsa Enter para revelarla.',
    cardAriaFaceUp: 'Carta de {deck}, boca arriba. Pulsa Enter para voltearla.',
    previous: '‹ Anterior',
    next: 'Siguiente ›',
    finish: 'Terminar ›',
    prevCardAria: 'Carta anterior',
    nextCardAria: 'Carta siguiente',
    cardOf: 'Carta {k} de {n}',
    restoreNote: 'Retomamos donde lo dejaste.',
  },

  slider: {
    ariaLabel: 'Salta a una carta por {noun}',
    valueText: 'Carta {k} de {n} — {noun} {s}',
  },

  card: {
    scoreCorner: '{noun}: {n}',
    showAnswer: 'Ver respuesta',
    answerEyebrow: 'Respuesta',
    enlargeAria: 'Leer esta carta en grande',
    enlargeLabel: 'Verla en grande',
    coverAlt: 'Portada del mazo {deck}',
  },

  reading: {
    dialogAria: 'Carta en tamaño de lectura',
    closeAria: 'Cerrar la vista de lectura',
  },

  end: {
    title: '¡Esa fue la última carta!',
    copy: 'Las {n} cartas pasaron por la mesa — que la conversación siga.',
    recapTitle: 'Las cartas de esta noche',
    shuffle: 'Barajar y empezar de nuevo',
  },

  notFound: {
    eyebrow: '404 · mazo no encontrado',
    title: 'No hay tal mazo en esta mesa.',
    copy:
      'La dirección apunta a un mazo que no está en la pila de esta noche. Quizá se escribió mal — o se extravió entre Fiestas.',
    cardPrompt: 'Esta página parece haberse alejado de la mesa.',
    lostNoun: 'Extravío',
    /* v4: el botón principal ahora lleva al hub (inicio de la app). */
    backHome: '← Volver al inicio',
  },
};
