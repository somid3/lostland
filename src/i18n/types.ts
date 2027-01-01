/**
 * Feast Cards — UI dictionary shape (FR-17.4, localization-plan.md §3.1).
 *
 * Every user-visible chrome string lives here — buttons, hints, counters,
 * aria labels, templates. Card/deck CONTENT is not chrome and lives in
 * src/data/i18n/<locale>/ instead (FR-17.8).
 *
 * Templates use {placeholder} tokens filled by i18n/format.ts; numeric
 * values are rendered with the locale's numerals via Intl.NumberFormat
 * (FR-17.6 — fa shows ۱۶, ar shows ١٦, not 16).
 *
 * v2 additions: `categories` (FR-23 — one source of truth for the tile
 * eyebrow AND the FR-22 chips), `gallery.chipsAria` (FR-22.3),
 * `card.enlargeLabel` + `play.hintTeach` (FR-25 reading-mode
 * discoverability). v3 (FR-30.1/FR-36.1): the `calm` block is REMOVED with
 * the toggle, and `feast` (collection switch + This/Next band + eyebrow)
 * is added. v4 (FR-48.1): `hub`, `nav`, and `counter` blocks join for the
 * section hub, the cross-section navigation, and the Transcendental
 * devotional counter. The interface makes every locale's coverage a
 * COMPILE-TIME guarantee; the validator re-checks content.
 *
 * REVERENCE NOTE (FR-48.2 / counter-spec §5): the sacred phrase
 * "Alláh-u-Abhá" is a proper Name — INVARIANT in every locale, so it is
 * deliberately NOT a dictionary key (it lives as a constant beside the
 * counter). Only its meaning GLOSS localizes (counter.gloss).
 */

export interface Dictionary {
  /** <title>/description metadata per screen. */
  meta: {
    title: string;
    description: string;
    /** "{deck} — Feast Cards" */
    deckTitle: string;
    notFoundTitle: string;
    /** v4 — browser title of the counter page ("Transcendental — …"). */
    transcendentalTitle: string;
    /** Browser title of the Daily page. */
    dailyTitle: string;
    /** Browser title of the Saved (bookmarks) page. */
    savedTitle: string;
  };

  /**
   * v4 (FR-41.1) — the section hub at /[locale]: a welcome line + two
   * entry cards. The two section NAMES ("Feast Cards", "Transcendental")
   * are stable coined names across all locales on purpose (designer flag
   * 1 — like the wordmark, disambiguated by the localized kicker/desc).
   */
  hub: {
    /** The short welcome line under the wordmark. */
    welcome: string;
    /** Feast Cards card: name (invariant), 5–10 word description, CTA. */
    ffTitle: string;
    ffDesc: string;
    ffEnter: string;
    /** Transcendental card: kicker ("A devotional aid"), name, desc, CTA. */
    trKicker: string;
    trTitle: string;
    trDesc: string;
    trEnter: string;
    /** Daily card: name (invariant), description, CTA. */
    dyTitle: string;
    dyDesc: string;
    /** The (i) at the end of a section's description: its spoken name. */
    infoLabel: string;
    dyEnter: string;
  };

