/**
 * Feast Cards — Serbian deck metadata (FR-21.2, FR-21.5).
 *
 * SCRIPT DECISION (localization-plan-v2 §2): Serbian ships in LATIN script
 * (sr-Latn) — widely read across the diaspora, reversible; Cyrillic is a
 * trivial content swap (same keys) if the owner prefers it.
 *
 * name / description / scoreNoun / howToPlay for all 20 decks. Score nouns
 * are the playful renderings per localization-plan-v2 §5 (anchors: Ljutina,
 * Toplina, Lukavost, Putovanje, Dubina). Register: warm, invitational,
 * polite "vi" forms. No scripture in deck metadata (§4 N/A). deckId keys
 * are locale-invariant; missing fields fall back to English (FR-21.2).
 */
import type { DeckTranslation } from '@/lib/types';

export const srDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: 'Krug dobrodošlice',
    description: 'Lagana pitanja za nove goste i stare prijatelje',
    scoreNoun: 'Dubina',
  },
  'what-would-you-do': {
    name: 'Šta biste vi uradili?',
    description: 'Hipotetičke dileme za živ razgovor',
    scoreNoun: 'Smelost',
  },
  'would-you-rather': {
    name: 'Šta biste radije?',
    description: 'Dve opcije, jedan izbor, beskrajna prijateljska rasprava',
    scoreNoun: 'Dilema',
  },
  'hot-seat': {
    name: 'Vruća stolica',
    description: 'Lična pitanja koja podižu temperaturu',
    scoreNoun: 'Ljutina',
  },
  'story-harvest': {
    name: 'Žetva priča',
    description: 'Podelite uspomene i priče iz svog života',
    scoreNoun: 'Otvorenost',
  },
  'gratitude-garden': {
    name: 'Vrt zahvalnosti',
    description: 'Podsticaji da primetimo i podelimo svakodnevne blagoslove',
    scoreNoun: 'Toplina',
  },
  'virtue-charades': {
    name: 'Pantomima vrlina',
    description: 'Glumite vrline dok prijatelji brzo pogađaju',
    scoreNoun: 'Izazov',
    howToPlay:
      'Okrenite kartu i 60 sekundi ćutke glumite vrlinu dok svi pogađaju.',
  },
  'draw-that': {
    name: 'Nacrtaj to!',
    description: 'Crtajte pojam dok vaš tim pogađa',
    scoreNoun: 'Tvrdoća',
    howToPlay: 'Nacrtajte pojam za 90 sekundi — bez slova, brojeva i pričanja.',
  },
  'two-truths-one-tale': {
    name: 'Dve istine, jedna priča',
    description: 'Otkrijte izmišljenu priču među istinitima',
    scoreNoun: 'Lukavost',
    howToPlay:
      'Ispričajte tri kratke priče na temu karte; grupa glasa koja je izmišljena.',
  },
  'sing-or-say': {
    name: 'Pevaj ili reci',
    description: 'Podelite pesme, molitve i omiljene nadahnjujuće stihove',
    scoreNoun: 'Hrabrost',
    howToPlay: 'Uradite šta karta traži — ili je dostojanstveno prosledite hrabrom prijatelju.',
  },
  'kids-corner': {
    name: 'Dečji kutak',
    description: 'Razigrana pitanja skrojena za male prijatelje',
    scoreNoun: 'Šašavost',
  },
  'quote-quest': {
    name: 'Potraga za citatima',
    description: 'Pogodite izvor čuvenih svetih reči',
    scoreNoun: 'Retkost',
  },
  'dawn-breakers': {
    name: 'Vesnici zore',
    description: 'Kviz iz herojske zore Vere',
    scoreNoun: 'Težina',
  },
  'exile-trails': {
    name: 'Staze izgnanstva',
    description: "Pratite putovanja Bahá'u'lláha kroz pitanja",
    scoreNoun: 'Težina',
  },
  'nineteen-days': {
    name: 'Devetnaest dana',
    description: 'Proverite svoje znanje o badi kalendaru',
    scoreNoun: 'Težina',
  },
  'around-the-world': {
    name: 'Oko sveta',
    description: 'Zajedno istražite svetsku bahai zajednicu',
    scoreNoun: 'Putovanje',
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: "Upoznajte Božje pravo kroz kviz pitanja",
    scoreNoun: 'Težina',
  },
  'memory-lane': {
    name: 'Staza uspomena',
    description: 'Oživite omiljene trenutke našeg zajedničkog života',
    scoreNoun: 'Nostalgija',
  },
  'consultation-corner': {
    name: 'Kutak za savetovanje',
    description: 'Velika pitanja za promišljen zajednički razgovor',
    scoreNoun: 'Dubina',
  },
  'service-sprints': {
    name: 'Sprintevi služenja',
    description: 'Mala dela služenja za ovaj mesec',
    scoreNoun: 'Trud',
    howToPlay: 'Izvucite jednu kartu i obavežite se na nju pre sledeće Gozbe.',
  },
  'future-visions': {
    name: 'Vizije budućnosti',
    description: 'Zamislite sutra i sanjajte naglas zajedno',
    scoreNoun: 'Mašta',
  },

  /* --- v3: 19 špilova Devetnaestodnevnih gozbi (FR-36.1) ---
     IMENA su svete transliteracije sa dijakriticima i NE prevode se
     (pravilo 9); prevode se značenje (opis) i smireni naziv poena
     („Dubina"). */
  'feast-baha': { name: 'Bahá', description: 'Sjaj — blistava zora godine', scoreNoun: 'Dubina' },
  'feast-jalal': { name: 'Jalál', description: 'Slava — svetlost koja stiže do punoće', scoreNoun: 'Dubina' },
  'feast-jamal': { name: 'Jamál', description: 'Lepota — milina koju vidimo jedni u drugima', scoreNoun: 'Dubina' },
  'feast-azamat': { name: "'Aẓamat", description: 'Veličanstvenost — prostranstvo koje nas drži', scoreNoun: 'Dubina' },
  'feast-nur': { name: 'Núr', description: 'Svetlost — ono što tiho obasjava put', scoreNoun: 'Dubina' },
  'feast-rahmat': { name: 'Raḥmat', description: 'Milost — blagost darovana bez uslova', scoreNoun: 'Dubina' },
  'feast-kalimat': { name: 'Kalimát', description: 'Reči — snaga onoga što izgovaramo', scoreNoun: 'Dubina' },
  'feast-kamal': { name: 'Kamál', description: 'Savršenstvo — celovitost ka kojoj rastemo', scoreNoun: 'Dubina' },
  'feast-asma': { name: "Asmá'", description: 'Imena — mnogi načini da upoznamo božansko', scoreNoun: 'Dubina' },
  'feast-izzat': { name: "'Izzat", description: 'Moć — snaga nošena sa poniznošću', scoreNoun: 'Dubina' },
  'feast-mashiyyat': { name: 'Mashíyyat', description: 'Volja — namera koja nas pokreće na delo', scoreNoun: 'Dubina' },
  'feast-ilm': { name: "'Ilm", description: 'Znanje — razumevanje deljeno u zajedništvu', scoreNoun: 'Dubina' },
  'feast-qudrat': { name: 'Qudrat', description: 'Snaga — sposobnost probuđena za dobro', scoreNoun: 'Dubina' },
  'feast-qawl': { name: 'Qawl', description: 'Govor — reči ponuđene s pažnjom', scoreNoun: 'Dubina' },
  'feast-masail': { name: "Masá'il", description: 'Pitanja — čuđenje zajedno, bez žurbe', scoreNoun: 'Dubina' },
  'feast-sharaf': { name: 'Sharaf', description: 'Čast — dostojanstvo koje pružamo svima', scoreNoun: 'Dubina' },
  'feast-sultan': { name: 'Sulṭán', description: 'Suverenost — veličina iznad ovozemaljskog', scoreNoun: 'Dubina' },
  'feast-mulk': { name: 'Mulk', description: 'Vladavina — zemaljski svet poveren nama', scoreNoun: 'Dubina' },
  'feast-ala': { name: "'Alá'", description: 'Uzvišenost — tihe visine Posta', scoreNoun: 'Dubina' },
};
