/**
 * Feast Cards — English UI dictionary (source language, FR-17.1).
 * Copy is verbatim v0 chrome plus the v1 strings specced by the designer
 * (interaction-spec-v1.md §2/§4) and strategist (designer-brief §5).
 * v4 adds the hub / nav / counter blocks (FR-48.1, design-spec-v4 §5 —
 * DESIGNER-SUGGESTED copy, flagged for the Customer's reverence pass).
 */
import type { Dictionary } from '@/i18n/types';

export const en: Dictionary = {
  meta: {
    title: 'Lostland',
    description:
      'Draw a card. Spark a conversation. Decks of prompt cards that make the Nineteen Day Feast more fun.',
    deckTitle: '{deck} — Feast Cards',
    notFoundTitle: 'Deck not found — Feast Cards',
    transcendentalTitle: 'Meditation — Lostland',
    dailyTitle: 'Daily — Lostland',
    savedTitle: "Saved — Lostland",
  },

  /* v4 FR-41.1 — the two-room hub. Section names are stable coined names
     in every locale (designer flag 1); only kicker/desc/CTA localize. */
  hub: {
    welcome: "Three rooms, one quiet home. Choose where to begin.",
    ffTitle: 'Feast Cards',
    ffDesc: 'Card decks to spark conversation at the Feast.',
    ffEnter: 'Open the decks',
    trKicker: 'A devotional aid',
    trTitle: 'Meditation',
    trDesc: 'Count the daily ninety-five, at a dwelling pace.',
    trEnter: 'Open the counter',
    dyTitle: 'Daily',
    dyDesc: "A quote and a prayer for each day of the Bahá’í year.",
    dyEnter: "Open today’s page",
  },

  /* Daily — today's quote and prayer. */
  daily: {
    quoteLabel: "Quote",
    prayerLabel: "Prayer",
    loading: "Finding today’s date…",
    unavailable: "Today’s texts could not be loaded.",
    excerpt: "excerpt",
    sourceLabel: "Source",
    lengthLabel: "Prayer length",
    lengths: { short: "Short", medium: "Medium", long: "Long" },
    sourceNote: "Texts from the Bahá’í Reference Library:",
    englishNote: "",
    prevDay: "Previous day",
    nextDay: "Next day",
    today: "Today",
    bookmark: "Save",
    removeBookmark: "Remove from saved",
    share: "Share",
    listen: "Listen",
    stopListening: "Stop",
    smallerText: "Smaller text",
    largerText: "Larger text",
    saved: "Saved",
    savedEmpty: "Nothing saved yet. Select some words in a quote or prayer, or tap the bookmark on a card.",
    remove: "Remove",
    shareTitle: "Share this passage",
    shareImage: "Share image",
    shareVideo: "Share video",
    preparing: "Preparing…",
    close: "Close",
    tips: "Tips",
    tipsTitle: "How to use Daily",
    tipSelect: "Select any words in the quote or prayer to save or share just that part.",
    tipShare: "Tap Share to send a passage as a picture or a short video.",
    tipSave: "Tap the bookmark to keep a passage. You will find it under Saved.",
    tipListen: "Tap Listen to hear a passage read aloud.",
    tipBrowse: "Use the arrows beside the date to read other days, and A A to change the text size.",
    tipSong: "Tap the music note, where there is one, to hear the passage sung.",
    playerLabel: "Open songs in",
    songYoutube: "Watch on YouTube",
    songSuggest: "Suggest a song",
    songSuggestSoon: "A form for suggesting songs is coming soon.",
    songSuggestBack: "Back to Daily",
  },

  /* Daily's next-Feast card: countdown, notepad, email drafts. */
  feastPrep: {
    label: "Next Feast",
    feastOf: "Feast of {name}",
    eveNote: "The Bahá’í day begins at sunset, so the Feast may be held from the evening before.",
    openCards: "Open its Feast Cards",
    notesLabel: "Ideas to consult at next Feast",
    notesPlaceholder: "Ideas for the community, topics for consultation, ways we could improve…",
    assemblyLabel: "Your Local institution’s email",
    emailIdeas: "Email to Local institution",
    requestHost: "Request to host Feast",
    privateNote: "Your notes stay on this device. The buttons open a draft in your own mail app; nothing is sent until you send it.",
    ideasSubject: "Ideas for the Feast of {name}",
    ideasIntro: "Dear friends,\n\nHere are some ideas and consultation topics for the Feast of {name} ({date}):",
    hostSubject: "Request to host the Feast of {name}",
    hostBody: "Dear friends,\n\nI would be glad to host the Feast of {name} ({date}). Please let me know if that would be helpful.\n\nWith loving greetings,",
  },

  /* v4 FR-41.2/41.4 — cross-section navigation. */
  nav: {
    home: 'Home',
    homeAria: 'Home — Lostland',
    sectionsAria: 'Sections',
    themeToggle: 'Switch between light and dark mode',
  },

  /* v4 FR-42..46 — the Transcendental counter (reverent; see counter-spec). */
  counter: {
    frame: 'A counter for the daily ninety-five Alláh-u-Abhás',
    targetLabel: 'Repetitions',
    quickAria: 'Quick set',
    dwellLabel: 'Hold time',
    dwellValue: '{s} s',
    dwellTap: 'Tap',
    finishSoundLabel: 'Sound when finished',
    eachSoundBefore: 'Sound each',
    eachSoundAfter: 'repetitions',
    eachSoundAfterOne: 'repetition',
    zLess: 'Fewer',
    zMore: 'More',
    hapticLabel: 'Vibration',
    hapticSub: 'Where supported',
    trackLabel: 'Soundtrack',
    trackSub: 'A calm loop while you practice',
    trackOff: 'Off',
    trackVolLabel: 'Soundtrack volume',
    micStart: 'Track with microphone',
    micStop: 'Stop microphone tracking',
    micErr: 'Microphone unavailable',
    micInfo:
      'Audio is never sent outside the device. All analysis for counting is done on the phone and discarded when the meditation ends.',
    secCounting: 'Counting',
    secSound: 'Sound',
    micSensLabel: 'Microphone sensitivity',
    micSensQuiet: 'Whisper',
    micSensLoud: 'Out loud',
    journalTitle: 'Session notes',
    journalPlaceholder: 'What came up in this sitting?',
    journalRecord: 'Record a note',
    journalStop: 'Stop recording',
    journalDelete: 'Delete recording',
    reset: 'Restart',
    more: 'More settings',
    instr: 'Press and hold, then release to count one.',
    holdToCount: 'Hold to count',
    holding: 'Hold…',
    armed: 'Release to count',
    doneTitle: 'Complete',
    doneSaid: '{t} said',
    glossLabel: 'meaning',
    gloss: 'God is the Most Glorious',
    srCount: '{n} remaining',
    srMile: '{k} said',
    srDone: 'Complete — {t} said',
  },

  gallery: {
    tagline: 'Draw a card. Spark a conversation.',
    footer: 'MADE FOR THE NINETEEN DAY FEAST · PICK A DECK AND PLAY',
    gridAria: 'All decks',
    langLabel: 'Language',
    chipsAria: 'Filter decks by category',
  },

  /* FR-23 — category labels: one source for tile eyebrows AND chips. */
  categories: {
    all: 'All',
    Icebreakers: 'Icebreakers',
    Discussion: 'Discussion',
    'Party Games': 'Party Games',
    Knowledge: 'Knowledge',
    Reflection: 'Reflection',
  },

  /* v3 FR-32/35/36.1 — feast-collection chrome (designer ff-v3-data.js §3;
     reverent, no scripture; flagged for the Customer's warmth pass). */
  feast: {
    collectionGame: 'Game Decks',
    collectionFeasts: 'Nineteen-Day Feasts',
    chooseAria: 'Choose a collection',
    word: 'Feast',
    byDate: "By today's date",
    thisFeast: 'This Feast',
    nextFeast: 'Next Feast',
  },

  play: {
    backToDecks: '← All decks',
    cardCountOne: '1 card',
    cardCountOther: '{n} cards',
    rankedByLabel: 'ranked by',
    howToPlayLabel: 'How to play',
    modeGroupAria: 'Play mode',
    modeRandom: 'Random draw',
    modeSorted: 'Sorted by {noun}',
    drawCard: 'Draw card',
    drawNext: 'Draw next card',
    drawFinish: 'That was the last card — finish',
    remainingLine: '{remaining} of {total} cards remaining',
    pileAria: 'Deck of {deck} cards, {remaining} remaining. Draw a card.',
    chipLeft: '{remaining} of {total} left',
    drawToBegin: 'Draw to begin',
    deckEmpty: 'deck empty',
    hintReveal: 'Tap the card to reveal',
    hintBack: 'Tap the card to flip it back',
    hintTeach: 'Tap ⤢ to enlarge for the room',
    nudge: 'Don’t forget to reveal this one!',
    cardAriaFaceDown: '{deck} card, face down. Press Enter to reveal it.',
    cardAriaFaceUp: '{deck} card, face up. Press Enter to flip it back.',
    previous: '‹ Previous',
    next: 'Next ›',
    finish: 'Finish ›',
    prevCardAria: 'Previous card',
    nextCardAria: 'Next card',
    cardOf: 'Card {k} of {n}',
    restoreNote: 'Picking up where you left off.',
  },

  slider: {
    ariaLabel: 'Jump to a card by {noun}',
    valueText: 'Card {k} of {n} — {noun} {s}',
  },

  card: {
    scoreCorner: '{noun}: {n}',
    showAnswer: 'Show answer',
    answerEyebrow: 'Answer',
    enlargeAria: 'Read this card at full size',
    enlargeLabel: 'Make it big',
    coverAlt: '{deck} deck cover',
  },

  reading: {
    dialogAria: 'Card at reading size',
    closeAria: 'Close reading view',
  },

  end: {
    title: 'That’s every card!',
    copy: 'All {n} cards have hit the table — may the conversation carry on.',
    recapTitle: 'Tonight’s cards',
    shuffle: 'Shuffle & start over',
  },

  notFound: {
    eyebrow: '404 · deck not found',
    title: 'No such deck on this table.',
    copy:
      'The address points at a deck that isn’t in tonight’s stack. It may have been mistyped — or it wandered off between Feasts.',
    cardPrompt: 'This page seems to have wandered off the table.',
    lostNoun: 'Lost',
    /* v4: the primary button now leads to the section HUB (app home). */
    backHome: '← Back home',
  },

  /* "Download source code": the line at the bottom of every page, and its page. */
  source: {
    footerLink: "Download source code",
    metaTitle: "Source code — Lostland",
    metaDescription: "Lostland is free and open source. Download its code from GitHub and host your own copy.",
    title: "Download source code",
    intro: "Lostland is free and open source. Anyone may download its code, change it and host their own copy.",
    github: "Open on GitHub",
    zip: "Download ZIP",
    hostTitle: "Host your own copy",
    stepNeed: "Install {node} or newer. It includes npm.",
    stepInstall: "Unzip the code, open a terminal in its folder and install what it needs:",
    stepRun: "Build the site and start it:",
    stepOpen: "Then open {url} in your browser.",
    stepDeploy: "To put it online, fork the repository on GitHub and import your fork into Vercel, or use any host that runs Next.js. No database or secret keys are needed.",
    licenseTitle: "What the license allows",
    licenseAllows: "The code is shared under the GNU Affero General Public License (AGPL-3.0). You may use it, study it, change it, share it and host your own copy.",
    licenseShare: "If you host a changed copy, you must offer its source code, with your changes, to everyone who uses it, under the same license.",
    licenseExcept: "The Bahá’í texts and the background sounds are not under this license. They keep their own terms.",
    licenseLink: "Read the license",
    textsTitle: "The Bahá’í texts",
    textsBody: "The writings and prayers are not Lostland’s, and Lostland claims no rights over them. They stay under their publishers’ terms. The Bahá’í Reference Library allows non-commercial use with this credit:",
    textsKeep: "If you host a copy, keep this credit with the texts, and ask the publisher before any commercial use. The README lists the credits for the background sounds.",
  },
};