  /** The Daily page — today's quote and prayer by the Bahá'í date. */
  daily: {
    quoteLabel: string;
    prayerLabel: string;
    /** Shown for a moment while today's date is resolved. */
    loading: string;
    /** Shown if the texts cannot be loaded or the date is out of range. */
    unavailable: string;
    /** Marks a quote that is the opening of a longer passage. */
    excerpt: string;
    /** Label of the (i) button that reveals a text's source. */
    sourceLabel: string;
    lengthLabel: string;
    lengths: { short: string; medium: string; long: string };
    /** Day browsing (aria-labels) and the "back to today" button. */
    prevDay: string;
    nextDay: string;
    /** Month browsing (aria-labels): the same day a Bahá'í month back / on. */
    prevMonth: string;
    nextMonth: string;
    /** A Holy Day's name, shown across the top of the scene on that day. */
    holyDays: {
      nawruz: string;
      ridvan1: string;
      ridvan9: string;
      ridvan12: string;
      declarationBab: string;
      ascensionBahaullah: string;
      martyrdomBab: string;
      birthBab: string;
      birthBahaullah: string;
      dayCovenant: string;
      ascensionAbdulBaha: string;
    };
    /** A Holy Day within ten days: "{when}: {name}", and with a second
        close behind it "{when}: {first}, and soon after, {second}". {when}
        is "Tomorrow" / "In 4 days" in the site's language. */
    holySoon: string;
    holySoonPair: string;
    /** During the Fast, across the top of the scene: "{nth} Day of the Fast". */
    fastDay: string;
    /** "First" … "Nineteenth", as they fit before "Day of the Fast". */
    ordinals: string[];
    today: string;
    /** Card actions. */
    bookmark: string;
    /** The bookmark of a passage already saved: opens the list picker. */
    changeLists: string;
    share: string;
    /** A song's link went to the clipboard (no share sheet in this browser). */
    linkCopied: string;
    listen: string;
    stopListening: string;
    smallerText: string;
    largerText: string;
    /** The paw beside them: puts the small animals on the quote away, and brings them back. */
    hideFriends: string;
    showFriends: string;
    /** The Saved page: link/title (also the default list's name), empty
        state, delete. */
    saved: string;
    savedEmpty: string;
    remove: string;
    /** Saved lists: the picker a bookmark opens ("Save to"), a new list's
        field and button, Done; on Saved, renaming and deleting a list
        ({name} is the list's name), an empty list, the aria of the list
        switcher, and taking a passage out of the list shown. programList
        names the list a visitor's old World program became. */
    saveTo: string;
    newList: string;
    listName: string;
    addList: string;
    done: string;
    renameList: string;
    saveName: string;
    cancel: string;
    deleteList: string;
    deleteListConfirm: string;
    confirmDelete: string;
    listEmpty: string;
    listsAria: string;
    removeFromList: string;
    /** Saved: moving a passage up or down its list, and printing the list
        as a devotional (one passage a page): its button, the print view's
        Print and Back, and what it says when the list has nothing to print. */
    moveUp: string;
    moveDown: string;
    printDevotional: string;
    print: string;
    backToSaved: string;
    printEmpty: string;
    removedFrom: string;
    programList: string;
    /** Share sheet. */
    shareTitle: string;
    shareImage: string;
    shareVideo: string;
    preparing: string;
    close: string;
    /** The (i) tips dialog on Daily. */
    tips: string;
    tipsTitle: string;
    tipSelect: string;
    tipShare: string;
    tipSave: string;
    tipListen: string;
    tipBrowse: string;
    tipSong: string;
    /** Label above the YouTube / Spotify / SoundCloud choice. */
    playerLabel: string;
    songYoutube: string;
    /** In the Listen card: open this song on the Music page. */
    songOnMusic: string;
    /** Label of the reading-language menu ("Read in" [English ▾]). */
    readIn: string;
    /** Which part of the shown text a song sings (in the song list). */
    songWhole: string;
    /** The shown text is part of a passage the song sings whole. */
    songMore: string;
    /** "Paragraph {n}" / "Paragraphs {n}" — {n}: "3" / "3–4", "1, 3". */
    songPara: string;
    songParas: string;
    /** The song's paragraphs cannot be matched to this language's. */
    songPart: string;
  };

  /** Daily's "next Feast" card: countdown, notepad and two email drafts. */
  feastPrep: {
    /**
     * The small line above the Feast's name, leading into it ("Ideas to
     * consult at the next:" / "Feast of Sharaf"). With the name it is the
     * panel's heading, which also names the notepad.
     */
    label: string;
    /** "Feast of {name}" — the month name is never translated. */
    feastOf: string;
    /** The line under the Feast's name: "In 5 days, on Thursday, December 31". */
    whenOn: string;
    openCards: string;
    notesPlaceholder: string;
    /** The (i) above the notepad and the note it opens: ideas can be things
        the visitor starts, not only requests to others. */
    startLabel: string;
    startNote: string;
    /** "Send to": the saved contact, seen as a card or being edited. */
    sendTo: string;
    contactName: string;
    noEmail: string;
    noPhone: string;
    /** The card's button: "Add" while it is empty, else "Edit". */
    addContact: string;
    editContact: string;
    doneContact: string;
    emailLabel: string;
    emailHint: string;
    phoneLabel: string;
    phoneHint: string;
    /** "I read my own email in", its four choices, and the short names the
        Email row uses for them. */
    mailLabel: string;
    mailOptions: Record<'gmail' | 'yahoo' | 'outlook' | 'device', string>;
    mailNames: Record<'gmail' | 'yahoo' | 'outlook' | 'device', string>;
    /** "Send your ideas" and the three ways (each opens a draft in the
        visitor's own app). */
    sendLabel: string;
    viaEmail: string;
    viaWhatsApp: string;
    viaText: string;
    /** Under each way, where it goes: {app} = a mailNames entry, {address}
        and {number} = the saved contact. The "Open" ones: nobody saved yet. */
    emailTo: string;
    emailOpen: string;
    numberTo: string;
    whatsappOpen: string;
    textOpen: string;
    requestHost: string;
    /** Under the send buttons while they wait: notes, or someone to send to. */
    /** Says the notes and contact stay on this device and the buttons open a draft. */
    privateNote: string;
    /** Email drafts; {name} = month name, {date} = its first day. */
    ideasSubject: string;
    ideasIntro: string;
    hostSubject: string;
    hostBody: string;
  };

