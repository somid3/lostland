/**
 * Feast Cards — Hausa deck metadata: name, description, score noun and
 * how-to-play for all 40 decks. Feast names stay in their accented Latin
 * forms; only their meanings are translated.
 */
import type { DeckTranslation } from '@/lib/types';

export const haDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: 'Da’irar Maraba',
    description: 'Sauƙaƙan tambayoyi ga sababbi da tsofaffin abokai',
    scoreNoun: 'Zurfi',
  },
  'what-would-you-do': {
    name: 'Me Za Ku Yi?',
    description: 'Yanayi na zato don fara tattaunawa mai armashi',
    scoreNoun: 'Jarumta',
  },
  'would-you-rather': {
    name: 'Wanne Kuka Fi So?',
    description: 'Zaɓi biyu, amsa ɗaya, muhawarar abokai marar ƙarewa',
    scoreNoun: 'Wahala',
  },
  'hot-seat': {
    name: 'Kujerar Tambaya',
    description: 'Tambayoyin kai da ke ƙara zafin fira',
    scoreNoun: 'Zafi',
  },
  'story-harvest': {
    name: 'Girbin Labarai',
    description: 'Ku ba da labarai da abubuwan tunawa daga rayuwarku',
    scoreNoun: 'Sakin jiki',
  },
  'gratitude-garden': {
    name: 'Lambun Godiya',
    description: 'Tambayoyi don lura da raba albarkun yau da kullum',
    scoreNoun: 'Daɗin zuciya',
  },
  'virtue-charades': {
    name: 'Kwaikwayon Kyawawan Halaye',
    description: 'Nuna halaye da motsi yayin da abokai ke canka',
    scoreNoun: 'Ƙalubale',
    howToPlay: 'Juya kati, sannan ku kwaikwayi halin ba tare da magana ba na daƙiƙa 60 yayin da kowa ke canka.',
  },
  'draw-that': {
    name: 'Zana Wannan!',
    description: 'Zana abin yayin da ƙungiyarku ke canka',
    scoreNoun: 'Wuya',
    howToPlay: 'Zana abin cikin daƙiƙa 90 — ban da haruffa, lambobi ko magana.',
  },
  'two-truths-one-tale': {
    name: 'Gaskiya Biyu, Ƙage Ɗaya',
    description: 'Gano labarin ƙage a cikin na gaskiya',
    scoreNoun: 'Ruɗani',
    howToPlay: 'Ku ba da gajerun labarai uku kan jigon katin; sai rukunin su zaɓi wanda aka ƙaga.',
  },
  'sing-or-say': {
    name: 'Rera ko Faɗa',
    description: 'Raba waƙoƙi, addu’o’i da ayoyi masu ƙarfafawa',
    scoreNoun: 'Ƙarfin hali',
    howToPlay: 'Ku yi abin da katin ya ce — ko ku miƙa shi cikin ladabi ga wani abokin da zai iya.',
  },
  'kids-corner': {
    name: 'Kusurwar Yara',
    description: 'Tambayoyin wasa na musamman don ƙananan abokai',
    scoreNoun: 'Ban dariya',
  },
  'quote-quest': {
    name: 'Neman Mai Magana',
    description: 'Canka tushen shahararrun kalmomi masu tsarki',
    scoreNoun: 'Wahalar ganewa',
  },
  'dawn-breakers': {
    name: 'Masu Fasa Alfijir',
    description: 'Tambayoyi daga farkon Addinin mai cike da jarumta',
    scoreNoun: 'Wuya',
  },
  'exile-trails': {
    name: 'Hanyoyin Gudun Hijira',
    description: 'Bi tafiye-tafiyen Bahá’u’lláh ta hanyar tambayoyi',
    scoreNoun: 'Wuya',
  },
  'nineteen-days': {
    name: 'Kwana Sha Tara',
    description: 'Gwada saninku game da kalandar Badí’',
    scoreNoun: 'Wuya',
  },
  'around-the-world': {
    name: 'Zagayen Duniya',
    description: 'Ku bincika al’ummar Bahá’í ta duniya tare',
    scoreNoun: 'Sha’awar tafiya',
  },
  'huququllah': {
    name: 'Huqúqu’lláh',
    description: 'Ku koyi Haƙƙin Allah ta hanyar tambayoyi',
    scoreNoun: 'Wuya',
  },
  'memory-lane': {
    name: 'Hanyar Tunawa',
    description: 'Ku tuna lokutan da kuka fi so a rayuwar al’ummarmu',
    scoreNoun: 'Kewa',
  },
  'consultation-corner': {
    name: 'Kusurwar Shawara',
    description: 'Manyan tambayoyi don tattaunawar rukuni mai zurfi',
    scoreNoun: 'Zurfi',
  },
  'service-sprints': {
    name: 'Ayyukan Hidima',
    description: 'Ƙananan ayyukan hidima da za a gwada a wannan watan',
    scoreNoun: 'Ƙoƙari',
    howToPlay: 'Ɗauki kati ɗaya ku ƙudurta yin sa kafin Liyafa ta gaba.',
  },
  'future-visions': {
    name: 'Hangen Gaba',
    description: 'Ku hango gobe ku yi mafarki tare a fili',
    scoreNoun: 'Tunanin hange',
  },
  'feast-baha': {
    name: 'Bahá',
    description: 'Ƙawa — alfijir mai haske na shekara',
    scoreNoun: 'Zurfi',
  },
  'feast-jalal': {
    name: 'Jalál',
    description: 'Ɗaukaka — haske da ke taruwa ya cika',
    scoreNoun: 'Zurfi',
  },
  'feast-jamal': {
    name: 'Jamál',
    description: 'Kyau — alherin da ake gani a juna',
    scoreNoun: 'Zurfi',
  },
  'feast-azamat': {
    name: '’Aẓamat',
    description: 'Girma — faɗin da ya rungume mu',
    scoreNoun: 'Zurfi',
  },
  'feast-nur': {
    name: 'Núr',
    description: 'Haske — abin da ke haskaka hanya a hankali',
    scoreNoun: 'Zurfi',
  },
  'feast-rahmat': {
    name: 'Raḥmat',
    description: 'Rahama — tausasawa da ake bayarwa kyauta',
    scoreNoun: 'Zurfi',
  },
  'feast-kalimat': {
    name: 'Kalimát',
    description: 'Kalmomi — ƙarfin abin da muke faɗa',
    scoreNoun: 'Zurfi',
  },
  'feast-kamal': {
    name: 'Kamál',
    description: 'Kamala — cikar da muke girma zuwa gare ta',
    scoreNoun: 'Zurfi',
  },
  'feast-asma': {
    name: 'Asmá’',
    description: 'Sunaye — hanyoyi da yawa da muke sanin Allah',
    scoreNoun: 'Zurfi',
  },
  'feast-izzat': {
    name: '’Izzat',
    description: 'Ƙarfi — ƙarfi tare da tawali’u',
    scoreNoun: 'Zurfi',
  },
  'feast-mashiyyat': {
    name: 'Mashíyyat',
    description: 'Nufi — niyyar da ke motsa mu mu yi aiki',
    scoreNoun: 'Zurfi',
  },
  'feast-ilm': {
    name: '’Ilm',
    description: 'Ilimi — fahimta da ake rabawa cikin zumunci',
    scoreNoun: 'Zurfi',
  },
  'feast-qudrat': {
    name: 'Qudrat',
    description: 'Iko — iyawar da aka farkar don alheri',
    scoreNoun: 'Zurfi',
  },
  'feast-qawl': {
    name: 'Qawl',
    description: 'Furuci — kalmomin da ake faɗa da kulawa',
    scoreNoun: 'Zurfi',
  },
  'feast-masail': {
    name: 'Masá’il',
    description: 'Tambayoyi — yin tunani tare, ba tare da gaggawa ba',
    scoreNoun: 'Zurfi',
  },
  'feast-sharaf': {
    name: 'Sharaf',
    description: 'Daraja — mutuncin da muke ba kowa',
    scoreNoun: 'Zurfi',
  },
  'feast-sultan': {
    name: 'Sulṭán',
    description: 'Mulki — girman da ya wuce na duniya',
    scoreNoun: 'Zurfi',
  },
  'feast-mulk': {
    name: 'Mulk',
    description: 'Sarauta — duniyar da aka ba mu amana',
    scoreNoun: 'Zurfi',
  },
  'feast-ala': {
    name: '’Alá’',
    description: 'Maɗaukaka — natsuwar kololuwar Azumi',
    scoreNoun: 'Zurfi',
  },
};
