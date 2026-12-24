/**
 * Feast Cards — Russian (Русский) deck names, descriptions and score nouns.
 * Feast names stay in their Latin transliteration; only the meaning is
 * translated.
 */
import type { DeckTranslation } from '@/lib/types';

export const ruDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: "Круг приветствия",
    description: "Лёгкие вопросы для новичков и старых друзей",
    scoreNoun: "Глубина",
  },
  'what-would-you-do': {
    name: "Что бы вы сделали?",
    description: "Воображаемые ситуации для живого обсуждения",
    scoreNoun: "Смелость",
  },
  'would-you-rather': {
    name: "Что бы вы выбрали?",
    description: "Два варианта, один выбор и бесконечный дружеский спор",
    scoreNoun: "Трудность выбора",
  },
  'hot-seat': {
    name: "Горячий стул",
    description: "Личные вопросы, от которых становится жарко",
    scoreNoun: "Острота",
  },
  'story-harvest': {
    name: "Урожай историй",
    description: "Поделитесь воспоминаниями и историями из своей жизни",
    scoreNoun: "Откровенность",
  },
  'gratitude-garden': {
    name: "Сад благодарности",
    description: "Замечаем ежедневные благословения и делимся ими",
    scoreNoun: "Теплота",
  },
  'virtue-charades': {
    name: "Шарады добродетелей",
    description: "Изображайте добродетели, пока друзья угадывают",
    scoreNoun: "Вызов",
    howToPlay: "Откройте карту и 60 секунд молча изображайте добродетель, пока все угадывают.",
  },
  'draw-that': {
    name: "Нарисуйте это!",
    description: "Рисуйте подсказку, пока команда угадывает",
    scoreNoun: "Сложность",
    howToPlay: "Нарисуйте загаданное за 90 секунд — без букв, цифр и слов.",
  },
  'two-truths-one-tale': {
    name: "Две правды и одна выдумка",
    description: "Найдите выдуманную историю среди настоящих",
    scoreNoun: "Хитрость",
    howToPlay: "Расскажите три короткие истории на тему карты; все голосуют за выдуманную.",
  },
  'sing-or-say': {
    name: "Спойте или скажите",
    description: "Делимся песнями, молитвами и любимыми вдохновляющими строками",
    scoreNoun: "Отвага",
    howToPlay: "Сделайте то, что просит карта, — или изящно передайте её смелому другу.",
  },
  'kids-corner': {
    name: "Детский уголок",
    description: "Весёлые вопросы специально для юных друзей",
    scoreNoun: "Забавность",
  },
  'quote-quest': {
    name: "В поисках цитаты",
    description: "Угадайте источник знаменитых священных слов",
    scoreNoun: "Редкость",
  },
  'dawn-breakers': {
    name: "Вестники зари",
    description: "Викторина о героической заре Веры",
    scoreNoun: "Сложность",
  },
  'exile-trails': {
    name: "Тропы изгнания",
    description: "Вопросы о странствиях Бахауллы в изгнании",
    scoreNoun: "Сложность",
  },
  'nineteen-days': {
    name: "Девятнадцать дней",
    description: "Проверьте, как вы знаете календарь Бади",
    scoreNoun: "Сложность",
  },
  'around-the-world': {
    name: "Вокруг света",
    description: "Вместе исследуем всемирную общину бахаи",
    scoreNoun: "Тяга к странствиям",
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: "Вопросы викторины о Праве Бога",
    scoreNoun: "Сложность",
  },
  'memory-lane': {
    name: "Дорога воспоминаний",
    description: "Заново переживаем любимые моменты общинной жизни",
    scoreNoun: "Ностальгия",
  },
  'consultation-corner': {
    name: "Уголок совещания",
    description: "Большие вопросы для вдумчивой беседы",
    scoreNoun: "Глубина",
  },
  'service-sprints': {
    name: "Рывки служения",
    description: "Маленькие дела служения на этот месяц",
    scoreNoun: "Усилие",
    howToPlay: "Вытяните одну карту и возьмитесь выполнить её до следующего Праздника.",
  },
  'future-visions': {
    name: "Образы будущего",
    description: "Вообразите завтрашний день и помечтайте вслух вместе",
    scoreNoun: "Воображение",
  },
  'feast-baha': { name: "Bahá", description: "Великолепие — сияющая заря года", scoreNoun: 'Глубина' },
  'feast-jalal': { name: "Jalál", description: "Слава — свет, набирающий полноту", scoreNoun: 'Глубина' },
  'feast-jamal': { name: "Jamál", description: "Красота — благодать, которую мы видим друг в друге", scoreNoun: 'Глубина' },
  'feast-azamat': { name: "'Aẓamat", description: "Величие — безбрежность, что нас объемлет", scoreNoun: 'Глубина' },
  'feast-nur': { name: "Núr", description: "Свет — то, что тихо озаряет путь", scoreNoun: 'Глубина' },
  'feast-rahmat': { name: "Raḥmat", description: "Милосердие — нежность, даруемая щедро", scoreNoun: 'Глубина' },
  'feast-kalimat': { name: "Kalimát", description: "Слова — сила того, что мы говорим", scoreNoun: 'Глубина' },
  'feast-kamal': { name: "Kamál", description: "Совершенство — цельность, к которой мы растём", scoreNoun: 'Глубина' },
  'feast-asma': { name: "Asmá'", description: "Имена — многие пути познания божественного", scoreNoun: 'Глубина' },
  'feast-izzat': { name: "'Izzat", description: "Могущество — сила, соединённая со смирением", scoreNoun: 'Глубина' },
  'feast-mashiyyat': { name: "Mashíyyat", description: "Воля — намерение, побуждающее нас действовать", scoreNoun: 'Глубина' },
  'feast-ilm': { name: "'Ilm", description: "Знание — понимание, разделённое в содружестве", scoreNoun: 'Глубина' },
  'feast-qudrat': { name: "Qudrat", description: "Сила — способности, пробуждённые для добра", scoreNoun: 'Глубина' },
  'feast-qawl': { name: "Qawl", description: "Речь — слова, сказанные с заботой", scoreNoun: 'Глубина' },
  'feast-masail': { name: "Masá'il", description: "Вопросы — неспешно размышляем вместе", scoreNoun: 'Глубина' },
  'feast-sharaf': { name: "Sharaf", description: "Честь — достоинство, которое мы признаём за каждым", scoreNoun: 'Глубина' },
  'feast-sultan': { name: "Sulṭán", description: "Владычество — величие превыше мирского", scoreNoun: 'Глубина' },
  'feast-mulk': { name: "Mulk", description: "Царство — земной мир, вверенный нам", scoreNoun: 'Глубина' },
  'feast-ala': { name: "'Alá'", description: "Возвышенность — тихие высоты Поста", scoreNoun: 'Глубина' },
};
