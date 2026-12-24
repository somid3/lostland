/**
 * Feast Cards — Swahili deck names, descriptions, score nouns and how-to-play.
 * Score nouns are short so they read well after "kwa" ("zimepangwa kwa …").
 * Feast names stay as transliterated; only their meanings are translated.
 */
import type { DeckTranslation } from '@/lib/types';

export const swDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: 'Duara la Ukaribisho',
    description: 'Maswali mepesi kwa wageni na marafiki wa zamani',
    scoreNoun: 'Kina',
  },
  'what-would-you-do': {
    name: 'Ungefanya Nini?',
    description: 'Hali za kufikirika za kuamsha mazungumzo motomoto',
    scoreNoun: 'Ujasiri',
  },
  'would-you-rather': {
    name: 'Ungechagua Lipi?',
    description: 'Chaguo mbili, uamuzi mmoja, mijadala ya kirafiki isiyoisha',
    scoreNoun: 'Ugumu',
  },
  'hot-seat': {
    name: 'Kiti Moto',
    description: 'Maswali binafsi yanayopandisha joto',
    scoreNoun: 'Ukali',
  },
  'story-harvest': {
    name: 'Mavuno ya Hadithi',
    description: 'Shiriki kumbukumbu na hadithi za maisha yako',
    scoreNoun: 'Uwazi',
  },
  'gratitude-garden': {
    name: 'Bustani ya Shukrani',
    description: 'Maswali ya kutambua na kushiriki baraka za kila siku',
    scoreNoun: 'Upendo',
  },
  'virtue-charades': {
    name: 'Maigizo ya Sifa Njema',
    description: 'Igiza sifa njema huku marafiki wakikisia haraka',
    scoreNoun: 'Changamoto',
    howToPlay: 'Funua kadi, kisha igiza sifa hiyo bila kusema kwa sekunde 60 huku wote wakikisia.',
  },
  'draw-that': {
    name: 'Chora Hicho!',
    description: 'Chora dokezo huku timu yako ikikisia',
    scoreNoun: 'Ugumu',
    howToPlay: 'Chora dokezo ndani ya sekunde 90 — bila herufi, namba wala kuongea.',
  },
  'two-truths-one-tale': {
    name: 'Kweli Mbili, Hadithi Moja',
    description: 'Gundua hadithi ya kubuni kati ya zile za kweli',
    scoreNoun: 'Ujanja',
    howToPlay: 'Simulia visa vitatu vifupi kuhusu mada ya kadi; kikundi kinapigia kura kile cha kubuni.',
  },
  'sing-or-say': {
    name: 'Imba au Sema',
    description: 'Shiriki nyimbo, sala na aya unazozipenda zinazoinua moyo',
    scoreNoun: 'Ushupavu',
    howToPlay: 'Fanya kile kadi inachoomba — au mpe rafiki jasiri kwa upole.',
  },
  'kids-corner': {
    name: 'Kona ya Watoto',
    description: 'Maswali ya kuchezea yaliyotungwa kwa ajili ya marafiki wadogo',
    scoreNoun: 'Vichekesho',
  },
  'quote-quest': {
    name: 'Msako wa Nukuu',
    description: 'Kisia chanzo cha maneno matakatifu mashuhuri',
    scoreNoun: 'Uadimu',
  },
  'dawn-breakers': {
    name: 'Watangulizi wa Alfajiri',
    description: 'Maswali kutoka mapambazuko ya kishujaa ya Imani',
    scoreNoun: 'Ugumu',
  },
  'exile-trails': {
    name: 'Njia za Uhamisho',
    description: "Fuata safari za Bahá'u'lláh kupitia maswali",
    scoreNoun: 'Ugumu',
  },
  'nineteen-days': {
    name: 'Siku Kumi na Tisa',
    description: "Pima ujuzi wako wa kalenda ya Badí'",
    scoreNoun: 'Ugumu',
  },
  'around-the-world': {
    name: 'Kote Ulimwenguni',
    description: "Ichunguzeni pamoja jumuiya ya Bahá'í ya ulimwengu",
    scoreNoun: 'Uzururaji',
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: 'Jifunze kuhusu Haki ya Mungu kupitia maswali',
    scoreNoun: 'Ugumu',
  },
  'memory-lane': {
    name: 'Njia ya Kumbukumbu',
    description: 'Ishi tena nyakati tamu za maisha ya jumuiya yetu',
    scoreNoun: 'Ukumbusho',
  },
  'consultation-corner': {
    name: 'Kona ya Mashauriano',
    description: 'Maswali makubwa kwa mazungumzo ya kina ya kikundi',
    scoreNoun: 'Kina',
  },
  'service-sprints': {
    name: 'Mbio za Huduma',
    description: 'Matendo madogo ya huduma ya kujaribu mwezi huu',
    scoreNoun: 'Juhudi',
    howToPlay: 'Chota kadi moja na uahidi kuitekeleza kabla ya Sikukuu ijayo.',
  },
  'future-visions': {
    name: 'Maono ya Kesho',
    description: 'Fikirieni kesho na muote kwa sauti pamoja',
    scoreNoun: 'Ubunifu',
  },

  /* The 19 Feast decks: names stay, meanings are translated. */
  'feast-baha': { name: 'Bahá', description: 'Fahari — mapambazuko yanayong’aa ya mwaka', scoreNoun: 'Kina' },
  'feast-jalal': { name: 'Jalál', description: 'Utukufu — nuru inayofikia ukamilifu', scoreNoun: 'Kina' },
  'feast-jamal': { name: 'Jamál', description: 'Uzuri — neema tunayoiona kwa kila mmoja wetu', scoreNoun: 'Kina' },
  'feast-azamat': { name: "'Aẓamat", description: 'Adhama — upana unaotubeba', scoreNoun: 'Kina' },
  'feast-nur': { name: 'Núr', description: 'Nuru — inayoangaza njia kimyakimya', scoreNoun: 'Kina' },
  'feast-rahmat': { name: 'Raḥmat', description: 'Rehema — upole unaotolewa bure', scoreNoun: 'Kina' },
  'feast-kalimat': { name: 'Kalimát', description: 'Maneno — nguvu ya kile tunachosema', scoreNoun: 'Kina' },
  'feast-kamal': { name: 'Kamál', description: 'Ukamilifu — utimilifu tunaoukulia', scoreNoun: 'Kina' },
  'feast-asma': { name: "Asmá'", description: 'Majina — njia nyingi za kumjua Mwenyezi Mungu', scoreNoun: 'Kina' },
  'feast-izzat': { name: "'Izzat", description: 'Uweza — nguvu inayobebwa kwa unyenyekevu', scoreNoun: 'Kina' },
  'feast-mashiyyat': { name: 'Mashíyyat', description: 'Matakwa — nia inayotusukuma kutenda', scoreNoun: 'Kina' },
  'feast-ilm': { name: "'Ilm", description: 'Elimu — ufahamu unaoshirikiwa kwa undugu', scoreNoun: 'Kina' },
  'feast-qudrat': { name: 'Qudrat', description: 'Nguvu — uwezo ulioamshwa kwa ajili ya mema', scoreNoun: 'Kina' },
  'feast-qawl': { name: 'Qawl', description: 'Usemi — maneno yanayotolewa kwa uangalifu', scoreNoun: 'Kina' },
  'feast-masail': { name: "Masá'il", description: 'Maswali — kutafakari pamoja bila haraka', scoreNoun: 'Kina' },
  'feast-sharaf': { name: 'Sharaf', description: 'Heshima — hadhi tunayowapa wote', scoreNoun: 'Kina' },
  'feast-sultan': { name: 'Sulṭán', description: 'Enzi — ukuu unaopita mambo ya dunia', scoreNoun: 'Kina' },
  'feast-mulk': { name: 'Mulk', description: 'Milki — ulimwengu wa dunia tuliokabidhiwa', scoreNoun: 'Kina' },
  'feast-ala': { name: "'Alá'", description: 'Utukuko — vilele tulivu vya Mfungo', scoreNoun: 'Kina' },
};
