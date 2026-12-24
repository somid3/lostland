/**
 * Feast Cards — Italian deck metadata: name, description, scoreNoun and
 * howToPlay for the 21 game decks and the 19 Feast decks.
 * Feast names stay transliterated; only their meanings are translated.
 */
import type { DeckTranslation } from '@/lib/types';

export const itDecks: Record<string, DeckTranslation> = {
  'welcome-circle': { name: 'Cerchio di Benvenuto', description: 'Domande leggere per nuovi arrivati e vecchi amici', scoreNoun: 'Profondità' },
  'what-would-you-do': { name: 'Voi che fareste?', description: 'Dilemmi immaginari per una discussione vivace', scoreNoun: 'Audacia' },
  'would-you-rather': { name: 'Cosa preferite?', description: 'Due opzioni, una scelta, discussioni senza fine', scoreNoun: 'Difficoltà' },
  'hot-seat': { name: 'La sedia che scotta', description: 'Domande personali che fanno salire la temperatura', scoreNoun: 'Piccantezza' },
  'story-harvest': { name: 'Raccolto di Storie', description: 'Condividete ricordi e storie della vostra vita', scoreNoun: 'Apertura' },
  'gratitude-garden': { name: 'Giardino della Gratitudine', description: 'Spunti per notare e condividere le benedizioni quotidiane', scoreNoun: 'Calore' },
  'virtue-charades': {
    name: 'Mimo delle Virtù',
    description: 'Mimate le virtù mentre gli amici indovinano in fretta',
    scoreNoun: 'Sfida',
    howToPlay: 'Girate una carta e mimate la virtù in silenzio per 60 secondi mentre tutti indovinano.',
  },
  'draw-that': {
    name: 'Disegnalo!',
    description: 'Disegna l’indizio mentre la tua squadra indovina',
    scoreNoun: 'Difficoltà',
    howToPlay: 'Disegna l’indizio in 90 secondi: niente lettere, numeri o parole.',
  },
  'two-truths-one-tale': {
    name: 'Due verità, una storia',
    description: 'Scoprite la storia inventata tra quelle vere',
    scoreNoun: 'Astuzia',
    howToPlay: 'Racconta tre brevi storie sul tema della carta; il gruppo vota quella inventata.',
  },
  'sing-or-say': {
    name: 'Canta o Racconta',
    description: 'Condividete canzoni, preghiere e versetti che sollevano lo spirito',
    scoreNoun: 'Coraggio',
    howToPlay: 'Fai ciò che chiede la carta, oppure passala con grazia a un amico coraggioso.',
  },
  'kids-corner': { name: 'L’Angolo dei Bambini', description: 'Domande giocose pensate apposta per i più piccoli', scoreNoun: 'Allegria' },
  'quote-quest': { name: 'Caccia alle Citazioni', description: 'Indovinate la fonte di celebri parole sacre', scoreNoun: 'Rarità' },
  'dawn-breakers': { name: 'Gli Araldi dell’Aurora', description: 'Quiz sull’eroica alba della Fede', scoreNoun: 'Difficoltà' },
  'exile-trails': { name: 'Le Vie dell’Esilio', description: 'Seguite i viaggi di Bahá’u’lláh con un quiz', scoreNoun: 'Difficoltà' },
  'nineteen-days': { name: 'Diciannove Giorni', description: 'Mettete alla prova ciò che sapete del calendario Badí‘', scoreNoun: 'Difficoltà' },
  'around-the-world': { name: 'Intorno al Mondo', description: 'Esplorate insieme la comunità bahá’í mondiale', scoreNoun: 'Voglia di viaggiare' },
  'huququllah': { name: "Huqúqu'lláh", description: 'Scoprite il Diritto di Dio con un quiz', scoreNoun: 'Difficoltà' },
  'memory-lane': { name: 'Il Viale dei Ricordi', description: 'Rivivete i momenti più belli della vita comunitaria', scoreNoun: 'Nostalgia' },
  'consultation-corner': { name: 'L’Angolo della Consultazione', description: 'Grandi domande per una conversazione riflessiva', scoreNoun: 'Profondità' },
  'service-sprints': {
    name: 'Scatti di Servizio',
    description: 'Piccoli atti di servizio da provare questo mese',
    scoreNoun: 'Impegno',
    howToPlay: 'Pescate una carta e impegnatevi a realizzarla prima della prossima Festa.',
  },
  'future-visions': { name: 'Visioni del Futuro', description: 'Immaginate il domani e sognate insieme ad alta voce', scoreNoun: 'Immaginazione' },

  /* --- the 19 Nineteen Day Feast decks --- */
  'feast-baha': { name: 'Bahá', description: 'Splendore — l’alba radiosa dell’anno', scoreNoun: 'Profondità' },
  'feast-jalal': { name: 'Jalál', description: 'Gloria — la luce che giunge alla pienezza', scoreNoun: 'Profondità' },
  'feast-jamal': { name: 'Jamál', description: 'Bellezza — la grazia che vediamo gli uni negli altri', scoreNoun: 'Profondità' },
  'feast-azamat': { name: "'Aẓamat", description: 'Grandezza — l’immensità che ci sostiene', scoreNoun: 'Profondità' },
  'feast-nur': { name: 'Núr', description: 'Luce — ciò che illumina in silenzio il cammino', scoreNoun: 'Profondità' },
  'feast-rahmat': { name: 'Raḥmat', description: 'Misericordia — dolcezza donata liberamente', scoreNoun: 'Profondità' },
  'feast-kalimat': { name: 'Kalimát', description: 'Parole — il potere di ciò che diciamo', scoreNoun: 'Profondità' },
  'feast-kamal': { name: 'Kamál', description: 'Perfezione — la pienezza verso cui cresciamo', scoreNoun: 'Profondità' },
  'feast-asma': { name: "Asmá'", description: 'Nomi — i molti modi di conoscere il divino', scoreNoun: 'Profondità' },
  'feast-izzat': { name: "'Izzat", description: 'Potenza — forza custodita con umiltà', scoreNoun: 'Profondità' },
  'feast-mashiyyat': { name: 'Mashíyyat', description: 'Volontà — l’intenzione che ci spinge ad agire', scoreNoun: 'Profondità' },
  'feast-ilm': { name: "'Ilm", description: 'Conoscenza — comprensione condivisa in fratellanza', scoreNoun: 'Profondità' },
  'feast-qudrat': { name: 'Qudrat', description: 'Potere — capacità risvegliate per il bene', scoreNoun: 'Profondità' },
  'feast-qawl': { name: 'Qawl', description: 'Discorso — parole offerte con cura', scoreNoun: 'Profondità' },
  'feast-masail': { name: "Masá'il", description: 'Domande — interrogarsi insieme, senza fretta', scoreNoun: 'Profondità' },
  'feast-sharaf': { name: 'Sharaf', description: 'Onore — la dignità che riconosciamo a tutti', scoreNoun: 'Profondità' },
  'feast-sultan': { name: 'Sulṭán', description: 'Sovranità — una grandezza oltre le cose del mondo', scoreNoun: 'Profondità' },
  'feast-mulk': { name: 'Mulk', description: 'Dominio — il mondo terreno a noi affidato', scoreNoun: 'Profondità' },
  'feast-ala': { name: "'Alá'", description: 'Elevatezza — le quiete altezze del Digiuno', scoreNoun: 'Profondità' },
};
