/**
 * Lostland 灵宴会卡片：卡组信息（简体中文）。
 * 十九日灵宴会的月份名称保留拉丁字母，只翻译含义与评分名词。
 */
import type { DeckTranslation } from '@/lib/types';

export const zhDecks: Record<string, DeckTranslation> = {
  'welcome-circle': { name: '欢迎圈', description: '让新朋友和老朋友轻松开口', scoreNoun: '深度' },
  'what-would-you-do': { name: '换作是你？', description: '假设的两难情境，引发热烈讨论', scoreNoun: '胆量' },
  'would-you-rather': { name: '二选一', description: '两个选项，一个抉择，聊不完的趣味辩论', scoreNoun: '纠结度' },
  'hot-seat': { name: '焦点座位', description: '让气氛升温的个人问题', scoreNoun: '火辣度' },
  'story-harvest': { name: '故事丰收', description: '分享你人生中的回忆与故事', scoreNoun: '坦诚度' },
  'gratitude-garden': { name: '感恩花园', description: '发现并分享每天的福气', scoreNoun: '温暖度' },
  'virtue-charades': {
    name: '美德你演我猜',
    description: '表演美德，朋友们抢着猜',
    scoreNoun: '挑战度',
    howToPlay: '翻开一张卡片，不出声表演这项美德 60 秒，大家一起猜。',
  },
  'draw-that': {
    name: '画出来！',
    description: '你来画线索，队友来猜',
    scoreNoun: '难画度',
    howToPlay: '在 90 秒内画出线索 — 不能写字母、数字，也不能说话。',
  },
  'two-truths-one-tale': {
    name: '两真一假',
    description: '在真实经历中找出编造的那一个',
    scoreNoun: '迷惑度',
    howToPlay: '围绕卡片主题讲三个小故事，大家投票猜哪个是编的。',
  },
  'sing-or-say': {
    name: '唱一唱，说一说',
    description: '分享歌曲、祷文和喜爱的励志经句',
    scoreNoun: '勇气',
    howToPlay: '按卡片要求去做 — 或者大方地把它交给一位勇敢的朋友。',
  },
  'kids-corner': { name: '儿童角', description: '专为小朋友准备的趣味问题', scoreNoun: '搞笑度' },
  'quote-quest': { name: '引文寻源', description: '猜一猜著名圣言的出处', scoreNoun: '冷门度' },
  'dawn-breakers': { name: '破晓者', description: '关于信仰英雄黎明时期的知识问答', scoreNoun: '难度' },
  'exile-trails': { name: '流放之路', description: '通过问答追随巴哈欧拉的行程', scoreNoun: '难度' },
  'nineteen-days': { name: '十九天', description: '考考你对巴迪历的了解', scoreNoun: '难度' },
  'around-the-world': { name: '环游世界', description: '一起探索遍及全球的巴哈伊社区', scoreNoun: '漫游度' },
  'huququllah': { name: "Huqúqu'lláh", description: '通过知识问答了解“上帝的权利”', scoreNoun: '难度' },
  'memory-lane': { name: '回忆小径', description: '重温社区生活中难忘的时刻', scoreNoun: '怀旧度' },
  'consultation-corner': { name: '磋商角', description: '适合深思与集体交流的大问题', scoreNoun: '深度' },
  'service-sprints': {
    name: '服务小冲刺',
    description: '这个月可以尝试的服务小行动',
    scoreNoun: '投入度',
    howToPlay: '抽一张卡片，在下次灵宴会之前完成它。',
  },
  'future-visions': { name: '未来愿景', description: '一起畅想明天，大声说出梦想', scoreNoun: '想象力' },

  'feast-baha': { name: 'Bahá', description: '光辉 — 一年之始的灿烂黎明', scoreNoun: '深度' },
  'feast-jalal': { name: 'Jalál', description: '荣耀 — 渐趋圆满的光芒', scoreNoun: '深度' },
  'feast-jamal': { name: 'Jamál', description: '美 — 在彼此身上看见的优雅', scoreNoun: '深度' },
  'feast-azamat': { name: "'Aẓamat", description: '宏伟 — 包容我们的浩瀚', scoreNoun: '深度' },
  'feast-nur': { name: 'Núr', description: '光明 — 静静照亮道路的一切', scoreNoun: '深度' },
  'feast-rahmat': { name: 'Raḥmat', description: '慈悲 — 无偿给予的温柔', scoreNoun: '深度' },
  'feast-kalimat': { name: 'Kalimát', description: '言语 — 我们所说之话的力量', scoreNoun: '深度' },
  'feast-kamal': { name: 'Kamál', description: '完美 — 我们不断迈向的完整', scoreNoun: '深度' },
  'feast-asma': { name: "Asmá'", description: '名号 — 认识神圣的多种途径', scoreNoun: '深度' },
  'feast-izzat': { name: "'Izzat", description: '威能 — 以谦卑承载的力量', scoreNoun: '深度' },
  'feast-mashiyyat': { name: 'Mashíyyat', description: '意志 — 推动我们行动的心志', scoreNoun: '深度' },
  'feast-ilm': { name: "'Ilm", description: '知识 — 在情谊中分享的领悟', scoreNoun: '深度' },
  'feast-qudrat': { name: 'Qudrat', description: '力量 — 为善而唤醒的潜能', scoreNoun: '深度' },
  'feast-qawl': { name: 'Qawl', description: '言谈 — 用心说出的话语', scoreNoun: '深度' },
  'feast-masail': { name: "Masá'il", description: '问题 — 不疾不徐地一同探问', scoreNoun: '深度' },
  'feast-sharaf': { name: 'Sharaf', description: '尊荣 — 我们给予每个人的尊严', scoreNoun: '深度' },
  'feast-sultan': { name: 'Sulṭán', description: '主权 — 超越尘世的伟大', scoreNoun: '深度' },
  'feast-mulk': { name: 'Mulk', description: '统御 — 托付给我们的尘世', scoreNoun: '深度' },
  'feast-ala': { name: "'Alá'", description: '崇高 — 斋戒期的静穆高处', scoreNoun: '深度' },
};
