/**
 * Feast Cards — German deck metadata (name, description, scoreNoun, howToPlay).
 * Polite "Sie". "Nabíls Bericht" is the German title of The Dawn-Breakers.
 * Feast names stay in their transliteration; only the meaning is translated.
 */
import type { DeckTranslation } from '@/lib/types';

export const deDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: 'Willkommensrunde',
    description: 'Leichte Einstiegsfragen für neue Gäste und alte Freunde',
    scoreNoun: 'Tiefe',
  },
  'what-would-you-do': {
    name: 'Was würden Sie tun?',
    description: 'Gedachte Zwickmühlen für lebhafte Gespräche',
    scoreNoun: 'Kühnheit',
  },
  'would-you-rather': {
    name: 'Was wäre Ihnen lieber?',
    description: 'Zwei Möglichkeiten, eine Wahl, endlose freundliche Debatte',
    scoreNoun: 'Kniffligkeit',
  },
  'hot-seat': {
    name: 'Heißer Stuhl',
    description: 'Persönliche Fragen, bei denen einem warm wird',
    scoreNoun: 'Schärfe',
  },
  'story-harvest': {
    name: 'Geschichtenernte',
    description: 'Erinnerungen und Geschichten aus dem eigenen Leben teilen',
    scoreNoun: 'Offenheit',
  },
  'gratitude-garden': {
    name: 'Garten der Dankbarkeit',
    description: 'Impulse, den Segen des Alltags zu bemerken und zu teilen',
    scoreNoun: 'Wärme',
  },
  'virtue-charades': {
    name: 'Tugend-Scharade',
    description: 'Tugenden vorspielen, während die anderen raten',
    scoreNoun: 'Herausforderung',
    howToPlay:
      'Karte ziehen, dann die Tugend 60 Sekunden lang stumm darstellen, während alle raten.',
  },
  'draw-that': {
    name: 'Zeichne das!',
    description: 'Den Begriff skizzieren, während das Team rät',
    scoreNoun: 'Schwierigkeit',
    howToPlay:
      'Den Begriff in 90 Sekunden zeichnen — ohne Buchstaben, Zahlen oder Worte.',
  },
  'two-truths-one-tale': {
    name: 'Zwei Wahrheiten, ein Märchen',
    description: 'Die erfundene Geschichte unter den wahren entdecken',
    scoreNoun: 'Raffinesse',
    howToPlay:
      'Erzählen Sie drei kurze Geschichten zum Thema der Karte; die Runde stimmt ab, welche erfunden ist.',
  },
  'sing-or-say': {
    name: 'Singen oder Sagen',
    description: 'Lieder, Gebete und erbauliche Lieblingsverse teilen',
    scoreNoun: 'Mut',
    howToPlay:
      'Tun Sie, was die Karte sagt — oder geben Sie sie freundlich an jemand Mutigen weiter.',
  },
  'kids-corner': {
    name: 'Kinderecke',
    description: 'Verspielte Fragen extra für die Kleinen',
    scoreNoun: 'Quatschfaktor',
  },
  'quote-quest': {
    name: 'Zitaterätsel',
    description: 'Die Quelle berühmter heiliger Worte erraten',
    scoreNoun: 'Seltenheit',
  },
  'dawn-breakers': {
    name: 'Nabíls Bericht',
    description: 'Quizfragen aus der heldenhaften Frühzeit des Glaubens',
    scoreNoun: 'Schwierigkeit',
  },
  'exile-trails': {
    name: 'Wege der Verbannung',
    description: 'Den Reisen Bahá’u’lláhs mit Quizfragen folgen',
    scoreNoun: 'Schwierigkeit',
  },
  'nineteen-days': {
    name: 'Neunzehn Tage',
    description: 'Testen Sie Ihr Wissen über den Badí’-Kalender',
    scoreNoun: 'Schwierigkeit',
  },
  'around-the-world': {
    name: 'Rund um die Welt',
    description: 'Gemeinsam die weltweite Bahá’í-Gemeinde erkunden',
    scoreNoun: 'Fernweh',
  },
  'huququllah': {
    name: 'Huqúqu’lláh',
    description: 'Mit Quizfragen das Recht Gottes kennenlernen',
    scoreNoun: 'Schwierigkeit',
  },
  'memory-lane': {
    name: 'Weg der Erinnerungen',
    description: 'Lieblingsmomente aus unserem Gemeindeleben neu erleben',
    scoreNoun: 'Nostalgie',
  },
  'consultation-corner': {
    name: 'Beratungsecke',
    description: 'Große Fragen für ein besonnenes Gespräch',
    scoreNoun: 'Tiefe',
  },
  'service-sprints': {
    name: 'Dienst-Sprints',
    description: 'Kleine Taten des Dienens für diesen Monat',
    scoreNoun: 'Einsatz',
    howToPlay:
      'Ziehen Sie eine Karte und setzen Sie sie vor dem nächsten Fest um.',
  },
  'future-visions': {
    name: 'Zukunftsvisionen',
    description: 'Sich das Morgen ausmalen und gemeinsam laut träumen',
    scoreNoun: 'Fantasie',
  },
  'feast-baha': { name: 'Bahá', description: 'Herrlichkeit — der strahlende Anbruch des Jahres', scoreNoun: 'Tiefe' },
  'feast-jalal': { name: 'Jalál', description: 'Ruhm — Licht, das zur Fülle reift', scoreNoun: 'Tiefe' },
  'feast-jamal': { name: 'Jamál', description: 'Schönheit — Anmut, die wir ineinander sehen', scoreNoun: 'Tiefe' },
  'feast-azamat': { name: "'Aẓamat", description: 'Größe — die Weite, die uns trägt', scoreNoun: 'Tiefe' },
  'feast-nur': { name: 'Núr', description: 'Licht — was leise den Weg erhellt', scoreNoun: 'Tiefe' },
  'feast-rahmat': { name: 'Raḥmat', description: 'Barmherzigkeit — frei geschenkte Sanftmut', scoreNoun: 'Tiefe' },
  'feast-kalimat': { name: 'Kalimát', description: 'Worte — die Kraft dessen, was wir sagen', scoreNoun: 'Tiefe' },
  'feast-kamal': { name: 'Kamál', description: 'Vollkommenheit — die Ganzheit, auf die wir zuwachsen', scoreNoun: 'Tiefe' },
  'feast-asma': { name: "Asmá'", description: 'Namen — die vielen Weisen, das Göttliche zu erkennen', scoreNoun: 'Tiefe' },
  'feast-izzat': { name: "'Izzat", description: 'Macht — Stärke, getragen von Demut', scoreNoun: 'Tiefe' },
  'feast-mashiyyat': { name: 'Mashíyyat', description: 'Wille — die Absicht, die uns zum Handeln bewegt', scoreNoun: 'Tiefe' },
  'feast-ilm': { name: "'Ilm", description: 'Wissen — Verstehen, in Gemeinschaft geteilt', scoreNoun: 'Tiefe' },
  'feast-qudrat': { name: 'Qudrat', description: 'Kraft — zum Guten erweckte Fähigkeit', scoreNoun: 'Tiefe' },
  'feast-qawl': { name: 'Qawl', description: 'Rede — mit Bedacht gewählte Worte', scoreNoun: 'Tiefe' },
  'feast-masail': { name: "Masá'il", description: 'Fragen — gemeinsam staunen, ohne Eile', scoreNoun: 'Tiefe' },
  'feast-sharaf': { name: 'Sharaf', description: 'Ehre — die Würde, die wir allen zuerkennen', scoreNoun: 'Tiefe' },
  'feast-sultan': { name: 'Sulṭán', description: 'Souveränität — eine Größe jenseits des Weltlichen', scoreNoun: 'Tiefe' },
  'feast-mulk': { name: 'Mulk', description: 'Herrschaft — die irdische Welt, uns anvertraut', scoreNoun: 'Tiefe' },
  'feast-ala': { name: "'Alá'", description: 'Erhabenheit — die stillen Höhen des Fastens', scoreNoun: 'Tiefe' },
};