  /**
   * Themes (formerly The World Today) — passages from the Bahá’í writings
   * for the themes and events of our time (/[locale]/themes), set in two
   * columns: forces of disintegration and forces of integration. {date} is
   * a date already written the locale's way.
   */
  world: {
    /** Section name: the page heading and browser title. */
    title: string;
    /** The home page's door: a short title and a two-line description. */
    doorTitle: string;
    door: string;
    /** The short name in the top bar (tight at 320px). */
    nav: string;
    tagline: string;
    /** Browser titles, and the description of the World page. */
    metaTitle: string;
    metaDescription: string;
    /** The two columns: aria of the pair, then each column's heading and
        the plain line under it. */
    forcesAria: string;
    disintegration: string;
    disintegrationNote: string;
    integration: string;
    integrationNote: string;
    /** Aria of an event list. */
    events: string;
    /** An ongoing event's dates: "Since {date}" for a month or a year, and
        for a full date (some languages add an article before a day). */
    since: string;
    sinceDay: string;
    /** A theme or event page: aria of its in-page links, group headings,
        and each card's label. */
    jumpAria: string;
    quotes: string;
    prayers: string;
    stories: string;
    quoteLabel: string;
    prayerLabel: string;
    storyLabel: string;
    /** The source link. */
    openSource: string;
    excerpt: string;
    /** Footer: the texts are in English ('' in en). */
    englishNote: string;
  };

  /** v4 (FR-41.2/41.4) — cross-section navigation labels. */
  nav: {
    /** The "Home" (hub) link label. */
    home: string;
    /** aria-label of the wordmark → hub affordance ("Home — Feast Cards"). */
    homeAria: string;
    /** aria-label of the section-links group ("Sections"). */
    sectionsAria: string;
    /** aria-label of the light / dark mode button. */
    themeToggle: string;
    /** Name and hover text of the X beside it: back to the automatic mode (light by day, dark at night, by the visitor's time zone). */
    themeAuto: string;
  };

