/**
 * Feast Cards — Spanish deck metadata (FR-17.4, localization-plan.md §3.2/§5).
 *
 * name / description / scoreNoun / howToPlay for all 20 decks. Descriptions
 * stay one short line (5–10-word rule in spirit). Score nouns are the
 * PLAYFUL renderings from localization-plan §5 (they are brand, not chrome).
 * Register: warm, invitational, region-neutral (ustedes-friendly). No
 * scripture appears in deck metadata, so §4 does not apply here.
 * deckId keys are locale-invariant; any missing field falls back to English.
 */
import type { DeckTranslation } from '@/lib/types';

export const esDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: 'Círculo de Bienvenida',
    description: 'Preguntas fáciles para recién llegados y viejos amigos',
    scoreNoun: 'Profundidad',
  },
  'what-would-you-do': {
    name: '¿Qué Harías Tú?',
    description: 'Dilemas hipotéticos para animar la conversación',
    scoreNoun: 'Audacia',
  },
  'would-you-rather': {
    name: '¿Qué Prefieres?',
    description: 'Dos opciones, una elección, debate sin fin',
    scoreNoun: 'Dilema',
  },
  'hot-seat': {
    name: 'La Silla Caliente',
    description: 'Preguntas personales que suben la temperatura',
    scoreNoun: 'Picante',
  },
  'story-harvest': {
    name: 'Cosecha de Historias',
    description: 'Comparte recuerdos e historias de tu vida',
    scoreNoun: 'Franqueza',
  },
  'gratitude-garden': {
    name: 'Jardín de Gratitud',
    description: 'Ideas para notar y compartir bendiciones diarias',
    scoreNoun: 'Calidez',
  },
  'virtue-charades': {
    name: 'Mímica de Virtudes',
    description: 'Representa virtudes mientras los amigos adivinan rápido',
    scoreNoun: 'Desafío',
    howToPlay:
      'Saca una carta y representa la virtud en silencio durante 60 segundos mientras todos adivinan.',
  },
  'draw-that': {
    name: '¡Dibuja Eso!',
    description: 'Dibuja la pista mientras tu equipo adivina',
    scoreNoun: 'Dureza',
    howToPlay:
      'Dibuja la pista en 90 segundos — sin letras, números ni hablar.',
  },
  'two-truths-one-tale': {
    name: 'Dos Verdades, Un Cuento',
    description: 'Detecta la historia inventada entre las verdaderas',
    scoreNoun: 'Astucia',
    howToPlay:
      'Cuenta tres historias cortas sobre el tema de la carta; el grupo vota por la inventada.',
  },
  'sing-or-say': {
    name: 'Canta o Di',
    description: 'Comparte canciones, oraciones y versos que inspiran',
    scoreNoun: 'Valentía',
    howToPlay:
      'Haz lo que pide la carta — o pásala con gracia a un amigo valiente.',
  },
  'kids-corner': {
    name: 'Rincón de Niños',
    description: 'Preguntas divertidas hechas para los más pequeños',
    scoreNoun: 'Locura',
  },
  'quote-quest': {
    name: 'Búsqueda de Citas',
    description: 'Adivina el origen de palabras sagradas famosas',
    scoreNoun: 'Rareza',
  },
  'dawn-breakers': {
    name: 'Los Rompedores del Alba',
    description: 'Trivia del heroico amanecer de la Fe',
    scoreNoun: 'Dificultad',
  },
  'exile-trails': {
    name: 'Senderos del Exilio',
    description: 'Sigue los viajes de Bahá’u’lláh con preguntas',
    scoreNoun: 'Dificultad',
  },
  'nineteen-days': {
    name: 'Diecinueve Días',
    description: 'Pon a prueba tu saber del calendario Badí’',
    scoreNoun: 'Dificultad',
  },
  'around-the-world': {
    name: 'Alrededor del Mundo',
    description: 'Explora juntos la comunidad bahá’í mundial',
    scoreNoun: 'Aventura',
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: "Aprende sobre el Derecho de Dios con preguntas de trivia",
    scoreNoun: 'Dificultad',
  },
  'memory-lane': {
    name: 'Senda de Recuerdos',
    description: 'Revive momentos queridos de nuestra vida comunitaria',
    scoreNoun: 'Nostalgia',
  },
  'consultation-corner': {
    name: 'Rincón de Consulta',
    description: 'Grandes preguntas para una conversación reflexiva',
    scoreNoun: 'Profundidad',
  },
  'service-sprints': {
    name: 'Impulsos de Servicio',
    description: 'Pequeños actos de servicio para probar este mes',
    scoreNoun: 'Esfuerzo',
    howToPlay: 'Saca una carta y comprométete a ella antes de la próxima Fiesta.',
  },
  'future-visions': {
    name: 'Visiones del Futuro',
    description: 'Imagina el mañana y sueña en voz alta juntos',
    scoreNoun: 'Imaginación',
  },

  /* --- v3: los 19 mazos de las Fiestas de Diecinueve Días (FR-36.1) ---
     Los NOMBRES son las transliteraciones sagradas con diacríticos y NO se
     traducen (regla 9); solo se traducen el significado (descripción) y el
     sustantivo de puntuación reverente («Profundidad»). */
  'feast-baha': { name: 'Bahá', description: 'Esplendor — el alba radiante del año', scoreNoun: 'Profundidad' },
  'feast-jalal': { name: 'Jalál', description: 'Gloria — la luz que llega a su plenitud', scoreNoun: 'Profundidad' },
  'feast-jamal': { name: 'Jamál', description: 'Belleza — la gracia que vemos unos en otros', scoreNoun: 'Profundidad' },
  'feast-azamat': { name: "'Aẓamat", description: 'Grandeza — la inmensidad que nos sostiene', scoreNoun: 'Profundidad' },
  'feast-nur': { name: 'Núr', description: 'Luz — lo que ilumina el camino en silencio', scoreNoun: 'Profundidad' },
  'feast-rahmat': { name: 'Raḥmat', description: 'Misericordia — ternura dada libremente', scoreNoun: 'Profundidad' },
  'feast-kalimat': { name: 'Kalimát', description: 'Palabras — el poder de lo que decimos', scoreNoun: 'Profundidad' },
  'feast-kamal': { name: 'Kamál', description: 'Perfección — la plenitud hacia la que crecemos', scoreNoun: 'Profundidad' },
  'feast-asma': { name: "Asmá'", description: 'Nombres — las muchas maneras de conocer lo divino', scoreNoun: 'Profundidad' },
  'feast-izzat': { name: "'Izzat", description: 'Poderío — fuerza llevada con humildad', scoreNoun: 'Profundidad' },
  'feast-mashiyyat': { name: 'Mashíyyat', description: 'Voluntad — la intención que nos mueve a actuar', scoreNoun: 'Profundidad' },
  'feast-ilm': { name: "'Ilm", description: 'Conocimiento — comprensión compartida en comunidad', scoreNoun: 'Profundidad' },
  'feast-qudrat': { name: 'Qudrat', description: 'Poder — capacidad despertada para el bien', scoreNoun: 'Profundidad' },
  'feast-qawl': { name: 'Qawl', description: 'Habla — palabras ofrecidas con cuidado', scoreNoun: 'Profundidad' },
  'feast-masail': { name: "Masá'il", description: 'Preguntas — asombrarse juntos, sin prisa', scoreNoun: 'Profundidad' },
  'feast-sharaf': { name: 'Sharaf', description: 'Honor — la dignidad que extendemos a todos', scoreNoun: 'Profundidad' },
  'feast-sultan': { name: 'Sulṭán', description: 'Soberanía — una grandeza más allá de lo mundano', scoreNoun: 'Profundidad' },
  'feast-mulk': { name: 'Mulk', description: 'Dominio — el mundo terrenal confiado a nosotros', scoreNoun: 'Profundidad' },
  'feast-ala': { name: "'Alá'", description: 'Sublimidad — las alturas serenas del Ayuno', scoreNoun: 'Profundidad' },
};
