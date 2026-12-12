/**
 * Feast Cards — Serbian UI dictionary (FR-21.2, FR-21.5).
 * SCRIPT: Latin (sr-Latn) per localization-plan-v2 §2 — a documented,
 * reversible decision (Cyrillic is a trivial content swap, same keys).
 * Register: polite "vi", warm, never slangy. Digits are NOT typed here —
 * templates receive numerals from Intl.NumberFormat('sr') at fill time
 * (Western digits). No scripture is quoted in chrome (§4 N/A).
 */
import type { Dictionary } from '@/i18n/types';

export const sr: Dictionary = {
  meta: {
    title: 'Lostland',
    description:
      'Izvucite kartu. Pokrenite razgovor. Špilovi kartica koji Gozbu devetnaestog dana čine zabavnijom.',
    deckTitle: '{deck} — Feast Cards',
    notFoundTitle: 'Špil nije pronađen — Feast Cards',
    transcendentalTitle: 'Meditation — Lostland',
    dailyTitle: 'Daily — Lostland',
    savedTitle: "Sačuvano — Lostland",
  },

  /* v4 FR-41.1 — hab sa odeljcima (imena odeljaka su svuda ista). */
  hub: {
    welcome: "Tri sobe, jedan tih dom. Izaberi odakle početi.",
    ffTitle: 'Feast Cards',
    ffDesc: 'Špilovi za razgovor na gozbi.',
    ffEnter: 'Otvori špilove',
    trKicker: 'Molitveni pomoćnik',
    trTitle: 'Meditation',
    trDesc: 'Broji dnevnih devedeset pet, bez žurbe.',
    trEnter: 'Otvori brojač',
    dyTitle: 'Daily',
    dyDesc: "Citat i molitva za svaki dan bahá’í godine.",
    dyEnter: "Otvori današnju stranicu",
  },

  /* Daily — today's quote and prayer. */
  daily: {
    quoteLabel: "Citat",
    prayerLabel: "Molitva",
    loading: "Tražim današnji datum…",
    unavailable: "Današnji tekstovi nisu mogli da se učitaju.",
    excerpt: "odlomak",
    sourceLabel: "Izvor",
    lengthLabel: "Dužina molitve",
    lengths: { short: "Kratka", medium: "Srednja", long: "Duga" },
    sourceNote: "Tekstovi iz Bahá’í referentne biblioteke:",
    englishNote: "Tekstovi su prikazani na engleskom.",
    prevDay: "Prethodni dan",
    nextDay: "Sledeći dan",
    today: "Danas",
    bookmark: "Sačuvaj",
    removeBookmark: "Ukloni iz sačuvanih",
    share: "Podeli",
    listen: "Slušaj",
    stopListening: "Zaustavi",
    smallerText: "Manji tekst",
    largerText: "Veći tekst",
    saved: "Sačuvano",
    savedEmpty: "Još ništa nije sačuvano. Izaberi nekoliko reči iz citata ili molitve, ili dodirni obeleživač na kartici.",
    remove: "Ukloni",
    shareTitle: "Podeli ovaj odlomak",
    shareImage: "Podeli sliku",
    shareVideo: "Podeli video",
    preparing: "Pripremam…",
    close: "Zatvori",
    tips: "Saveti",
    tipsTitle: "Kako se koristi Daily",
    tipSelect: "Označite bilo koje reči u citatu ili molitvi da biste sačuvali ili podelili samo taj deo.",
    tipShare: "Dodirnite Podeli da pošaljete odlomak kao sliku ili kratak video.",
    tipSave: "Dodirnite obeleživač da sačuvate odlomak. Naći ćete ga u Sačuvanom.",
    tipListen: "Dodirnite Slušaj da čujete odlomak naglas.",
    tipBrowse: "Strelicama pored datuma čitajte druge dane, a sa A A menjajte veličinu teksta.",
    tipSong: "Dodirnite notu, tamo gde postoji, da čujete odlomak otpevan.",
    playerLabel: "Otvaraj pesme u",
    songYoutube: "Gledaj na YouTube-u",
    songSuggest: "Predloži pesmu",
    songSuggestSoon: "Obrazac za predlaganje pesama stiže uskoro.",
    songSuggestBack: "Nazad na Daily",
  },

  /* Daily's next-Feast card: countdown, notepad, email drafts. */
  feastPrep: {
    label: "Sledeća Gozba",
    feastOf: "Gozba {name}",
    eveNote: "Bahá’í dan počinje zalaskom sunca, pa se Gozba može održati već od prethodne večeri.",
    openCards: "Otvori Feast Cards za ovu Gozbu",
    notesLabel: "Ideje za savetovanje na sledećoj Gozbi",
    notesPlaceholder: "Ideje za zajednicu, teme za savetovanje, šta bismo mogli da unapredimo…",
    assemblyLabel: "Imejl vaše lokalne institucije",
    emailIdeas: "Pošalji lokalnoj instituciji",
    requestHost: "Ponudi se za domaćina Gozbe",
    privateNote: "Vaše beleške ostaju na ovom uređaju. Dugmad otvaraju nacrt u vašoj aplikaciji za poštu; ništa se ne šalje dok vi ne pošaljete.",
    ideasSubject: "Ideje za Gozbu {name}",
    ideasIntro: "Dragi prijatelji,\n\nEvo nekoliko ideja i tema za savetovanje za Gozbu {name} ({date}):",
    hostSubject: "Ponuda za domaćina Gozbe {name}",
    hostBody: "Dragi prijatelji,\n\nBilo bi mi drago da budem domaćin Gozbe {name} ({date}). Javite mi da li bi to bilo od pomoći.\n\nSrdačan pozdrav,",
  },

  /* v4 FR-41.2/41.4 — navigacija između odeljaka. */
  nav: {
    home: 'Početna',
    homeAria: 'Početna — Lostland',
    sectionsAria: 'Odeljci',
    themeToggle: 'Prebaci između svetlog i tamnog režima',
  },

  /* v4 FR-42..46 — brojač Transcendental (s poštovanjem). */
  counter: {
    frame: 'Brojač za svakodnevno Najveće Ime.',
    targetLabel: 'Ponavljanja',
    quickAria: 'Brzi izbor',
    dwellLabel: 'Vreme držanja',
    dwellValue: '{s} s',
    dwellTap: 'Dodir',
    finishSoundLabel: 'Zvuk na kraju',
    eachSoundBefore: 'Zvuk na svakih',
    eachSoundAfter: 'pominjanja',
    eachSoundAfterOne: 'pominjanje',
    zLess: 'Manje',
    zMore: 'Više',
    eachVibrateBefore: 'Vibracija na svakih',
    eachVibrateAfter: 'pominjanja',
    eachVibrateAfterOne: 'pominjanje',
    hapticSub: 'Gde je podržano',
    trackLabel: 'Muzička podloga',
    trackSub: 'Smirena petlja tokom prakse',
    trackOff: 'Isključeno',
    trackVolLabel: 'Jačina zvuka',
    micStart: 'Brojanje mikrofonom',
    micStop: 'Zaustavi mikrofon',
    micErr: 'Mikrofon nije dostupan',
    micInfo:
      'Zvuk nikada ne napušta uređaj. Sva analiza brojanja obavlja se na telefonu i briše se po završetku meditacije.',
    secCounting: 'Brojanje',
    secSound: 'Zvuk',
    micSensLabel: 'Osetljivost mikrofona',
    micSensQuiet: 'Šapat',
    micSensLoud: 'Naglas',
    journalTitle: 'Beleške sesije',
    journalPlaceholder: 'Šta se javilo tokom ove sesije?',
    journalRecord: 'Snimi belešku',
    journalStop: 'Zaustavi snimanje',
    journalDelete: 'Obriši snimak',
    reset: 'Ponovo počni',
    more: 'Više podešavanja',
    instr: 'Pritisni i drži, pa pusti da se broji jedan.',
    holdToCount: 'Drži da brojiš',
    holding: 'Drži…',
    armed: 'Pusti da se broji',
    doneTitle: 'Završeno',
    doneSaid: '{t} izgovoreno',
    glossLabel: 'značenje',
    gloss: 'Bog je Najslavniji',
    srCount: 'Preostalo {n}',
    srMile: '{k} izgovoreno',
    srDone: 'Završeno — {t} izgovoreno',
  },

  gallery: {
    tagline: 'Izvucite kartu. Pokrenite razgovor.',
    footer: 'NAPRAVLJENO ZA GOZBU DEVETNAESTOG DANA · IZABERITE ŠPIL I IGRAJTE',
    gridAria: 'Svi špilovi',
    langLabel: 'Jezik',
    chipsAria: 'Filtriraj špilove po kategoriji',
  },

  /* FR-23 — oznake kategorija: jedan izvor za pločice i čipove. */
  categories: {
    all: 'Sve',
    Icebreakers: 'Upoznavanje',
    Discussion: 'Razgovor',
    'Party Games': 'Društvene igre',
    Knowledge: 'Znanje',
    Reflection: 'Refleksija',
  },

  /* v3 FR-32/35/36.1 — oznake kolekcije gozbi (s poštovanjem, bez citata). */
  feast: {
    collectionGame: 'Špilovi za igru',
    collectionFeasts: 'Devetnaestodnevne gozbe',
    chooseAria: 'Izaberi kolekciju',
    word: 'Gozba',
    byDate: 'Prema današnjem datumu',
    thisFeast: 'Ova gozba',
    nextFeast: 'Sledeća gozba',
  },

  play: {
    backToDecks: '← Svi špilovi',
    cardCountOne: '1 karta',
    cardCountOther: '{n} karata',
    rankedByLabel: 'poređane po',
    howToPlayLabel: 'Kako se igra',
    modeGroupAria: 'Način igre',
    modeRandom: 'Nasumično',
    modeSorted: 'Po: {noun}',
    drawCard: 'Izvuci kartu',
    drawNext: 'Sledeća karta',
    drawFinish: 'To je bila poslednja karta — završi',
    remainingLine: 'Preostalo {remaining} od {total} karata',
    pileAria: 'Špil karata {deck}, preostalo {remaining}. Izvucite kartu.',
    chipLeft: 'Preostalo {remaining} od {total}',
    drawToBegin: 'Izvucite kartu da počnete',
    deckEmpty: 'špil je prazan',
    hintReveal: 'Dodirnite kartu da je otkrijete',
    hintBack: 'Dodirnite kartu da je vratite',
    hintTeach: 'Dodirnite ⤢ za uvećanje pred svima',
    nudge: 'Ne zaboravite da otkrijete i ovu poslednju!',
    cardAriaFaceDown: 'Karta špila {deck}, licem nadole. Pritisnite Enter da je otkrijete.',
    cardAriaFaceUp: 'Karta špila {deck}, licem nagore. Pritisnite Enter da je vratite.',
    previous: '‹ Prethodna',
    next: 'Sledeća ›',
    finish: 'Završi ›',
    prevCardAria: 'Prethodna karta',
    nextCardAria: 'Sledeća karta',
    cardOf: 'Karta {k} od {n}',
    restoreNote: 'Nastavljamo tamo gde ste stali.',
  },

  slider: {
    ariaLabel: 'Skoči na kartu po: {noun}',
    valueText: 'Karta {k} od {n} — {noun} {s}',
  },

  card: {
    scoreCorner: '{noun}: {n}',
    showAnswer: 'Prikaži odgovor',
    answerEyebrow: 'Odgovor',
    enlargeAria: 'Pročitaj ovu kartu u punoj veličini',
    enlargeLabel: 'Uvećaj',
    coverAlt: 'Korice špila {deck}',
    cardNumber: 'Br. {n}',
  },

  reading: {
    dialogAria: 'Karta u veličini za čitanje',
    closeAria: 'Zatvori prikaz za čitanje',
  },

  end: {
    title: 'To su bile sve karte!',
    copy: 'Svih {n} karata stiglo je na sto — neka se razgovor nastavi.',
    recapTitle: 'Večerašnje karte',
    shuffle: 'Promešaj i počni ispočetka',
  },

  notFound: {
    eyebrow: '404 · špil nije pronađen',
    title: 'Takvog špila nema na ovom stolu.',
    copy:
      'Adresa pokazuje na špil kog nema u večerašnjoj gomili. Možda je pogrešno ukucana — ili je odlutao između Gozbi.',
    cardPrompt: 'Izgleda da je ova stranica odlutala sa stola.',
    lostNoun: 'Izgubljenost',
    /* v4: glavno dugme sada vodi na hab (početnu aplikacije). */
    backHome: '← Nazad na početnu',
  },
};
