/**
 * Feast Cards — Japanese deck metadata (日本語).
 * Feast names stay in Latin letters; deckIds never translate.
 */
import type { DeckTranslation } from '@/lib/types';

export const jaDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: 'ウェルカム・サークル',
    description: '初めての方も旧友も話しやすい、気軽な話題',
    scoreNoun: '深さ',
  },
  'what-would-you-do': {
    name: 'あなたならどうする？',
    description: 'もしもの難題で、にぎやかに話し合い',
    scoreNoun: '大胆さ',
  },
  'would-you-rather': {
    name: 'どっちがいい？',
    description: '二つに一つ、楽しい議論は尽きません',
    scoreNoun: '難しさ',
  },
  'hot-seat': {
    name: 'ホットシート',
    description: 'ちょっと踏み込んだ、熱くなる質問',
    scoreNoun: '辛さ',
  },
  'story-harvest': {
    name: '物語の収穫',
    description: '人生の思い出や物語を分かち合う',
    scoreNoun: '打ち明け度',
  },
  'gratitude-garden': {
    name: '感謝の庭',
    description: '日々の恵みに気づき、分かち合う',
    scoreNoun: '温かさ',
  },
  'virtue-charades': {
    name: '美徳ジェスチャー',
    description: '美徳を演じて、みんなで素早く当てる',
    scoreNoun: '挑戦度',
    howToPlay: 'カードをめくり、60秒間、声を出さずに美徳を演じて、みんなに当ててもらいます。',
  },
  'draw-that': {
    name: 'これを描いて！',
    description: 'お題を描いて、仲間に当ててもらう',
    scoreNoun: '手ごわさ',
    howToPlay: '90秒でお題を描きます。文字、数字、おしゃべりは禁止です。',
  },
  'two-truths-one-tale': {
    name: '二つの本当と一つの作り話',
    description: '本当の話に混じる作り話を見破る',
    scoreNoun: 'だまし度',
    howToPlay: 'カードのテーマで短い話を三つ語り、どれが作り話かをみんなで投票します。',
  },
  'sing-or-say': {
    name: '歌うか語るか',
    description: '歌、祈り、心を高める一節を分かち合う',
    scoreNoun: '勇気',
    howToPlay: 'カードの指示に挑戦するか、勇敢な友人に快くパスしましょう。',
  },
  'kids-corner': {
    name: 'こどもコーナー',
    description: '小さなお友だちのための楽しい質問',
    scoreNoun: 'おもしろ度',
  },
  'quote-quest': {
    name: '聖句クエスト',
    description: '有名な聖なる言葉の出典を当てる',
    scoreNoun: '難解度',
  },
  'dawn-breakers': {
    name: '夜明けを告げた人々',
    description: '信教の英雄的な黎明期のクイズ',
    scoreNoun: '難易度',
  },
  'exile-trails': {
    name: '追放の足跡',
    description: 'クイズでたどる、バハオラの旅路',
    scoreNoun: '難易度',
  },
  'nineteen-days': {
    name: '十九の日々',
    description: "Badí'暦の知識を試そう",
    scoreNoun: '難易度',
  },
  'around-the-world': {
    name: '世界めぐり',
    description: '世界中のバハイ共同体を一緒に探訪',
    scoreNoun: '旅ごころ',
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: '神の権利についてクイズで学ぶ',
    scoreNoun: '難易度',
  },
  'memory-lane': {
    name: '思い出の小道',
    description: '共同体の大切な思い出をもう一度',
    scoreNoun: '懐かしさ',
  },
  'consultation-corner': {
    name: '協議コーナー',
    description: 'じっくり話し合うための大きな問い',
    scoreNoun: '深さ',
  },
  'service-sprints': {
    name: '奉仕スプリント',
    description: '今月試したい、小さな奉仕',
    scoreNoun: '努力度',
    howToPlay: 'カードを一枚引き、次のフィーストまでに実行すると決めましょう。',
  },
  'future-visions': {
    name: '未来の展望',
    description: '明日を思い描き、夢を語り合う',
    scoreNoun: '想像力',
  },
  'feast-baha': {
    name: 'Bahá',
    description: '輝き — 一年の始まりを照らす夜明け',
    scoreNoun: '深さ',
  },
  'feast-jalal': {
    name: 'Jalál',
    description: '栄光 — 満ちていく光',
    scoreNoun: '深さ',
  },
  'feast-jamal': {
    name: 'Jamál',
    description: '美 — 互いの中に見いだす恵み',
    scoreNoun: '深さ',
  },
  'feast-azamat': {
    name: "'Aẓamat",
    description: '壮大 — 私たちを包む広大さ',
    scoreNoun: '深さ',
  },
  'feast-nur': {
    name: 'Núr',
    description: '光 — 道を静かに照らすもの',
    scoreNoun: '深さ',
  },
  'feast-rahmat': {
    name: 'Raḥmat',
    description: '慈悲 — 惜しみなく注がれる優しさ',
    scoreNoun: '深さ',
  },
  'feast-kalimat': {
    name: 'Kalimát',
    description: '言葉 — 私たちの語ることの力',
    scoreNoun: '深さ',
  },
  'feast-kamal': {
    name: 'Kamál',
    description: '完全 — 成長して目指す全き姿',
    scoreNoun: '深さ',
  },
  'feast-asma': {
    name: "Asmá'",
    description: '名 — 神を知るさまざまな道',
    scoreNoun: '深さ',
  },
  'feast-izzat': {
    name: "'Izzat",
    description: '威力 — 謙虚さと共にある強さ',
    scoreNoun: '深さ',
  },
  'feast-mashiyyat': {
    name: 'Mashíyyat',
    description: '意志 — 行動へと促す思い',
    scoreNoun: '深さ',
  },
  'feast-ilm': {
    name: "'Ilm",
    description: '知識 — 交わりの中で分かち合う理解',
    scoreNoun: '深さ',
  },
  'feast-qudrat': {
    name: 'Qudrat',
    description: '力 — 善のために目覚める力量',
    scoreNoun: '深さ',
  },
  'feast-qawl': {
    name: 'Qawl',
    description: '発言 — 心を込めて語る言葉',
    scoreNoun: '深さ',
  },
  'feast-masail': {
    name: "Masá'il",
    description: '問い — 急がず、共に思いめぐらす',
    scoreNoun: '深さ',
  },
  'feast-sharaf': {
    name: 'Sharaf',
    description: '名誉 — すべての人に向ける尊厳',
    scoreNoun: '深さ',
  },
  'feast-sultan': {
    name: 'Sulṭán',
    description: '主権 — 世俗を超える偉大さ',
    scoreNoun: '深さ',
  },
  'feast-mulk': {
    name: 'Mulk',
    description: '統治 — 私たちに託された地上の世界',
    scoreNoun: '深さ',
  },
  'feast-ala': {
    name: "'Alá'",
    description: '崇高 — 断食の静かな高み',
    scoreNoun: '深さ',
  },
};
