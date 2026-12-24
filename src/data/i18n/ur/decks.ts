/**
 * Lostland — Urdu deck names and descriptions (all 39 decks).
 * Polite «آپ»; feast names stay in Latin transliteration, only their meanings
 * are translated. Huqúqu'lláh stays in Latin letters.
 */
import type { DeckTranslation } from '@/lib/types';

export const urDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: "استقبالی حلقہ",
    description: "نئے آنے والوں اور پرانے دوستوں کے لیے آسان سوال",
    scoreNoun: "گہرائی",
  },
  'what-would-you-do': {
    name: "آپ کیا کرتے؟",
    description: "فرضی مشکلیں جو پُرجوش گفتگو چھیڑ دیں",
    scoreNoun: "جرأت",
  },
  'would-you-rather': {
    name: "کیا پسند کریں گے؟",
    description: "دو راستے، ایک انتخاب، اور دوستانہ بحث بے انتہا",
    scoreNoun: "مشکل",
  },
  'hot-seat': {
    name: "کٹہرے میں",
    description: "ذاتی سوال جو ماحول گرما دیں",
    scoreNoun: "تیکھا پن",
  },
  'story-harvest': {
    name: "کہانیوں کی فصل",
    description: "اپنی زندگی کی یادیں اور قصے سنائیے",
    scoreNoun: "بے تکلفی",
  },
  'gratitude-garden': {
    name: "شکرگزاری کا باغ",
    description: "روزمرہ کی نعمتوں کو پہچاننے اور بانٹنے کے اشارے",
    scoreNoun: "گرم جوشی",
  },
  'virtue-charades': {
    name: "صفات کی اداکاری",
    description: "اشاروں سے خوبیاں دکھائیے، دوست جھٹ پٹ بوجھیں",
    scoreNoun: "چیلنج",
    howToPlay: "ایک کارڈ پلٹیے، پھر 60 سیکنڈ تک خاموشی سے اس خوبی کی اداکاری کیجیے جبکہ سب اندازہ لگائیں۔",
  },
  'draw-that': {
    name: "بنا کر دکھاؤ!",
    description: "اشارے کی تصویر بنائیے، آپ کی ٹیم بوجھے",
    scoreNoun: "سختی",
    howToPlay: "90 سیکنڈ میں اشارے کا خاکہ بنائیے — نہ حروف، نہ اعداد، نہ بولنا۔",
  },
  'two-truths-one-tale': {
    name: "دو سچ، ایک افسانہ",
    description: "سچی کہانیوں میں چھپی من گھڑت کہانی پکڑیے",
    scoreNoun: "چالاکی",
    howToPlay: "کارڈ کے موضوع پر تین مختصر کہانیاں سنائیے؛ سب مل کر من گھڑت کہانی پر ووٹ دیں۔",
  },
  'sing-or-say': {
    name: "گائیں یا سنائیں",
    description: "گیت، مناجاتیں اور دل کو بلند کرنے والی آیات سنائیے",
    scoreNoun: "ہمت",
    howToPlay: "جو کارڈ کہے وہ کیجیے — یا خوش اسلوبی سے کسی بہادر دوست کے حوالے کر دیجیے۔",
  },
  'kids-corner': {
    name: "بچوں کا گوشہ",
    description: "ننھے دوستوں کے لیے خاص شوخ سوالات",
    scoreNoun: "شرارت",
  },
  'quote-quest': {
    name: "قول کی تلاش",
    description: "مشہور مقدس کلمات کا ماخذ بوجھیے",
    scoreNoun: "کم یابی",
  },
  'dawn-breakers': {
    name: "مطالع الانوار",
    description: "امر کی شجاعانہ صبح سے متعلق معلوماتی سوالات",
    scoreNoun: "دشواری",
  },
  'exile-trails': {
    name: "جلاوطنی کی راہیں",
    description: "سوالوں کے ذریعے حضرت بہاءاللہ کے سفروں پر چلیے",
    scoreNoun: "دشواری",
  },
  'nineteen-days': {
    name: "انیس دن",
    description: "بدیع تقویم سے اپنی واقفیت آزمائیے",
    scoreNoun: "دشواری",
  },
  'around-the-world': {
    name: "دنیا کی سیر",
    description: "عالمگیر بہائی جامعہ کو مل کر دریافت کیجیے",
    scoreNoun: "سیاحت کا شوق",
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: "معلوماتی سوالوں کے ذریعے حقوق اللہ کے بارے میں جانیے",
    scoreNoun: "دشواری",
  },
  'memory-lane': {
    name: "یادوں کی گلی",
    description: "اپنی جامعہ کی زندگی کے پیارے لمحے پھر سے جیئیں",
    scoreNoun: "یادِ ماضی",
  },
  'consultation-corner': {
    name: "گوشۂ مشورہ",
    description: "سوچی سمجھی اجتماعی گفتگو کے لیے بڑے سوال",
    scoreNoun: "گہرائی",
  },
  'service-sprints': {
    name: "خدمت کے قدم",
    description: "اس مہینے آزمانے کے لیے خدمت کے چھوٹے کام",
    scoreNoun: "محنت",
    howToPlay: "ایک کارڈ نکالیے اور اگلی ضیافت سے پہلے اسے پورا کرنے کا عہد کیجیے۔",
  },
  'future-visions': {
    name: "مستقبل کے خواب",
    description: "آنے والے کل کا تصور کیجیے اور مل کر خواب بُنیے",
    scoreNoun: "تخیل",
  },
  'feast-baha': { name: "Bahá", description: "رونق — سال کی تابناک صبح", scoreNoun: 'گہرائی' },
  'feast-jalal': { name: "Jalál", description: "جلال — کمال کو پہنچتی روشنی", scoreNoun: 'گہرائی' },
  'feast-jamal': { name: "Jamál", description: "جمال — ایک دوسرے میں نظر آنے والا حسن", scoreNoun: 'گہرائی' },
  'feast-azamat': { name: "'Aẓamat", description: "عظمت — وہ وسعت جو ہمیں تھامے ہوئے ہے", scoreNoun: 'گہرائی' },
  'feast-nur': { name: "Núr", description: "نور — جو خاموشی سے راہ روشن کرتا ہے", scoreNoun: 'گہرائی' },
  'feast-rahmat': { name: "Raḥmat", description: "رحمت — فیاضی سے بانٹی گئی نرمی", scoreNoun: 'گہرائی' },
  'feast-kalimat': { name: "Kalimát", description: "کلمات — ہماری باتوں کی تاثیر", scoreNoun: 'گہرائی' },
  'feast-kamal': { name: "Kamál", description: "کمال — وہ تکمیل جس کی طرف ہم بڑھتے ہیں", scoreNoun: 'گہرائی' },
  'feast-asma': { name: "Asmá'", description: "اسماء — ذاتِ الٰہی کو پہچاننے کے بہت سے انداز", scoreNoun: 'گہرائی' },
  'feast-izzat': { name: "'Izzat", description: "عزت و قوت — انکسار کے ساتھ طاقت", scoreNoun: 'گہرائی' },
  'feast-mashiyyat': { name: "Mashíyyat", description: "مشیت — وہ ارادہ جو ہمیں عمل پر ابھارے", scoreNoun: 'گہرائی' },
  'feast-ilm': { name: "'Ilm", description: "علم — رفاقت میں بانٹی گئی سمجھ", scoreNoun: 'گہرائی' },
  'feast-qudrat': { name: "Qudrat", description: "قدرت — بھلائی کے لیے بیدار ہوتی صلاحیت", scoreNoun: 'گہرائی' },
  'feast-qawl': { name: "Qawl", description: "قول — سوچ سمجھ کر کہے گئے الفاظ", scoreNoun: 'گہرائی' },
  'feast-masail': { name: "Masá'il", description: "مسائل — بے عجلت مل کر غور و حیرت", scoreNoun: 'گہرائی' },
  'feast-sharaf': { name: "Sharaf", description: "شرف — وہ وقار جو ہم سب کو دیتے ہیں", scoreNoun: 'گہرائی' },
  'feast-sultan': { name: "Sulṭán", description: "سلطنت — دنیاوی شان سے ماورا عظمت", scoreNoun: 'گہرائی' },
  'feast-mulk': { name: "Mulk", description: "ملک — ہمیں امانت میں دی گئی زمینی دنیا", scoreNoun: 'گہرائی' },
  'feast-ala': { name: "'Alá'", description: "رفعت — روزوں کی پُرسکون بلندیاں", scoreNoun: 'گہرائی' },
};
