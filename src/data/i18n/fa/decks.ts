/**
 * Feast Cards — Persian deck metadata (FR-17.4, localization-plan.md §3.2/§5).
 *
 * name / description / scoreNoun / howToPlay for all 20 decks, RTL locale.
 * Register: polite plural (شما), warm, never slangy (localization-plan §4.5).
 * Score nouns are the playful renderings from localization-plan §5. Sacred
 * names use standard Persian orthography with the customary honorific for the
 * central Figures — «حضرت بهاءالله» (localization-plan §4.4). No scripture
 * appears in deck metadata. deckId keys are locale-invariant; missing fields
 * fall back to English.
 */
import type { DeckTranslation } from '@/lib/types';

export const faDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: 'حلقهٔ خوش‌آمد',
    description: 'پرسش‌های ساده برای تازه‌واردان و دوستان قدیمی',
    scoreNoun: 'عمق',
  },
  'what-would-you-do': {
    name: 'تو چه می‌کنی؟',
    description: 'معماهای فرضی برای برانگیختن گفت‌وگوی پرشور',
    scoreNoun: 'جسارت',
  },
  'would-you-rather': {
    name: 'کدام را ترجیح می‌دهی؟',
    description: 'دو گزینه، یک انتخاب، بحثی دوستانه و بی‌پایان',
    scoreNoun: 'سختی',
  },
  'hot-seat': {
    name: 'صندلی داغ',
    description: 'پرسش‌های شخصی که فضا را گرم می‌کنند',
    scoreNoun: 'تندی',
  },
  'story-harvest': {
    name: 'خرمن خاطره‌ها',
    description: 'خاطره‌ها و داستان‌های زندگی‌ات را بازگو کن',
    scoreNoun: 'صمیمیت',
  },
  'gratitude-garden': {
    name: 'باغ سپاسگزاری',
    description: 'نکته‌هایی برای دیدن و گفتن نعمت‌های هر روز',
    scoreNoun: 'گرما',
  },
  'virtue-charades': {
    name: 'پانتومیم فضائل',
    description: 'فضیلت‌ها را نمایش بده تا دوستان زود حدس بزنند',
    scoreNoun: 'چالش',
    howToPlay:
      'کارتی بردار و فضیلت را ۶۰ ثانیه بی‌صدا بازی کن تا همه حدس بزنند.',
  },
  'draw-that': {
    name: 'آن را بکش!',
    description: 'سرنخ را بکش تا تیمت حدس بزند',
    scoreNoun: 'دشواری',
    howToPlay: 'سرنخ را در ۹۰ ثانیه بکش — بدون حرف، عدد یا صحبت.',
  },
  'two-truths-one-tale': {
    name: 'دو راست، یک داستان',
    description: 'داستان ساختگی را میان راست‌ها پیدا کن',
    scoreNoun: 'زیرکی',
    howToPlay:
      'سه داستان کوتاه دربارهٔ موضوع کارت بگو؛ گروه به داستان ساختگی رأی می‌دهد.',
  },
  'sing-or-say': {
    name: 'بخوان یا بگو',
    description: 'ترانه‌ها، مناجات‌ها و آیه‌های دلنشین را به اشتراک بگذار',
    scoreNoun: 'شجاعت',
    howToPlay: 'کاری را که کارت می‌خواهد انجام بده — یا با مهربانی به دوستی دلیر بسپار.',
  },
  'kids-corner': {
    name: 'گوشهٔ کودکان',
    description: 'پرسش‌های بازیگوش، ساخته‌شده برای دوستان کوچک',
    scoreNoun: 'شیطنت',
  },
  'quote-quest': {
    name: 'جست‌وجوی کلام',
    description: 'منبع سخنان مقدّس مشهور را حدس بزن',
    scoreNoun: 'کمیابی',
  },
  'dawn-breakers': {
    name: 'سپیده‌دمان',
    description: 'دانستنی‌هایی از سپیدهٔ پرشور امر بهائی',
    scoreNoun: 'دشواری',
  },
  'exile-trails': {
    name: 'راه‌های تبعید',
    description: 'سفرهای حضرت بهاءالله را با پرسش‌ها دنبال کن',
    scoreNoun: 'دشواری',
  },
  'nineteen-days': {
    name: 'نوزده روز',
    description: 'دانش خود را دربارهٔ تقویم بدیع بیازما',
    scoreNoun: 'دشواری',
  },
  'around-the-world': {
    name: 'دور دنیا',
    description: 'جامعهٔ جهانی بهائی را با هم کشف کنید',
    scoreNoun: 'شوق سفر',
  },
  'huququllah': {
    name: "حقوق‌الله",
    description: "با پرسش‌های دانستنی با حقوق‌الله آشنا شو",
    scoreNoun: 'دشواری',
  },
  'memory-lane': {
    name: 'کوچهٔ خاطرات',
    description: 'لحظه‌های دوست‌داشتنی زندگی جمعی‌مان را زنده کن',
    scoreNoun: 'دلتنگی',
  },
  'consultation-corner': {
    name: 'گوشهٔ مشورت',
    description: 'پرسش‌های بزرگ برای گفت‌وگوی ژرف گروهی',
    scoreNoun: 'ژرفا',
  },
  'service-sprints': {
    name: 'خیزش‌های خدمت',
    description: 'کارهای کوچک خدمت برای آزمودن در این ماه',
    scoreNoun: 'همت',
    howToPlay: 'یک کارت بردار و پیش از ضیافت بعدی به آن پایبند باش.',
  },
  'future-visions': {
    name: 'چشم‌اندازهای آینده',
    description: 'فردا را تصور کن و با هم بلند رؤیا ببین',
    scoreNoun: 'تخیل',
  },

  /* --- v3: نوزده دستهٔ ضیافت نوزده‌روزه (FR-36.1) ---
     نام ماه‌ها به صورت رایج فارسی بهائی نوشته شده (قاعدهٔ ۹ — هرگز
     بازنویسی سلیقه‌ای نام‌های مقدس)؛ توضیح، معنای صفت الهی است و اسمِ
     امتیازِ موقر «ژرفا» است. */
  'feast-baha': { name: 'بهاء', description: 'درخشندگی — سپیده‌دم تابان سال', scoreNoun: 'ژرفا' },
  'feast-jalal': { name: 'جلال', description: 'شکوه — نوری که به کمال می‌رسد', scoreNoun: 'ژرفا' },
  'feast-jamal': { name: 'جمال', description: 'زیبایی — لطفی که در یکدیگر می‌بینیم', scoreNoun: 'ژرفا' },
  'feast-azamat': { name: 'عظمت', description: 'بزرگی — پهناوری که ما را در بر می‌گیرد', scoreNoun: 'ژرفا' },
  'feast-nur': { name: 'نور', description: 'روشنایی — آنچه آرام راه را روشن می‌کند', scoreNoun: 'ژرفا' },
  'feast-rahmat': { name: 'رحمت', description: 'بخشایش — مهربانیِ بی‌دریغ', scoreNoun: 'ژرفا' },
  'feast-kalimat': { name: 'کلمات', description: 'سخن — نیروی آنچه می‌گوییم', scoreNoun: 'ژرفا' },
  'feast-kamal': { name: 'کمال', description: 'کمال — تمامیتی که به‌سوی آن می‌روییم', scoreNoun: 'ژرفا' },
  'feast-asma': { name: 'اسماء', description: 'نام‌ها — راه‌های بسیارِ شناختن امر الهی', scoreNoun: 'ژرفا' },
  'feast-izzat': { name: 'عزت', description: 'توانمندی — نیرویی همراه با فروتنی', scoreNoun: 'ژرفا' },
  'feast-mashiyyat': { name: 'مشیت', description: 'اراده — نیتی که ما را به کار برمی‌انگیزد', scoreNoun: 'ژرفا' },
  'feast-ilm': { name: 'علم', description: 'دانش — فهمی که در جمع قسمت می‌شود', scoreNoun: 'ژرفا' },
  'feast-qudrat': { name: 'قدرت', description: 'توانایی — ظرفیتی بیدارشده برای نیکی', scoreNoun: 'ژرفا' },
  'feast-qawl': { name: 'قول', description: 'گفتار — واژه‌هایی که با مراقبت گفته می‌شوند', scoreNoun: 'ژرفا' },
  'feast-masail': { name: 'مسائل', description: 'پرسش‌ها — با هم اندیشیدن، بی‌شتاب', scoreNoun: 'ژرفا' },
  'feast-sharaf': { name: 'شرف', description: 'شرافت — کرامتی که به همه ارزانی می‌داریم', scoreNoun: 'ژرفا' },
  'feast-sultan': { name: 'سلطان', description: 'فرمانروایی — بزرگی‌ای فراتر از این جهان', scoreNoun: 'ژرفا' },
  'feast-mulk': { name: 'ملک', description: 'پادشاهی — جهان خاکی که به ما سپرده شده', scoreNoun: 'ژرفا' },
  'feast-ala': { name: 'علاء', description: 'بلندی — بلندای آرام ایام صیام', scoreNoun: 'ژرفا' },
};