  /**
   * v4 (FR-42..FR-46) — the Transcendental counter chrome. Templates use
   * {n} = remaining, {k} = completed at a milestone, {t} = the target,
   * {s} = the dwell-seconds readout. All screen-reader strings are terse
   * and reverent (counter-spec §4.3).
   */
  counter: {
    /** The reverent framing line ("A counter for the daily Greatest Name."). */
    frame: string;
    /** Target slider label ("Repetitions") + quick-set group aria. */
    targetLabel: string;
    quickAria: string;
    /** Dwell slider label + its "{s} s" value readout template. */
    dwellLabel: string;
    dwellValue: string;
    /** Dwell readout when the slider is at 0 (tap to count, no hold). */
    dwellTap: string;
    /** The two sound toggles: "Sound when finished", and "Sound each [Z]
        mentions" (the words before and after the inline Z stepper; the
        singular after-word when Z is 1) with the stepper's ± arias. */
    finishSoundLabel: string;
    eachSoundBefore: string;
    eachSoundAfter: string;
    eachSoundAfterOne: string;
    zLess: string;
    zMore: string;
    /** "Vibrate each [N] mentions", built like the sound row, with a small
        clarifying subline (not every device can vibrate). */
    eachVibrateBefore: string;
    eachVibrateAfter: string;
    eachVibrateAfterOne: string;
    hapticSub: string;
    /** Ambient soundtrack picker (Off + ten looped tracks; names invariant). */
    trackLabel: string;
    trackSub: string;
    trackOff: string;
    trackVolLabel: string;
    /** Microphone auto-count: start / stop labels + unavailable notice. */
    micStart: string;
    micStop: string;
    micErr: string;
    /** The (i) privacy note: on-device analysis, nothing leaves the phone. */
    micInfo: string;
    /** No microphone on this device: the bar's text, its (i)'s label, and
        the dialog that (i) opens (heading, intro, then one line each on
        plugging one in, how to speak, and the sensitivity slider). */
    noMic: string;
    noMicInfoLabel: string;
    noMicTitle: string;
    noMicIntro: string;
    noMicPlug: string;
    noMicSay: string;
    noMicSens: string;
    /** The (i) at the end of the tagline, for visitors new to the Bahá’í
        Faith: its aria-label ("About this practice") and the short note it
        opens (the daily ninety-five "Alláh-u-Abhá", said slowly; thoughts
        set aside as if in a small box). The phrase stays in Latin script in
        Latin-script languages; fa, ar and hi write it in their own script. */
    practiceInfoLabel: string;
    practiceInfo: string;
    /** "More settings" group legends. */
    secCounting: string;
    secSound: string;
    /** Mic sensitivity slider (the one control under the dial): label + its two endpoints. */
    micSensLabel: string;
    micSensQuiet: string;
    micSensLoud: string;
    /** Post-session journal: title, prompt, and the recorder controls. */
    journalTitle: string;
    journalPlaceholder: string;
    journalRecord: string;
    journalStop: string;
    journalDelete: string;
    /** Reset control + the "More settings" disclosure summary. */
    reset: string;
    more: string;
    /** The visible press-hold instruction (also the control's aria-label). */
    instr: string;
    /** State words under the count: IDLE / HOLDING / ARMED (FR-44.3). */
    holdToCount: string;
    holding: string;
    armed: string;
    /** DONE state: title ("Complete") + "{t} said" subline. */
    doneTitle: string;
    doneSaid: string;
    /** The quiet meaning gloss of the sacred phrase (label + text). */
    glossLabel: string;
    gloss: string;
    /** aria-live announcements: "{n} remaining" / "{k} said" / done. */
    srCount: string;
    srMile: string;
    srDone: string;
  };

  /**
   * The practice calendar under the counter, headed "Past". Templates use
   * {reps}/{target} for a day's count, {m} and {s} for a duration, and
   * {total}/{avg}/{max} for the ready-made durations under a pace chart.
   * Month, weekday and date names come from Intl, not from here.
   */
  history: {
    /** aria-label of the whole calendar section. */
    sectionAria: string;
    /** The small heading above the calendar. */
    past: string;
    /** Month and year arrows (aria-labels). */
    prevYear: string;
    prevMonth: string;
    nextMonth: string;
    nextYear: string;
    /** The chosen day: "{reps}/{target}", then how it ended. */
    progress: string;
    completed: string;
    notFinished: string;
    /** Between the parts of the chosen day's line (" · "). fa and ar use
        "، " instead, since their zero is a dot. */
    separator: string;
    /** Shown until a day is chosen. */
    emptyHint: string;
    /** Pace chart titles: saying each repetition, the pause before it, and
        the single combined chart of days recorded before that split. */
    speechTitle: string;
    pausesTitle: string;
    gapsTitle: string;
    /** Under each chart: "total {total} · avg {avg} · max {max}". */
    paceCaption: string;
    /** Durations: "{s}s" (whole or tenths) and "{m}m {s}s". */
    seconds: string;
    minutesSeconds: string;
    /** Legend: the two day marks, then the hint beside them. */
    legendDone: string;
    legendPartial: string;
    legendHint: string;
  };

  gallery: {
    tagline: string;
    footer: string;
    /** aria-label of the deck grid. */
    gridAria: string;
    /** aria-label of the language switcher trigger. */
    langLabel: string;
    /** Every language list: name of the group of languages picked before. */
    langRecent: string;
    /** Every language list: name of the group of the other languages. */
    langAll: string;
    /** aria-label of the category-chip row (FR-22.3). */
    chipsAria: string;
  };

