/**
 * Feast Cards — Hindi UI dictionary (FR-21.2).
 * Register: polite आप forms, warm, never slangy (localization-plan §4.5).
 * Digits are NOT typed here — templates receive numerals from
 * Intl.NumberFormat('hi') at fill time (FR-17.6; Hindi commonly uses
 * Western digits — the plan's documented default). Devanagari renders in
 * the system font stacks (no webfont). No scripture in chrome (§4 N/A).
 */
import type { Dictionary } from '@/i18n/types';

export const hi: Dictionary = {
  meta: {
    title: 'Lostland',
    description:
      'एक कार्ड खींचिए। बातचीत जगाइए। कार्डों के ऐसे डेक जो उन्नीस-दिवसीय दावत को और मज़ेदार बनाते हैं।',
    deckTitle: '{deck} — Feast Cards',
    notFoundTitle: 'डेक नहीं मिला — Feast Cards',
    transcendentalTitle: 'Meditation — Lostland',
    dailyTitle: 'Daily — Lostland',
    savedTitle: "सहेजे गए — Lostland",
  },

  /* v4 FR-41.1 — खंडों का हब (खंड-नाम हर भाषा में स्थिर रहते हैं)। */
  hub: {
    welcome: "तीन कक्ष, एक शांत घर। तय करें कहाँ से शुरू करें।",
    ffTitle: 'Feast Cards',
    ffDesc: 'भोज में बातचीत जगाने के लिए कार्ड डेक।',
    ffEnter: 'डेक खोलें',
    trKicker: 'एक भक्ति-सहायक',
    trTitle: 'Meditation',
    trDesc: 'दैनिक पचानवे को ठहरकर गिनें।',
    trEnter: 'गणक खोलें',
    dyTitle: 'Daily',
    dyDesc: "बहाई वर्ष के हर दिन के लिए एक उद्धरण और एक प्रार्थना।",
    dyEnter: "आज का पृष्ठ खोलें",
  },

  /* Daily — today's quote and prayer. */
  daily: {
    quoteLabel: "उद्धरण",
    prayerLabel: "प्रार्थना",
    loading: "आज की तिथि खोजी जा रही है…",
    unavailable: "आज के पाठ लोड नहीं हो सके।",
    excerpt: "अंश",
    sourceLabel: "स्रोत",
    lengthLabel: "प्रार्थना की लंबाई",
    lengths: { short: "छोटी", medium: "मध्यम", long: "लंबी" },
    sourceNote: "पाठ बहाई संदर्भ पुस्तकालय से:",
    englishNote: "पाठ अंग्रेज़ी में दिखाए गए हैं।",
    prevDay: "पिछला दिन",
    nextDay: "अगला दिन",
    today: "आज",
    bookmark: "सहेजें",
    removeBookmark: "सहेजे गए से हटाएँ",
    share: "साझा करें",
    listen: "सुनें",
    stopListening: "रोकें",
    smallerText: "छोटा पाठ",
    largerText: "बड़ा पाठ",
    saved: "सहेजे गए",
    savedEmpty: "अभी कुछ सहेजा नहीं गया है। किसी उद्धरण या प्रार्थना के कुछ शब्द चुनें, या कार्ड पर बुकमार्क दबाएँ।",
    remove: "हटाएँ",
    shareTitle: "यह अंश साझा करें",
    shareImage: "चित्र साझा करें",
    shareVideo: "वीडियो साझा करें",
    preparing: "तैयार हो रहा है…",
    close: "बंद करें",
    tips: "सुझाव",
    tipsTitle: "Daily का उपयोग कैसे करें",
    tipSelect: "उद्धरण या प्रार्थना के किसी भी शब्द को चुनें और केवल वही भाग सहेजें या साझा करें।",
    tipShare: "किसी अंश को चित्र या छोटे वीडियो के रूप में भेजने के लिए साझा करें पर टैप करें।",
    tipSave: "किसी अंश को रखने के लिए बुकमार्क पर टैप करें। वह आपको सहेजे गए में मिलेगा।",
    tipListen: "किसी अंश को सुनने के लिए सुनें पर टैप करें।",
    tipBrowse: "अन्य दिन पढ़ने के लिए तारीख़ के पास के तीरों का, और पाठ का आकार बदलने के लिए A A का उपयोग करें।",
    tipSong: "जहाँ संगीत का चिह्न हो, उस पर टैप करके अंश को गाया हुआ सुनें।",
    playerLabel: "गीत यहाँ खोलें",
    songYoutube: "YouTube पर देखें",
    songSuggest: "गीत सुझाएँ",
    songSuggestSoon: "गीत सुझाने का फ़ॉर्म जल्द आ रहा है।",
    songSuggestBack: "Daily पर वापस",
  },

  /* Daily's next-Feast card: countdown, notepad, email drafts. */
  feastPrep: {
    // native review: new wording, leads into the Feast's name below it
    label: "अगले भोज में परामर्श के लिए विचार:",
    feastOf: "{name} का भोज",
    openCards: "इसके Feast Cards खोलें",
    notesPlaceholder: "समुदाय के लिए विचार, परामर्श के विषय, सुधार के तरीके…",
    assemblyLabel: "आपकी स्थानीय संस्था का ईमेल",
    emailIdeas: "स्थानीय संस्था को ईमेल करें",
    requestHost: "भोज की मेज़बानी का अनुरोध करें",
    privateNote: "आपके नोट्स इसी डिवाइस पर रहते हैं। बटन आपके अपने मेल ऐप में एक ड्राफ़्ट खोलते हैं; जब तक आप न भेजें, कुछ नहीं भेजा जाता।",
    ideasSubject: "{name} के भोज के लिए विचार",
    ideasIntro: "प्रिय मित्रो,\n\n{name} के भोज ({date}) के लिए कुछ विचार और परामर्श के विषय:",
    hostSubject: "{name} के भोज की मेज़बानी का अनुरोध",
    hostBody: "प्रिय मित्रो,\n\nमुझे {name} के भोज ({date}) की मेज़बानी करके प्रसन्नता होगी। कृपया बताएँ कि क्या यह सहायक होगा।\n\nसप्रेम अभिवादन सहित,",
  },

  /* v4 FR-41.2/41.4 — खंडों के बीच नेविगेशन। */
  nav: {
    home: 'होम',
    homeAria: 'होम — Lostland',
    sectionsAria: 'खंड',
    themeToggle: 'लाइट और डार्क मोड के बीच बदलें',
  },

  /* v4 FR-42..46 — Transcendental गणक (श्रद्धापूर्ण; counter-spec §5)। */
  counter: {
    frame: 'दैनिक महानतम नाम के लिए गणक।',
    targetLabel: 'पुनरावृत्तियाँ',
    quickAria: 'त्वरित चयन',
    dwellLabel: 'होल्ड समय',
    dwellValue: '{s} सेकंड',
    dwellTap: 'टैप',
    finishSoundLabel: 'समाप्ति पर ध्वनि',
    eachSoundBefore: 'हर',
    eachSoundAfter: 'स्मरण पर ध्वनि',
    eachSoundAfterOne: 'स्मरण पर ध्वनि',
    zLess: 'कम',
    zMore: 'अधिक',
    eachVibrateBefore: 'हर',
    eachVibrateAfter: 'स्मरण पर कंपन',
    eachVibrateAfterOne: 'स्मरण पर कंपन',
    hapticSub: 'जहाँ उपलब्ध हो',
    trackLabel: 'पार्श्व संगीत',
    trackSub: 'अभ्यास के दौरान शांत लूप',
    trackOff: 'बंद',
    trackVolLabel: 'संगीत की ध्वनि',
    micStart: 'माइक्रोफ़ोन से गिनती',
    micStop: 'माइक्रोफ़ोन बंद करें',
    micErr: 'माइक्रोफ़ोन उपलब्ध नहीं',
    micInfo:
      'ऑडियो कभी डिवाइस से बाहर नहीं भेजा जाता। गिनती का सारा विश्लेषण फ़ोन पर होता है और ध्यान समाप्त होने पर हटा दिया जाता है।',
    secCounting: 'गिनती',
    secSound: 'ध्वनि',
    micSensLabel: 'माइक्रोफ़ोन संवेदनशीलता',
    micSensQuiet: 'फुसफुसाहट',
    micSensLoud: 'ऊँची आवाज़',
    journalTitle: 'सत्र के नोट्स',
    journalPlaceholder: 'इस सत्र में क्या अनुभव हुआ?',
    journalRecord: 'नोट रिकॉर्ड करें',
    journalStop: 'रिकॉर्डिंग रोकें',
    journalDelete: 'रिकॉर्डिंग हटाएँ',
    reset: 'फिर से शुरू',
    more: 'और सेटिंग्स',
    instr: 'दबाकर रखें, छोड़ें — एक गिना जाएगा।',
    holdToCount: 'गिनने के लिए दबाए रखें',
    holding: 'दबाए रखें…',
    armed: 'गिनने के लिए छोड़ें',
    doneTitle: 'पूर्ण',
    doneSaid: '{t} बार कहा गया',
    glossLabel: 'अर्थ',
    gloss: 'ईश्वर सर्वाधिक महिमावान है',
    srCount: '{n} शेष',
    srMile: '{k} बार कहा गया',
    srDone: 'पूर्ण — {t} बार कहा गया',
  },

  /* गणक के नीचे अभ्यास का कैलेंडर ("Past")। */
  history: {
    sectionAria: 'अभ्यास का इतिहास',
    past: 'इतिहास',
    prevYear: 'पिछला वर्ष',
    prevMonth: 'पिछला महीना',
    nextMonth: 'अगला महीना',
    nextYear: 'अगला वर्ष',
    progress: '{reps}/{target}',
    completed: 'पूर्ण',
    notFinished: 'अधूरा',
    separator: ' · ',
    emptyHint: 'किसी दिन पर टैप करें। आपका दैनिक अभ्यास इसी डिवाइस पर सहेजा जाता है।',
    speechTitle: 'हर पुनरावृत्ति कहने का समय',
    pausesTitle: 'पुनरावृत्तियों के बीच विराम',
    gapsTitle: 'प्रति गिनती सेकंड',
    paceCaption: 'कुल {total} · औसत {avg} · अधिकतम {max}',
    seconds: '{s} सेकंड',
    minutesSeconds: '{m} मिनट {s} सेकंड',
    legendDone: 'पूर्ण',
    legendPartial: 'शुरू किया',
    legendHint: 'जितना लंबा, उतना अच्छा',
  },

  gallery: {
    tagline: 'एक कार्ड खींचिए। बातचीत जगाइए।',
    footer: 'उन्नीस-दिवसीय दावत के लिए बना · एक डेक चुनिए और खेलिए',
    gridAria: 'सभी डेक',
    langLabel: 'भाषा',
    chipsAria: 'श्रेणी के अनुसार डेक छाँटें',
  },

  /* FR-23 — श्रेणी लेबल: कार्ड-पट्टी और चिप्स दोनों का एक ही स्रोत। */
  categories: {
    all: 'सभी',
    Icebreakers: 'आइसब्रेकर',
    Discussion: 'चर्चा',
    'Party Games': 'पार्टी खेल',
    Knowledge: 'ज्ञान',
    Reflection: 'चिंतन',
  },

  /* v3 FR-32/35/36.1 — भोज संग्रह के लेबल (श्रद्धापूर्ण, बिना पाठ)। */
  feast: {
    collectionGame: 'खेल डेक',
    collectionFeasts: 'उन्नीस-दिवसीय भोज',
    chooseAria: 'एक संग्रह चुनें',
    word: 'भोज',
    byDate: 'आज की तिथि के अनुसार',
    thisFeast: 'यह भोज',
    nextFeast: 'अगला भोज',
  },

  play: {
    backToDecks: '← सभी डेक',
    cardCountOne: '1 कार्ड',
    cardCountOther: '{n} कार्ड',
    rankedByLabel: 'क्रमानुसार',
    howToPlayLabel: 'कैसे खेलें',
    modeGroupAria: 'खेल का ढंग',
    modeRandom: 'बेतरतीब',
    modeSorted: '{noun} के क्रम में',
    drawCard: 'कार्ड खींचिए',
    drawNext: 'अगला कार्ड',
    drawFinish: 'यह आख़िरी कार्ड था — समाप्त करें',
    remainingLine: '{total} में से {remaining} कार्ड बाकी',
    pileAria: '{deck} के कार्डों का डेक, {remaining} बाकी। एक कार्ड खींचिए।',
    chipLeft: '{total} में से {remaining} बाकी',
    drawToBegin: 'शुरू करने के लिए कार्ड खींचिए',
    deckEmpty: 'डेक खाली है',
    hintReveal: 'देखने के लिए कार्ड पर टैप कीजिए',
    hintBack: 'वापस पलटने के लिए कार्ड पर टैप कीजिए',
    hintTeach: 'कमरे के लिए बड़ा करने हेतु ⤢ दबाइए',
    nudge: 'यह आख़िरी कार्ड खोलना न भूलें!',
    cardAriaFaceDown: '{deck} का कार्ड, मुँह नीचे। देखने के लिए Enter दबाइए।',
    cardAriaFaceUp: '{deck} का कार्ड, मुँह ऊपर। वापस पलटने के लिए Enter दबाइए।',
    previous: '‹ पिछला',
    next: 'अगला ›',
    finish: 'समाप्त ›',
    prevCardAria: 'पिछला कार्ड',
    nextCardAria: 'अगला कार्ड',
    cardOf: '{n} में से कार्ड {k}',
    restoreNote: 'वहीं से आगे बढ़ रहे हैं जहाँ आप थे।',
  },

  slider: {
    ariaLabel: '{noun} के आधार पर किसी कार्ड पर जाइए',
    valueText: '{n} में से कार्ड {k} — {noun} {s}',
  },

  card: {
    scoreCorner: '{noun}: {n}',
    showAnswer: 'उत्तर देखें',
    answerEyebrow: 'उत्तर',
    enlargeAria: 'इस कार्ड को पूर्ण आकार में पढ़ें',
    enlargeLabel: 'बड़ा करें',
    coverAlt: '{deck} डेक का आवरण',
    cardNumber: 'क्रमांक {n}',
  },

  reading: {
    dialogAria: 'पढ़ने के आकार में कार्ड',
    closeAria: 'पठन दृश्य बंद करें',
  },

  end: {
    title: 'सारे कार्ड आ गए!',
    copy: 'सभी {n} कार्ड मेज़ पर आ चुके — बातचीत चलती रहे।',
    recapTitle: 'आज रात के कार्ड',
    shuffle: 'फेंटिए और फिर से शुरू कीजिए',
  },

  notFound: {
    eyebrow: '404 · डेक नहीं मिला',
    title: 'इस मेज़ पर ऐसा कोई डेक नहीं।',
    copy:
      'यह पता ऐसे डेक की ओर इशारा करता है जो आज की गड्डी में नहीं है। शायद ग़लत लिखा गया — या दावतों के बीच कहीं भटक गया।',
    cardPrompt: 'लगता है यह पन्ना मेज़ से कहीं चला गया है।',
    lostNoun: 'गुमशुदगी',
    /* v4: मुख्य बटन अब हब (ऐप का होम) पर ले जाता है। */
    backHome: '← होम पर लौटें',
  },
};
