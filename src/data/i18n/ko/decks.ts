/**
 * Lostland — Korean (한국어) deck metadata. Polite 해요체.
 * Feast names stay as the Latin transliterations; only meanings translate.
 */
import type { DeckTranslation } from '@/lib/types';

export const koDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: '환영의 동그라미',
    description: '처음 온 분과 오랜 벗 모두를 위한 가벼운 첫 질문',
    scoreNoun: '깊이',
  },
  'what-would-you-do': {
    name: '당신이라면?',
    description: '활발한 대화를 부르는 가상의 딜레마',
    scoreNoun: '대담함',
  },
  'would-you-rather': {
    name: '둘 중 하나',
    description: '두 가지 선택, 하나의 답, 끝없는 즐거운 논쟁',
    scoreNoun: '난이도',
  },
  'hot-seat': {
    name: '뜨거운 의자',
    description: '분위기를 달구는 개인적인 질문',
    scoreNoun: '매운맛',
  },
  'story-harvest': {
    name: '이야기 수확',
    description: '삶 속의 추억과 이야기를 나눠요',
    scoreNoun: '솔직함',
  },
  'gratitude-garden': {
    name: '감사의 정원',
    description: '일상의 축복을 발견하고 나누는 질문',
    scoreNoun: '따뜻함',
  },
  'virtue-charades': {
    name: '덕목 몸짓 놀이',
    description: '덕목을 몸으로 표현하면 친구들이 맞혀요',
    scoreNoun: '도전',
    howToPlay: '카드를 뒤집고, 모두가 맞히는 동안 60초 동안 말없이 덕목을 연기하세요.',
  },
  'draw-that': {
    name: '그려 봐요!',
    description: '팀이 맞히는 동안 제시어를 그려요',
    scoreNoun: '어려움',
    howToPlay: '90초 안에 제시어를 그리세요. 글자, 숫자, 말은 안 돼요.',
  },
  'two-truths-one-tale': {
    name: '진실 둘, 거짓 하나',
    description: '진짜 이야기 속에 숨은 지어낸 이야기를 찾아요',
    scoreNoun: '교묘함',
    howToPlay: '카드의 주제로 짧은 이야기 세 개를 들려주면, 모두가 지어낸 것에 투표해요.',
  },
  'sing-or-say': {
    name: '노래하거나 말하거나',
    description: '노래, 기도, 마음을 북돋는 구절을 나눠요',
    scoreNoun: '용기',
    howToPlay: '카드에 적힌 대로 해 보거나, 용감한 친구에게 우아하게 넘기세요.',
  },
  'kids-corner': {
    name: '어린이 마당',
    description: '어린 벗들을 위해 만든 재미있는 질문',
    scoreNoun: '엉뚱함',
  },
  'quote-quest': {
    name: '말씀 탐험',
    description: '잘 알려진 성스러운 말씀의 출처를 맞혀요',
    scoreNoun: '희귀도',
  },
  'dawn-breakers': {
    name: '새벽을 여는 사람들',
    description: '신앙의 영웅적인 여명기를 다루는 퀴즈',
    scoreNoun: '난이도',
  },
  'exile-trails': {
    name: '유배의 발자취',
    description: '퀴즈로 바하올라의 여정을 따라가요',
    scoreNoun: '난이도',
  },
  'nineteen-days': {
    name: '19일',
    description: '바디력을 얼마나 아는지 알아봐요',
    scoreNoun: '난이도',
  },
  'around-the-world': {
    name: '세계 한 바퀴',
    description: '전 세계 바하이 공동체를 함께 둘러봐요',
    scoreNoun: '방랑심',
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: '퀴즈로 배우는 하나님의 권리',
    scoreNoun: '난이도',
  },
  'memory-lane': {
    name: '추억의 길',
    description: '공동체 생활의 소중한 순간을 다시 떠올려요',
    scoreNoun: '그리움',
  },
  'consultation-corner': {
    name: '협의 마당',
    description: '함께 깊이 이야기해 볼 큰 질문',
    scoreNoun: '깊이',
  },
  'service-sprints': {
    name: '작은 봉사 도전',
    description: '이번 달에 해 볼 작은 봉사',
    scoreNoun: '노력',
    howToPlay: '카드 한 장을 뽑고 다음 축제 전까지 실천하기로 약속하세요.',
  },
  'future-visions': {
    name: '미래의 모습',
    description: '내일을 상상하고 함께 큰 소리로 꿈꿔요',
    scoreNoun: '상상력',
  },
  'feast-baha': { name: 'Bahá', description: '광휘 — 한 해를 여는 찬란한 새벽', scoreNoun: '깊이' },
  'feast-jalal': { name: 'Jalál', description: '영광 — 충만하게 차오르는 빛', scoreNoun: '깊이' },
  'feast-jamal': { name: 'Jamál', description: '아름다움 — 서로에게서 발견하는 은총', scoreNoun: '깊이' },
  'feast-azamat': { name: "'Aẓamat", description: '장엄 — 우리를 품는 광대함', scoreNoun: '깊이' },
  'feast-nur': { name: 'Núr', description: '빛 — 고요히 길을 밝혀 주는 것', scoreNoun: '깊이' },
  'feast-rahmat': { name: 'Raḥmat', description: '자비 — 아낌없이 베푸는 온유함', scoreNoun: '깊이' },
  'feast-kalimat': { name: 'Kalimát', description: '말씀 — 우리가 하는 말의 힘', scoreNoun: '깊이' },
  'feast-kamal': { name: 'Kamál', description: '완전 — 우리가 자라며 향하는 온전함', scoreNoun: '깊이' },
  'feast-asma': { name: "Asmá'", description: '이름 — 신성을 알아 가는 여러 길', scoreNoun: '깊이' },
  'feast-izzat': { name: "'Izzat", description: '위력 — 겸손히 지닌 힘', scoreNoun: '깊이' },
  'feast-mashiyyat': { name: 'Mashíyyat', description: '의지 — 우리를 행동으로 이끄는 뜻', scoreNoun: '깊이' },
  'feast-ilm': { name: "'Ilm", description: '지식 — 벗들과 나누는 깨달음', scoreNoun: '깊이' },
  'feast-qudrat': { name: 'Qudrat', description: '권능 — 선을 위해 깨어난 역량', scoreNoun: '깊이' },
  'feast-qawl': { name: 'Qawl', description: '언설 — 정성껏 건네는 말', scoreNoun: '깊이' },
  'feast-masail': { name: "Masá'il", description: '질문 — 서두르지 않고 함께 궁금해하기', scoreNoun: '깊이' },
  'feast-sharaf': { name: 'Sharaf', description: '명예 — 모두에게 건네는 존엄', scoreNoun: '깊이' },
  'feast-sultan': { name: 'Sulṭán', description: '주권 — 세속을 넘어선 위대함', scoreNoun: '깊이' },
  'feast-mulk': { name: 'Mulk', description: '통치 — 우리에게 맡겨진 지상의 세계', scoreNoun: '깊이' },
  'feast-ala': { name: "'Alá'", description: '숭고 — 단식의 고요한 높이', scoreNoun: '깊이' },
};