  /**
   * FR-23 — the five category labels + the "All" chip. Keys are the
   * locale-INVARIANT category values from deck data (lib/types.ts
   * DeckCategory); only these display labels translate. One source of
   * truth feeds the DeckTile eyebrow AND the CategoryChips row.
   */
  categories: {
    all: string;
    Icebreakers: string;
    Discussion: string;
    'Party Games': string;
    Knowledge: string;
    Reflection: string;
  };

  /**
   * v3 (FR-32/FR-35/FR-36.1) — feast-collection chrome: the two collection
   * labels + switch aria, the "Feast" eyebrow word for feast tiles, and the
   * "This Feast / Next Feast" band labels. All reverent, zero scripture.
   * (The v2 `calm` block is GONE — the toggle was removed per FR-30.1; the
   * OS reduce-motion setting is the only motion switch now.)
   */
  feast: {
    /** Collection-switch segment: the 20 game decks ("Game Decks"). */
    collectionGame: string;
    /** Collection-switch segment: the feasts ("Nineteen-Day Feasts"). */
    collectionFeasts: string;
    /** aria-label of the collection switch group ("Choose a collection"). */
    chooseAria: string;
    /** Eyebrow word on feast tiles, e.g. "Feast" → "Feast 6". */
    word: string;
    /** Small title over the This/Next band ("By today's date"). */
    byDate: string;
    /** Eyebrow of the current feast feature ("This Feast"). */
    thisFeast: string;
    /** Eyebrow of the upcoming feast feature ("Next Feast"). */
    nextFeast: string;
  };

  play: {
    /** Back link incl. its direction-correct arrow character. */
    backToDecks: string;
    /** "1 card" (count === 1). */
    cardCountOne: string;
    /** "{n} cards" (any other count). */
    cardCountOther: string;
    /** "ranked by" — precedes the bolded score noun in the meta line. */
    rankedByLabel: string;
    howToPlayLabel: string;
    modeGroupAria: string;
    modeRandom: string;
    /** "Sorted by {noun}" */
    modeSorted: string;
    drawCard: string;
    drawNext: string;
    drawFinish: string;
    /** "{remaining} of {total} cards remaining" */
    remainingLine: string;
    /** aria: "Deck of {deck} cards, {remaining} remaining. Draw a card." */
    pileAria: string;
    /** Mobile pile chip: "{remaining} of {total} left" */
    chipLeft: string;
    drawToBegin: string;
    deckEmpty: string;
    hintReveal: string;
    hintBack: string;
    /** FR-25.2 device (b): one-time first-flip teach line ("Tap ⤢ …"). */
    hintTeach: string;
    /** FR-14.6 unread-last-card nudge. */
    nudge: string;
    /** "{deck} card, face down. …" */
    cardAriaFaceDown: string;
    cardAriaFaceUp: string;
    previous: string;
    next: string;
    finish: string;
    /** aria-label of the side arrow that shows the previous card. */
    prevCardAria: string;
    /** aria-label of the side arrow that shows the next card. */
    nextCardAria: string;
    /** "Card {k} of {n}" */
    cardOf: string;
    /** FR-14.4 restore notice — exact designer copy, localized. */
    restoreNote: string;
  };

  slider: {
    /** aria-label: "Jump to a card by {noun}" */
    ariaLabel: string;
    /** aria-valuetext: "Card {k} of {n} — {noun} {s}" (FR-13.6) */
    valueText: string;
  };

  card: {
    /** Score corner template "{noun}: {n}" (FR-17.6). */
    scoreCorner: string;
    showAnswer: string;
    answerEyebrow: string;
    /** aria-label of the Enlarge control (FR-15.1). */
    enlargeAria: string;
    /** FR-25.2 device (a): the first-flip pill label ("Make it big"). */
    enlargeLabel: string;
    /** "{deck} deck cover" — poster/gradient alt text. */
    coverAlt: string;
    /** "No. {n}" — the card's own number in its deck, printed small on
        both sides of the table card so consecutive draws look different. */
    cardNumber: string;
  };

  reading: {
    dialogAria: string;
    closeAria: string;
  };

  end: {
    title: string;
    /** "All {n} cards have hit the table — …" */
    copy: string;
    recapTitle: string;
    shuffle: string;
  };

