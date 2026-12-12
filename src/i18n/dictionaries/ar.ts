/**
 * Feast Cards — Arabic UI dictionary (FR-21.2, second RTL locale).
 * Register: warm Modern Standard Arabic, polite and region-neutral.
 * Digits are NOT typed here — templates receive Eastern Arabic numerals
 * (١٢٣) from Intl.NumberFormat('ar') at fill time (FR-17.6/21.4). Arrows in
 * back links point toward inline-start (visually RIGHT in RTL), hence «→»,
 * exactly as the Persian dictionary proved. The ‹ › glyphs are
 * bidi-mirrored by the browser automatically. Layout mirrors via the v1
 * logical-property layer — this file needs NO direction markup (FR-21.4).
 * No scripture appears in chrome (sacred-content policy untouched here).
 */
import type { Dictionary } from '@/i18n/types';

export const ar: Dictionary = {
  meta: {
    title: 'Lostland',
    description:
      'اسحب بطاقة. أشعل حوارًا. مجموعات من بطاقات الأسئلة تجعل ضيافة التسعة عشر يومًا أكثر بهجة.',
    deckTitle: '{deck} — Feast Cards',
    notFoundTitle: 'المجموعة غير موجودة — Feast Cards',
    transcendentalTitle: 'Meditation — Lostland',
    dailyTitle: 'Daily — Lostland',
    savedTitle: "المحفوظات — Lostland",
  },

  /* v4 FR-41.1 — واجهة الأقسام (أسماء الأقسام ثابتة في كل اللغات). */
  hub: {
    welcome: "ثلاث غرف، وبيتٌ هادئ واحد. اختر من أين تبدأ.",
    ffTitle: 'Feast Cards',
    ffDesc: 'مجموعات بطاقات لإثراء الحوار في الضيافة.',
    ffEnter: 'افتح المجموعات',
    trKicker: 'عونٌ للذكر',
    trTitle: 'Meditation',
    trDesc: 'عُدَّ الخمس والتسعين يوميًّا، على مهلٍ وتأمّل.',
    trEnter: 'افتح العدّاد',
    dyTitle: 'Daily',
    dyDesc: "اقتباس ودعاء لكل يوم من أيام السنة البهائية.",
    dyEnter: "افتح صفحة اليوم",
  },

  /* Daily — today's quote and prayer. */
  daily: {
    quoteLabel: "اقتباس",
    prayerLabel: "دعاء",
    loading: "جارٍ تحديد تاريخ اليوم…",
    unavailable: "تعذّر تحميل نصوص اليوم.",
    excerpt: "مقتطف",
    sourceLabel: "المصدر",
    lengthLabel: "طول الدعاء",
    lengths: { short: "قصير", medium: "متوسط", long: "طويل" },
    sourceNote: "النصوص من المكتبة المرجعية البهائية:",
    englishNote: "تُعرض النصوص باللغة الإنجليزية.",
    prevDay: "اليوم السابق",
    nextDay: "اليوم التالي",
    today: "اليوم",
    bookmark: "حفظ",
    removeBookmark: "إزالة من المحفوظات",
    share: "مشاركة",
    listen: "استماع",
    stopListening: "إيقاف",
    smallerText: "نص أصغر",
    largerText: "نص أكبر",
    saved: "المحفوظات",
    savedEmpty: "لا يوجد شيء محفوظ بعد. حدِّد بعض الكلمات من اقتباس أو دعاء، أو اضغط على الإشارة المرجعية في البطاقة.",
    remove: "إزالة",
    shareTitle: "مشاركة هذا النص",
    shareImage: "مشاركة صورة",
    shareVideo: "مشاركة فيديو",
    preparing: "جارٍ التحضير…",
    close: "إغلاق",
    tips: "إرشادات",
    tipsTitle: "كيفية استخدام Daily",
    tipSelect: "حدِّد أي كلمات من الاقتباس أو المناجاة لحفظ ذلك الجزء أو مشاركته فقط.",
    tipShare: "اضغط على «مشاركة» لإرسال نصٍّ كصورة أو فيديو قصير.",
    tipSave: "اضغط على الإشارة المرجعية للاحتفاظ بنصٍّ. ستجده في المحفوظات.",
    tipListen: "اضغط على «استماع» لسماع النص مقروءًا.",
    tipBrowse: "استخدم السهمين بجانب التاريخ لقراءة أيام أخرى، و A A لتغيير حجم النص.",
    tipSong: "اضغط على رمز النغمة، حيثما وُجد، للاستماع إلى النص مُنشَدًا.",
    playerLabel: "فتح الأناشيد في",
    songYoutube: "المشاهدة على يوتيوب",
    songSuggest: "اقتراح أنشودة",
    songSuggestSoon: "سيتوفر قريبًا نموذج لاقتراح الأناشيد.",
    songSuggestBack: "العودة إلى Daily",
  },

  /* Daily's next-Feast card: countdown, notepad, email drafts. */
  feastPrep: {
    label: "الضيافة القادمة",
    feastOf: "ضيافة {name}",
    eveNote: "يبدأ اليوم البهائي عند غروب الشمس، ولذلك يمكن أن تُقام الضيافة منذ مساء اليوم السابق.",
    openCards: "افتح بطاقات هذه الضيافة",
    notesLabel: "أفكار للمشورة في الضيافة القادمة",
    notesPlaceholder: "أفكار للجامعة، مواضيع للمشورة، سبل للتحسين…",
    assemblyLabel: "البريد الإلكتروني لمؤسستكم المحلية",
    emailIdeas: "إرسال إلى المؤسسة المحلية",
    requestHost: "طلب استضافة الضيافة",
    privateNote: "تبقى ملاحظاتك على هذا الجهاز فقط. يفتح الزرّان مسودة في تطبيق البريد الخاص بك؛ لا يُرسل شيء حتى ترسله أنت.",
    ideasSubject: "أفكار لضيافة {name}",
    ideasIntro: "الأحباء الأعزاء،\n\nهذه بعض الأفكار ومواضيع المشورة لضيافة {name} ({date}):",
    hostSubject: "طلب استضافة ضيافة {name}",
    hostBody: "الأحباء الأعزاء،\n\nيسعدني أن أستضيف ضيافة {name} ({date}). أرجو إعلامي إن كان ذلك مفيدًا.\n\nمع أطيب التحيات،",
  },

  /* v4 FR-41.2/41.4 — التنقّل بين الأقسام. */
  nav: {
    home: 'الرئيسية',
    homeAria: 'الرئيسية — Lostland',
    sectionsAria: 'الأقسام',
    themeToggle: 'التبديل بين الوضع الفاتح والداكن',
  },

  /* v4 FR-42..46 — عدّاد Transcendental (بكل توقير؛ counter-spec §5). */
  counter: {
    frame: 'عدّادٌ للذكر اليومي بالاسم الأعظم.',
    targetLabel: 'عدد التكرارات',
    quickAria: 'ضبط سريع',
    dwellLabel: 'مدة الضغط',
    dwellValue: '{s} ثانية',
    dwellTap: 'انقر',
    finishSoundLabel: 'صوت عند الانتهاء',
    eachSoundBefore: 'صوت كل',
    eachSoundAfter: 'تكرار',
    eachSoundAfterOne: 'تكرار',
    zLess: 'أقل',
    zMore: 'أكثر',
    hapticLabel: 'الاهتزاز',
    hapticSub: 'حيثما يتوفر',
    trackLabel: 'موسيقى خلفية',
    trackSub: 'حلقة هادئة أثناء الذكر',
    trackOff: 'إيقاف',
    trackVolLabel: 'مستوى الصوت',
    micStart: 'العدّ بالميكروفون',
    micStop: 'إيقاف الميكروفون',
    micErr: 'الميكروفون غير متاح',
    micInfo:
      'الصوت لا يغادر الجهاز أبدًا. يجري تحليل العدّ كاملًا على الهاتف ويُحذف عند انتهاء التأمل.',
    secCounting: 'العدّ',
    secSound: 'الصوت',
    micSensLabel: 'حساسية الميكروفون',
    micSensQuiet: 'همس',
    micSensLoud: 'بصوت عالٍ',
    journalTitle: 'ملاحظات الجلسة',
    journalPlaceholder: 'ما الذي خطر في هذه الجلسة؟',
    journalRecord: 'تسجيل ملاحظة',
    journalStop: 'إيقاف التسجيل',
    journalDelete: 'حذف التسجيل',
    reset: 'إعادة البدء',
    more: 'إعدادات إضافية',
    instr: 'اضغط مع الاستمرار، ثم ارفع إصبعك ليُحتسب واحد.',
    holdToCount: 'اضغط باستمرار للعدّ',
    holding: 'استمرّ في الضغط…',
    armed: 'ارفع للعدّ',
    doneTitle: 'اكتمل',
    doneSaid: '{t} قيلت',
    glossLabel: 'المعنى',
    gloss: 'الله هو الأبهى',
    srCount: '{n} متبقٍّ',
    srMile: '{k} قيلت',
    srDone: 'اكتمل — {t} قيلت',
  },

  gallery: {
    tagline: 'اسحب بطاقة. أشعل حوارًا.',
    footer: 'صُنع لضيافة التسعة عشر يومًا · اختر مجموعة والعب',
    gridAria: 'كل المجموعات',
    langLabel: 'اللغة',
    chipsAria: 'تصفية المجموعات حسب الفئة',
  },

  /* FR-23 — تسميات الفئات: مصدر واحد لسطر الفئة وللأزرار معًا. */
  categories: {
    all: 'الكل',
    Icebreakers: 'كاسرات الجمود',
    Discussion: 'نقاش',
    'Party Games': 'ألعاب جماعية',
    Knowledge: 'معرفة',
    Reflection: 'تأمل',
  },

  /* v3 FR-32/35/36.1 — عناصر مجموعة الضيافات (بأسلوب موقّر، دون نصوص). */
  feast: {
    collectionGame: 'مجموعات اللعب',
    collectionFeasts: 'ضيافات التسعة عشر يوماً',
    chooseAria: 'اختر مجموعة',
    word: 'ضيافة',
    byDate: 'حسب تاريخ اليوم',
    thisFeast: 'الضيافة الحالية',
    nextFeast: 'الضيافة القادمة',
  },

  play: {
    backToDecks: '→ كل المجموعات',
    cardCountOne: 'بطاقة واحدة',
    cardCountOther: '{n} بطاقة',
    rankedByLabel: 'مرتبة حسب',
    howToPlayLabel: 'طريقة اللعب',
    modeGroupAria: 'نمط اللعب',
    modeRandom: 'سحب عشوائي',
    modeSorted: 'مرتبة حسب {noun}',
    drawCard: 'اسحب بطاقة',
    drawNext: 'البطاقة التالية',
    drawFinish: 'كانت هذه آخر بطاقة — إنهاء',
    remainingLine: 'بقيت {remaining} من {total} بطاقة',
    pileAria: 'مجموعة بطاقات {deck}؛ بقيت {remaining}. اسحب بطاقة.',
    chipLeft: 'بقي {remaining} من {total}',
    drawToBegin: 'اسحب بطاقة للبدء',
    deckEmpty: 'المجموعة فارغة',
    hintReveal: 'انقر البطاقة لكشفها',
    hintBack: 'انقر البطاقة لقلبها من جديد',
    hintTeach: 'اضغط ⤢ للتكبير أمام الجميع',
    nudge: 'لا تنسَ كشف هذه الأخيرة!',
    cardAriaFaceDown: 'بطاقة {deck}، وجهها للأسفل. اضغط Enter لكشفها.',
    cardAriaFaceUp: 'بطاقة {deck}، وجهها للأعلى. اضغط Enter لقلبها من جديد.',
    previous: '‹ السابقة',
    next: 'التالية ›',
    finish: 'إنهاء ›',
    prevCardAria: 'البطاقة السابقة',
    nextCardAria: 'البطاقة التالية',
    cardOf: 'البطاقة {k} من {n}',
    restoreNote: 'نكمل من حيث توقفت.',
  },

  slider: {
    ariaLabel: 'الانتقال إلى بطاقة حسب {noun}',
    valueText: 'البطاقة {k} من {n} — {noun} {s}',
  },

  card: {
    scoreCorner: '{noun}: {n}',
    showAnswer: 'أظهر الإجابة',
    answerEyebrow: 'الإجابة',
    enlargeAria: 'اقرأ هذه البطاقة بالحجم الكامل',
    enlargeLabel: 'كبّرها',
    coverAlt: 'غلاف مجموعة {deck}',
  },

  reading: {
    dialogAria: 'البطاقة بحجم القراءة',
    closeAria: 'إغلاق عرض القراءة',
  },

  end: {
    title: 'انكشفت كل البطاقات!',
    copy: 'كل البطاقات الـ{n} وصلت إلى الطاولة — وليستمر الحوار.',
    recapTitle: 'بطاقات هذه الليلة',
    shuffle: 'اخلط وابدأ من جديد',
  },

  notFound: {
    eyebrow: '404 · المجموعة غير موجودة',
    title: 'لا مجموعة كهذه على هذه الطاولة.',
    copy:
      'يشير هذا العنوان إلى مجموعة ليست في رزمة الليلة. ربما كُتب خطأً — أو تاهت بين الضيافات.',
    cardPrompt: 'يبدو أن هذه الصفحة غادرت الطاولة.',
    lostNoun: 'ضياع',
    /* v4: الزر الرئيسي يقود الآن إلى الواجهة (بيت التطبيق). */
    backHome: '→ العودة إلى الرئيسية',
  },

  /* «تنزيل الشيفرة المصدرية»: السطر أسفل كل صفحة، وصفحته. */
  source: {
    footerLink: "تنزيل الشيفرة المصدرية",
    metaTitle: "الشيفرة المصدرية — Lostland",
    metaDescription: "Lostland مجاني ومفتوح المصدر. نزّل شيفرته من GitHub واستضف نسختك الخاصة.",
    title: "تنزيل الشيفرة المصدرية",
    intro: "Lostland مجاني ومفتوح المصدر. يمكن لأي شخص تنزيل شيفرته وتعديلها واستضافة نسخته الخاصة.",
    github: "فتح في GitHub",
    zip: "تنزيل ملف ZIP",
    hostTitle: "استضف نسختك الخاصة",
    stepNeed: "ثبّت {node} أو إصدارًا أحدث، ويأتي معه npm.",
    stepInstall: "فكّ ضغط ملف ZIP، وافتح الطرفية في مجلد الشيفرة، وثبّت الحزم التي تحتاجها:",
    stepRun: "ابنِ الموقع وشغّله:",
    stepOpen: "ثم افتح {url} في متصفحك.",
    stepDeploy: "لنشره على الإنترنت، أنشئ نسخة متفرعة (fork) من المستودع على GitHub واستوردها في Vercel، أو استخدم أي خدمة استضافة تشغّل Next.js. لا حاجة إلى قاعدة بيانات أو مفاتيح سرية.",
    licenseTitle: "ما تسمح به الرخصة",
    licenseAllows: "الشيفرة منشورة بموجب رخصة جنو العمومية أفيرو (AGPL-3.0). يمكنك استخدامها ودراستها وتعديلها ومشاركتها واستضافة نسختك الخاصة.",
    licenseShare: "إذا استضفت نسخة معدّلة، فعليك أن تتيح شيفرتها المصدرية، مع تعديلاتك، لكل من يستخدمها، بموجب الرخصة نفسها.",
    licenseExcept: "النصوص البهائية والأصوات الخلفية ليست مشمولة بهذه الرخصة، ولها شروطها الخاصة.",
    licenseLink: "اقرأ الرخصة",
    textsTitle: "النصوص البهائية",
    textsBody: "الآثار والأدعية ليست ملكًا لـ Lostland، ولا يدّعي Lostland أي حق فيها. وهي تبقى خاضعة لشروط ناشريها. وتسمح المكتبة المرجعية البهائية باستخدامها لأغراض غير تجارية مع ذكر هذه العبارة:",
    textsKeep: "إذا استضفت نسخة، فأبقِ هذه العبارة مع النصوص، واستأذن الناشر قبل أي استخدام تجاري. ويذكر ملف README مصادر الأصوات الخلفية وتراخيصها.",
  },
};
