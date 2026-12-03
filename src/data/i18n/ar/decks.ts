/**
 * Feast Cards — Arabic deck metadata (FR-21.2, localization-plan-v2 §3/§5).
 *
 * name / description / scoreNoun / howToPlay for all 20 decks. RTL locale —
 * layout mirrors via the v1 logical-property groundwork (FR-21.4); nothing
 * here needs direction markup. Score nouns are the playful renderings per
 * localization-plan-v2 §5 (anchors: حرارة، دفء، دهاء، شغف السفر، عمق).
 * Register: warm, invitational, Modern Standard Arabic that reads naturally
 * across regions. Digits in TEMPLATES come from Intl.NumberFormat('ar')
 * (Eastern Arabic ١٢٣). No scripture appears in deck metadata (§4 N/A).
 * deckId keys are locale-invariant; missing fields fall back to English.
 */
import type { DeckTranslation } from '@/lib/types';

export const arDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: 'حلقة الترحيب',
    description: 'أسئلة خفيفة للقادمين الجدد والأصدقاء القدامى',
    scoreNoun: 'عمق',
  },
  'what-would-you-do': {
    name: 'ماذا كنت ستفعل؟',
    description: 'معضلات افتراضية تشعل نقاشًا حيويًا',
    scoreNoun: 'جرأة',
  },
  'would-you-rather': {
    name: 'أيهما تفضل؟',
    description: 'خياران، قرار واحد، ونقاش ودي لا ينتهي',
    scoreNoun: 'حيرة',
  },
  'hot-seat': {
    name: 'الكرسي الساخن',
    description: 'أسئلة شخصية ترفع حرارة الجلسة',
    scoreNoun: 'حرارة',
  },
  'story-harvest': {
    name: 'حصاد الحكايات',
    description: 'شاركوا ذكريات وقصصًا من حياتكم',
    scoreNoun: 'صراحة',
  },
  'gratitude-garden': {
    name: 'حديقة الامتنان',
    description: 'دعوات لملاحظة النعم اليومية ومشاركتها',
    scoreNoun: 'دفء',
  },
  'virtue-charades': {
    name: 'تمثيل الفضائل',
    description: 'مثّلوا الفضائل بصمت والأصدقاء يخمنون بسرعة',
    scoreNoun: 'تحدّي',
    howToPlay:
      'اقلب بطاقة ثم مثّل الفضيلة بصمت لمدة 60 ثانية بينما يخمن الجميع.',
  },
  'draw-that': {
    name: 'ارسمها!',
    description: 'ارسم التلميح بينما يخمن فريقك',
    scoreNoun: 'صلابة',
    howToPlay: 'ارسم التلميح في 90 ثانية — بلا حروف ولا أرقام ولا كلام.',
  },
  'two-truths-one-tale': {
    name: 'حقيقتان وحكاية',
    description: 'اكتشفوا القصة المختلقة بين القصص الصادقة',
    scoreNoun: 'دهاء',
    howToPlay:
      'احكِ ثلاث قصص قصيرة حول موضوع البطاقة؛ وتصوّت المجموعة على المختلقة.',
  },
  'sing-or-say': {
    name: 'غنِّ أو قل',
    description: 'شاركوا أغاني وأدعية وآيات محببة ملهمة',
    scoreNoun: 'شجاعة',
    howToPlay: 'نفّذ ما تطلبه البطاقة — أو مرّرها بلطف إلى صديق شجاع.',
  },
  'kids-corner': {
    name: 'ركن الأطفال',
    description: 'أسئلة مرحة صُنعت خصيصًا للأصدقاء الصغار',
    scoreNoun: 'مرح',
  },
  'quote-quest': {
    name: 'رحلة الاقتباسات',
    description: 'خمّنوا مصدر كلمات مقدسة شهيرة',
    scoreNoun: 'ندرة',
  },
  'dawn-breakers': {
    name: 'مطالع الأنوار',
    description: 'أسئلة من فجر الدين البطولي',
    scoreNoun: 'صعوبة',
  },
  'exile-trails': {
    name: 'دروب النفي',
    description: 'تتبّعوا أسفار حضرة بهاء الله عبر الأسئلة',
    scoreNoun: 'صعوبة',
  },
  'nineteen-days': {
    name: 'تسعة عشر يومًا',
    description: 'اختبروا معرفتكم بالتقويم البديع',
    scoreNoun: 'صعوبة',
  },
  'around-the-world': {
    name: 'حول العالم',
    description: 'استكشفوا معًا الجامعة البهائية العالمية',
    scoreNoun: 'شغف السفر',
  },
  'huququllah': {
    name: "حقوق الله",
    description: "تعرّفوا على حقوق الله من خلال أسئلة المعلومات",
    scoreNoun: 'صعوبة',
  },
  'memory-lane': {
    name: 'درب الذكريات',
    description: 'استعيدوا أجمل لحظات حياتنا المجتمعية',
    scoreNoun: 'حنين',
  },
  'consultation-corner': {
    name: 'ركن المشورة',
    description: 'أسئلة كبيرة لحوار جماعي متأمل',
    scoreNoun: 'عمق',
  },
  'service-sprints': {
    name: 'انطلاقات الخدمة',
    description: 'أعمال خدمة صغيرة لتجربتها هذا الشهر',
    scoreNoun: 'جهد',
    howToPlay: 'اسحب بطاقة واحدة والتزم بها قبل الضيافة القادمة.',
  },
  'future-visions': {
    name: 'رؤى المستقبل',
    description: 'تخيّلوا الغد واحلموا بصوت عالٍ معًا',
    scoreNoun: 'خيال',
  },

  /* --- v3: مجموعات ضيافات التسعة عشر يوماً (FR-36.1) ---
     الأسماء هي أسماء الأشهر العربية الأصلية كما في الجدول المعتمد
     (القاعدة 9 — لا نقحرة اجتهادية للأسماء المقدسة)؛ يُترجم المعنى
     (الوصف) واسم النقاط الموقّر «عمق» فقط. */
  'feast-baha': { name: 'بهاء', description: 'البهاء — فجر السنة المشرق', scoreNoun: 'عمق' },
  'feast-jalal': { name: 'جلال', description: 'الجلال — نورٌ يكتمل شيئًا فشيئًا', scoreNoun: 'عمق' },
  'feast-jamal': { name: 'جمال', description: 'الجمال — لطفٌ نراه بعضنا في بعض', scoreNoun: 'عمق' },
  'feast-azamat': { name: 'عظمة', description: 'العظمة — اتساعٌ يحتضننا جميعًا', scoreNoun: 'عمق' },
  'feast-nur': { name: 'نور', description: 'النور — ما يضيء الدرب في هدوء', scoreNoun: 'عمق' },
  'feast-rahmat': { name: 'رحمة', description: 'الرحمة — لينٌ يُمنح بلا مقابل', scoreNoun: 'عمق' },
  'feast-kalimat': { name: 'كلمات', description: 'الكلمات — قوة ما نقوله', scoreNoun: 'عمق' },
  'feast-kamal': { name: 'كمال', description: 'الكمال — تمامٌ ننمو نحوه', scoreNoun: 'عمق' },
  'feast-asma': { name: 'اسماء', description: 'الأسماء — طرقٌ كثيرة لمعرفة الإلهي', scoreNoun: 'عمق' },
  'feast-izzat': { name: 'عزة', description: 'العزة — قوةٌ تُحمل بتواضع', scoreNoun: 'عمق' },
  'feast-mashiyyat': { name: 'مشية', description: 'المشيئة — نيةٌ تدفعنا إلى العمل', scoreNoun: 'عمق' },
  'feast-ilm': { name: 'علم', description: 'العلم — فهمٌ يُتقاسم في الألفة', scoreNoun: 'عمق' },
  'feast-qudrat': { name: 'قدرة', description: 'القدرة — طاقةٌ توقَظ للخير', scoreNoun: 'عمق' },
  'feast-qawl': { name: 'قول', description: 'القول — كلماتٌ تُقدَّم بعناية', scoreNoun: 'عمق' },
  'feast-masail': { name: 'مسائل', description: 'المسائل — تأملٌ مشترك بلا عجلة', scoreNoun: 'عمق' },
  'feast-sharaf': { name: 'شرف', description: 'الشرف — كرامةٌ نمدّها إلى الجميع', scoreNoun: 'عمق' },
  'feast-sultan': { name: 'سلطان', description: 'السلطان — عظمةٌ تسمو فوق الدنيوي', scoreNoun: 'عمق' },
  'feast-mulk': { name: 'ملك', description: 'الملك — العالم الأرضي الموكول إلينا', scoreNoun: 'عمق' },
  'feast-ala': { name: 'علاء', description: 'العلاء — ذُرى الصيام الساكنة', scoreNoun: 'عمق' },
};