  /**
   * Music — every recording of the writings set to music that the song
   * catalog holds (/[locale]/music), with filters. "Music" is the section
   * name. {n}, {total} and {date} arrive already written the locale's way;
   * {platform} is a brand name (YouTube, SoundCloud, Spotify).
   */
  music: {
    /** Section name: nav link and page heading. */
    title: string;
    metaTitle: string;
    /** The home page's door: a two-line description. */
    door: string;
    tagline: string;
    /** After the tagline: how many songs the page lists ({n}). */
    listed: string;
    /** Search box and its label. */
    search: string;
    /** Sort control: label and the three orders. */
    sort: string;
    sortPopular: string;
    sortTitle: string;
    sortLength: string;
    /** The Filters list: its aria; one filter's "Clear"; "Done", which
        closes the list; and "Clear filters" for all of them. */
    filtersAria: string;
    clearOne: string;
    done: string;
    clear: string;
    /** Filter group names. */
    language: string;
    length: string;
    text: string;
    /** The Type filter: what a recording is (from the YouTube catalog's
        `kind`), and the name of each choice. */
    kind: string;
    kindSungPrayer: string;
    kindSungQuote: string;
    kindHiddenWord: string;
    kindRecitation: string;
    kindRecitedWithMusic: string;
    kindSong: string;
    kindPerformance: string;
    kindCompilation: string;
    kindMeditation: string;
    kindOther: string;
    /** Meditation page: the link to Music's Alláh-u-Abhá recordings */
    meditationRecordings: string;
    /** The one search box: its placeholder, the Filters button, the way
        back from one filter's choices (narrow screens), and the three
        headings of the Filters list. */
    searchOrFilter: string;
    /** The word before the filters to try under the empty search box, and
        that row's name for screen readers. */
    tryWord: string;
    tryLabel: string;
    filters: string;
    allFilters: string;
    groupSound: string;
    groupWords: string;
    groupRecording: string;
    /** More filter group names: who wrote the words, who performs, the
        channel the recording is on, and the site (a platform that has no
        brand name here shows platformOther). */
    author: string;
    artist: string;
    channel: string;
    platform: string;
    platformOther: string;
    /** Above a long list of choices; above the typed words' matching
        filters; a chip's remove button ({name} is "Type: Song"); and a
        narrowed list with nothing left. */
    narrow: string;
    addFilter: string;
    removeFilter: string;
    noMatch: string;
    /** Under a long list that shows only its commonest choices ({n}: how
        many more there are). */
    moreChoices: string;
    /** Choice for songs whose value nothing written states. */
    unknown: string;
    /** Length buckets. */
    short: string;
    medium: string;
    long: string;
    /** "{n} of {total} songs". */
    count: string;
    /** Tooltips of a chip: stated by a page, inferred from one, or measured
        from the recording's audio. */
    stated: string;
    inferred: string;
    measured: string;
    /** Empty results. */
    empty: string;
    emptyHint: string;
    /** The songs could not be fetched (offline, or the server did not
        answer), its button, and what screen readers hear while the next
        songs load on scrolling. */
    loadFailed: string;
    retry: string;
    loadingMore: string;
    /** Under the empty message: the most heard songs sit as songbirds on a branch.
        Their heading, and each one's name for screen readers ({title},
        {artist}: as the song's page writes them). */
    balloonsTitle: string;
    balloonLabel: string;
    /** Names the songbirds while nothing is chosen (for screen readers). */
    balloonsTop: string;
    /** On a song: how often heard, the text it sings, Daily, listen. */
    heard: string;
    sings: string;
    inDaily: string;
    listenOn: string;
    /** The (i) list of where everything about a song came from. */
    sources: string;
    srcFoundIn: string;
    srcRecording: string;
    srcLyrics: string;
    srcSound: string;
    srcText: string;
    srcLength: string;
    srcRead: string;
    srcUnread: string;
    srcUnknown: string;
  };

  notFound: {
    eyebrow: string;
    title: string;
    copy: string;
    cardPrompt: string;
    /** Score noun of the 404 joke card ("Lost: 10"). */
    lostNoun: string;
    backHome: string;
  };

