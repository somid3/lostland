/**
 * Feast Cards — Persian UI dictionary (FR-17.1/17.4, RTL proof locale).
 * Register: polite plural (شما), warm, never slangy (localization-plan §4.5).
 * Digits are NOT typed here — templates receive Persian numerals from
 * Intl.NumberFormat at fill time (FR-17.6). Arrows in back links point
 * toward inline-start (visually RIGHT in RTL), hence «→». The ‹ › glyphs
 * are bidi-mirrored by the browser automatically.
 * No scripture appears in chrome (sacred-content policy untouched here).
 */
import type { Dictionary } from '@/i18n/types';

export const fa: Dictionary = {
  meta: {
    title: 'Lostland',
    description:
      'کارتی بردارید؛ گفت‌وگویی آغاز کنید. دسته‌های کارت برای شادتر شدن ضیافت نوزده‌روزه.',
    deckTitle: '{deck} — Feast Cards',
    notFoundTitle: 'دسته پیدا نشد — Feast Cards',
    transcendentalTitle: 'Meditation — Lostland',
    dailyTitle: 'Daily — Lostland',
    savedTitle: "ذخیره‌ها — Lostland",
  },

  /* v4 FR-41.1 — هاب بخش‌ها (نام بخش‌ها در همهٔ زبان‌ها ثابت است). */
  hub: {
    welcome: "سه بخش، یک خانهٔ آرام. از کجا آغاز می‌کنید؟",
    ffTitle: 'Feast Cards',
    ffDesc: 'دسته‌های کارت برای گفت‌وگو در ضیافت.',
    ffEnter: 'باز کردن دسته‌ها',
    trKicker: 'یاریگر نیایش',
    trTitle: 'Meditation',
    trDesc: 'شمارش ۹۵ ذکر روزانهٔ اسم اعظم، با درنگ.',
    trEnter: 'باز کردن شمارگر',
    dyTitle: 'Daily',
    dyDesc: "یک بیان و یک مناجات برای هر روز از سال بهائی.",
    dyEnter: "باز کردن صفحهٔ امروز",
  },

  /* Daily — today's quote and prayer. */
  daily: {
    quoteLabel: "بیان",
    prayerLabel: "مناجات",
    loading: "در حال یافتن تاریخ امروز…",
    unavailable: "متن‌های امروز بارگذاری نشد.",
    excerpt: "گزیده",
    sourceLabel: "منبع",
    lengthLabel: "طول مناجات",
    lengths: { short: "کوتاه", medium: "متوسط", long: "بلند" },
    sourceNote: "متن‌ها از کتابخانهٔ مرجع بهائی:",
    englishNote: "متن‌ها به زبان انگلیسی نمایش داده می‌شوند.",
    prevDay: "روز قبل",
    nextDay: "روز بعد",
    today: "امروز",
    bookmark: "ذخیره",
    removeBookmark: "حذف از ذخیره‌ها",
    share: "هم‌رسانی",
    listen: "گوش دادن",
    stopListening: "توقف",
    smallerText: "متن کوچک‌تر",
    largerText: "متن بزرگ‌تر",
    saved: "ذخیره‌ها",
    savedEmpty: "هنوز چیزی ذخیره نشده است. بخشی از یک بیان یا مناجات را انتخاب کنید، یا نشانک روی کارت را لمس کنید.",
    remove: "حذف",
    shareTitle: "هم‌رسانی این متن",
    shareImage: "هم‌رسانی تصویر",
    shareVideo: "هم‌رسانی ویدیو",
    preparing: "در حال آماده‌سازی…",
    close: "بستن",
    tips: "راهنما",
    tipsTitle: "راهنمای استفاده از Daily",
    tipSelect: "هر بخشی از نقل‌قول یا مناجات را انتخاب کنید تا فقط همان بخش را ذخیره یا هم‌رسانی کنید.",
    tipShare: "برای فرستادن یک متن به‌صورت تصویر یا ویدیوی کوتاه، دکمهٔ هم‌رسانی را بزنید.",
    tipSave: "برای نگه‌داشتن یک متن، نشانک را بزنید. آن را در بخش ذخیره‌شده‌ها پیدا می‌کنید.",
    tipListen: "برای شنیدن متن با صدای بلند، دکمهٔ گوش دادن را بزنید.",
    tipBrowse: "با پیکان‌های کنار تاریخ روزهای دیگر را بخوانید و با A A اندازهٔ متن را تغییر دهید.",
    tipSong: "هر جا نت موسیقی دیدید، آن را بزنید تا متن را به‌صورت آواز بشنوید.",
    playerLabel: "باز کردن آهنگ‌ها در",
    songYoutube: "تماشا در یوتیوب",
    songSuggest: "پیشنهاد آهنگ",
    songSuggestSoon: "فرم پیشنهاد آهنگ به‌زودی آماده می‌شود.",
    songSuggestBack: "بازگشت به Daily",
  },

  /* Daily's next-Feast card: countdown, notepad, email drafts. */
  feastPrep: {
    label: "ضیافت بعدی",
    feastOf: "ضیافت {name}",
    eveNote: "روز بهائی از غروب آفتاب آغاز می‌شود؛ بنابراین ضیافت می‌تواند از شامگاه روز پیش برگزار شود.",
    openCards: "باز کردن کارت‌های این ضیافت",
    notesLabel: "ایده‌هایی برای مشورت در ضیافت بعدی",
    notesPlaceholder: "ایده‌هایی برای جامعه، موضوع‌هایی برای مشورت، راه‌هایی برای بهتر شدن…",
    assemblyLabel: "ایمیل مؤسسهٔ محلی شما",
    emailIdeas: "ارسال به مؤسسهٔ محلی",
    requestHost: "درخواست میزبانی ضیافت",
    privateNote: "یادداشت‌های شما فقط روی همین دستگاه می‌ماند. دکمه‌ها پیش‌نویسی را در برنامهٔ ایمیل خودتان باز می‌کنند؛ تا خودتان نفرستید چیزی ارسال نمی‌شود.",
    ideasSubject: "ایده‌هایی برای ضیافت {name}",
    ideasIntro: "دوستان عزیز،\n\nچند ایده و موضوع مشورت برای ضیافت {name} ({date}):",
    hostSubject: "درخواست میزبانی ضیافت {name}",
    hostBody: "دوستان عزیز،\n\nخوشحال می‌شوم میزبان ضیافت {name} ({date}) باشم. لطفاً بفرمایید آیا این کمکی خواهد بود.\n\nبا تحیات محبت‌آمیز،",
  },

  /* v4 FR-41.2/41.4 — پیمایش میان بخش‌ها. */
  nav: {
    home: 'خانه',
    homeAria: 'خانه — Lostland',
    sectionsAria: 'بخش‌ها',
    themeToggle: 'جابه‌جایی بین حالت روشن و تیره',
  },

  /* v4 FR-42..46 — شمارگر Transcendental (با احترام؛ counter-spec §5). */
  counter: {
    frame: 'شمارگری برای ذکر روزانهٔ اسم اعظم.',
    targetLabel: 'تعداد تکرار',
    quickAria: 'انتخاب سریع',
    dwellLabel: 'زمان نگه‌داشتن',
    dwellValue: '{s} ثانیه',
    dwellTap: 'ضربه',
    finishSoundLabel: 'صدا در پایان',
    eachSoundBefore: 'صدا پس از هر',
    eachSoundAfter: 'تکرار',
    eachSoundAfterOne: 'تکرار',
    zLess: 'کمتر',
    zMore: 'بیشتر',
    hapticLabel: 'لرزش',
    hapticSub: 'در دستگاه‌های پشتیبان',
    trackLabel: 'موسیقی پس‌زمینه',
    trackSub: 'حلقه‌ای آرام هنگام ذکر',
    trackOff: 'خاموش',
    trackVolLabel: 'بلندی موسیقی',
    micStart: 'شمارش با میکروفون',
    micStop: 'توقف میکروفون',
    micErr: 'میکروفون در دسترس نیست',
    micInfo:
      'صدا هرگز از دستگاه خارج نمی‌شود. تمام تحلیل شمارش روی گوشی انجام می‌شود و با پایان ذکر حذف می‌گردد.',
    secCounting: 'شمارش',
    secSound: 'صدا',
    micSensLabel: 'حساسیت میکروفون',
    micSensQuiet: 'زمزمه',
    micSensLoud: 'با صدای بلند',
    journalTitle: 'یادداشت‌های جلسه',
    journalPlaceholder: 'در این جلسه چه گذشت؟',
    journalRecord: 'ضبط یادداشت',
    journalStop: 'توقف ضبط',
    journalDelete: 'حذف ضبط',
    reset: 'شروع دوباره',
    more: 'تنظیمات بیشتر',
    instr: 'فشار دهید و نگه دارید؛ رها کنید تا یک شمرده شود.',
    holdToCount: 'برای شمردن نگه دارید',
    holding: 'نگه دارید…',
    armed: 'برای شمردن رها کنید',
    doneTitle: 'کامل شد',
    doneSaid: '{t} گفته شد',
    glossLabel: 'معنا',
    gloss: 'خداوند، اَبهیٰ‌ترین است',
    srCount: '{n} باقی‌مانده',
    srMile: '{k} گفته شد',
    srDone: 'کامل شد — {t} گفته شد',
  },

  gallery: {
    tagline: 'کارتی بردارید؛ گفت‌وگویی آغاز کنید.',
    footer: 'ساخته‌شده برای ضیافت نوزده‌روزه · دسته‌ای برگزینید و بازی کنید',
    gridAria: 'همهٔ دسته‌ها',
    langLabel: 'زبان',
    chipsAria: 'پالایش دسته‌ها بر اساس گروه',
  },

  /* FR-23 — برچسب گروه‌ها: یک منبع برای سرنویس کاشی‌ها و چیپ‌ها. */
  categories: {
    all: 'همه',
    Icebreakers: 'یخ‌شکن',
    Discussion: 'گفت‌وگو',
    'Party Games': 'بازی‌های گروهی',
    Knowledge: 'دانستنی‌ها',
    Reflection: 'تأمل',
  },

  /* v3 FR-32/35/36.1 — عناصر مجموعهٔ ضیافت‌ها (محترمانه، بدون نصوص). */
  feast: {
    collectionGame: 'دسته‌های بازی',
    collectionFeasts: 'ضیافت‌های نوزده‌روزه',
    chooseAria: 'یک مجموعه را انتخاب کنید',
    word: 'ضیافت',
    byDate: 'بر اساس تاریخ امروز',
    thisFeast: 'ضیافت کنونی',
    nextFeast: 'ضیافت بعدی',
  },

  play: {
    backToDecks: '→ همهٔ دسته‌ها',
    cardCountOne: '۱ کارت',
    cardCountOther: '{n} کارت',
    rankedByLabel: 'مرتب‌شده بر اساس',
    howToPlayLabel: 'شیوهٔ بازی',
    modeGroupAria: 'حالت بازی',
    modeRandom: 'برداشت تصادفی',
    modeSorted: 'مرتب بر اساس {noun}',
    drawCard: 'برداشتن کارت',
    drawNext: 'کارت بعدی',
    drawFinish: 'این آخرین کارت بود — پایان',
    remainingLine: '{remaining} از {total} کارت باقی مانده',
    pileAria: 'دستهٔ کارت‌های {deck}؛ {remaining} کارت باقی مانده. کارتی بردارید.',
    chipLeft: '{remaining} از {total} باقی',
    drawToBegin: 'برای شروع، کارتی بردارید',
    deckEmpty: 'دسته خالی است',
    hintReveal: 'برای دیدن، روی کارت بزنید',
    hintBack: 'برای برگرداندن، روی کارت بزنید',
    hintTeach: 'برای بزرگ‌نمایی روی ⤢ بزنید',
    nudge: 'این آخرین کارت را هم رو کنید!',
    cardAriaFaceDown: 'کارت {deck}، رو به پایین. برای دیدن، Enter را بزنید.',
    cardAriaFaceUp: 'کارت {deck}، رو به بالا. برای برگرداندن، Enter را بزنید.',
    previous: '‹ قبلی',
    next: 'بعدی ›',
    finish: 'پایان ›',
    prevCardAria: 'کارت قبلی',
    nextCardAria: 'کارت بعدی',
    cardOf: 'کارت {k} از {n}',
    restoreNote: 'از همان‌جا که بودید ادامه می‌دهیم.',
  },

  slider: {
    ariaLabel: 'پرش به کارتی بر اساس {noun}',
    valueText: 'کارت {k} از {n} — {noun} {s}',
  },

  card: {
    scoreCorner: '{noun}: {n}',
    showAnswer: 'نمایش پاسخ',
    answerEyebrow: 'پاسخ',
    enlargeAria: 'خواندن کارت در اندازهٔ بزرگ',
    enlargeLabel: 'بزرگش کن',
    coverAlt: 'جلد دستهٔ {deck}',
  },

  reading: {
    dialogAria: 'کارت در اندازهٔ خواندن',
    closeAria: 'بستن نمای خواندن',
  },

  end: {
    title: 'همهٔ کارت‌ها رو شدند!',
    copy: 'هر {n} کارت روی میز آمد — گفت‌وگو ادامه دارد.',
    recapTitle: 'کارت‌های امشب',
    shuffle: 'بُر بزنید و از نو',
  },

  notFound: {
    eyebrow: '۴۰۴ · دسته پیدا نشد',
    title: 'چنین دسته‌ای روی این میز نیست.',
    copy:
      'این نشانی به دسته‌ای اشاره می‌کند که در بساط امشب نیست. شاید اشتباه نوشته شده — یا میان ضیافت‌ها گم شده است.',
    cardPrompt: 'انگار این صفحه از روی میز جایی رفته است.',
    lostNoun: 'گمشدگی',
    /* v4: دکمهٔ اصلی اکنون به هاب (خانهٔ برنامه) می‌رود. */
    backHome: '→ بازگشت به خانه',
  },

  /* «دانلود کد منبع»: خط پایین هر صفحه، و صفحهٔ خودش. */
  source: {
    footerLink: "دانلود کد منبع",
    metaTitle: "کد منبع — Lostland",
    metaDescription: "Lostland رایگان و متن‌باز است. کد آن را از GitHub دانلود کنید و نسخهٔ خودتان را میزبانی کنید.",
    title: "دانلود کد منبع",
    intro: "Lostland رایگان و متن‌باز است. هر کسی می‌تواند کد آن را دانلود کند، تغییرش دهد و نسخهٔ خودش را میزبانی کند.",
    github: "باز کردن در GitHub",
    zip: "دانلود ZIP",
    hostTitle: "نسخهٔ خودتان را میزبانی کنید",
    stepNeed: "{node} یا نسخه‌ای جدیدتر را نصب کنید. npm همراه آن نصب می‌شود.",
    stepInstall: "فایل ZIP را از حالت فشرده خارج کنید، در پوشهٔ کد ترمینالی باز کنید و بسته‌های لازم را نصب کنید:",
    stepRun: "سایت را بسازید و اجرا کنید:",
    stepOpen: "سپس {url} را در مرورگر باز کنید.",
    stepDeploy: "برای انتشار در اینترنت، مخزن را در GitHub فورک کنید و فورک خود را در Vercel وارد کنید، یا از هر سرویس میزبانی که Next.js را اجرا می‌کند استفاده کنید. به پایگاه داده یا کلید مخفی نیازی نیست.",
    licenseTitle: "این مجوز چه اجازه‌ای می‌دهد",
    licenseAllows: "کد تحت «مجوز عمومی همگانی افرو گنو» (AGPL-3.0) منتشر شده است. می‌توانید از آن استفاده کنید، آن را مطالعه کنید، تغییرش دهید، با دیگران به اشتراک بگذارید و نسخهٔ خودتان را میزبانی کنید.",
    licenseShare: "اگر نسخهٔ تغییریافته‌ای را میزبانی کنید، باید کد منبع آن را همراه با تغییراتتان و تحت همین مجوز در اختیار همهٔ کاربرانش بگذارید.",
    licenseExcept: "متون بهائی و صداهای پس‌زمینه تحت این مجوز نیستند و شرایط خودشان را دارند.",
    licenseLink: "خواندن متن مجوز",
    textsTitle: "متون بهائی",
    textsBody: "آثار و مناجات‌ها از آنِ Lostland نیستند و Lostland هیچ حقی بر آن‌ها ادعا نمی‌کند. این متون تابع شرایط ناشرانشان هستند. کتابخانهٔ مرجع بهائی استفادهٔ غیرتجاری از آن‌ها را با ذکر این عبارت مجاز می‌داند:",
    textsKeep: "اگر نسخه‌ای را میزبانی می‌کنید، این عبارت را همراه متون نگه دارید و پیش از هر استفادهٔ تجاری از ناشر اجازه بگیرید. منابع صداهای پس‌زمینه در فایل README آمده است.",
  },
};