  /**
   * "Download source code": the quiet line at the bottom of every page and
   * the page it opens (/[locale]/source). Commands, web addresses and the
   * publisher's credit line stay in English, so they are not keys here.
   * Templates: {node} = "Node.js 20.9", {url} = the local address; both are
   * set apart as code, left to right, in every language.
   */
  source: {
    /** The line at the bottom of every page. */
    footerLink: string;
    /** Browser title and description of the page. */
    metaTitle: string;
    metaDescription: string;
    /** Page heading and the opening line under it. */
    title: string;
    intro: string;
    /** The two buttons: the repository on GitHub, and a ZIP of the code. */
    github: string;
    zip: string;
    /** "Host your own copy": heading, then the steps. */
    hostTitle: string;
    /** "Install {node} or newer. It includes npm." */
    stepNeed: string;
    stepInstall: string;
    stepRun: string;
    /** Under the run commands: "Then open {url} in your browser." */
    stepOpen: string;
    stepDeploy: string;
    /** "What the license allows": heading, three lines, link to its text. */
    licenseTitle: string;
    licenseAllows: string;
    licenseShare: string;
    licenseExcept: string;
    licenseLink: string;
    /** The Bahá'í texts: heading, the line before the credit, the line after. */
    textsTitle: string;
    textsBody: string;
    textsKeep: string;
  };

  /**
   * About: the quiet line at the bottom of every page and the page it
   * opens (/[locale]/about), a short letter from the family. The names
   * stay as the family writes them, in Latin script: the letter places
   * them with {couple}, {sadeghpour}, {rezai}, {jovetic} and {perovic}.
   */
  about: {
    /** The line at the bottom of every page. */
    footerLink: string;
    /** Browser title and description of the page. */
    metaTitle: string;
    metaDescription: string;
    /** The page's heading, for screen readers. */
    title: string;
    /** The letter, and the line under it. */
    familyLetter: string;
    hope: string;
  };

  /**
   * Flag: the tiny flag beside every passage, song and card, and the form
   * it opens (/[locale]/flag), where a visitor says what is wrong.
   */
  flag: {
    /** The flag button's label (screen readers, tooltip). */
    button: string;
    /** Browser title of the form. */
    metaTitle: string;
    title: string;
    intro: string;
    /** Above the few words of what is flagged. */
    flagging: string;
    typeText: string;
    typeSong: string;
    typeCard: string;
    reasonLegend: string;
    reasons: {
      copyright: string;
      translation: string;
      authority: string;
      notSpiritual: string;
      authorRemoval: string;
      alteredWords: string;
      wrongCredit: string;
      brokenLink: string;
      other: string;
    };
    message: string;
    /** After the message's label when it may be left empty. */
    optional: string;
    /** Under the message: {left} is how many characters remain. */
    charsLeft: string;
    contactLegend: string;
    anonymous: string;
    identified: string;
    name: string;
    email: string;
    phone: string;
    phoneHint: string;
    contactHint: string;
    errReason: string;
    errMessage: string;
    errEmail: string;
    errPhone: string;
    errContact: string;
    errSend: string;
    submit: string;
    sending: string;
    thanksTitle: string;
    thanksBody: string;
    back: string;
    missing: string;
  };

  /** The (i) dialog at the end of each section's description: a title, a short
   *  description, then what the section can do. Meditation's description is
   *  `counter.practiceInfo`; Daily's title and tips live in `daily`; Themes
   *  reuses Daily's share and song tips. */
  sectionInfo: {
    close: string;
    /** The X that closes a section's description for good. */
    hide: string;
    dailyIntro: string;
    meditationTitle: string;
    meditationHold: string;
    meditationMic: string;
    meditationMore: string;
    meditationNotes: string;
    meditationPast: string;
    themesTitle: string;
    themesIntro: string;
    themesPick: string;
    themesSave: string;
    themesSource: string;
    feastTitle: string;
    feastIntro: string;
    feastPick: string;
    feastReveal: string;
    feastEnlarge: string;
    feastMode: string;
    feastResume: string;
    musicTitle: string;
    musicIntro: string;
    musicSearch: string;
    musicFilters: string;
    musicListen: string;
    musicSources: string;
    musicStart: string;
    /** Saved: its one-line description, then its (i) card. */
    savedTagline: string;
    savedTitle: string;
    savedIntro: string;
    savedLists: string;
    savedOrder: string;
    savedPrint: string;
    savedDevice: string;
  };
}
