/**
 * Feast Cards — Gujarati deck metadata: name, description, score noun and
 * how-to-play for all 40 decks. Feast names stay in Latin letters; only
 * their meanings are translated.
 */
import type { DeckTranslation } from '@/lib/types';

export const guDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: 'સ્વાગત વર્તુળ',
    description: 'નવા મહેમાનો અને જૂના મિત્રો માટે સહેલી શરૂઆત',
    scoreNoun: 'ઊંડાણ',
  },
  'what-would-you-do': {
    name: 'તમે શું કરો?',
    description: 'ચર્ચા જગાવે તેવી કાલ્પનિક મૂંઝવણો',
    scoreNoun: 'સાહસ',
  },
  'would-you-rather': {
    name: 'તમે શું પસંદ કરશો?',
    description: 'બે વિકલ્પ, એક પસંદગી, અને મીઠી ચર્ચા',
    scoreNoun: 'કસોટી',
  },
  'hot-seat': {
    name: 'ગરમ ખુરશી',
    description: 'અંગત સવાલો, જે માહોલ ગરમાવે',
    scoreNoun: 'તીખાશ',
  },
  'story-harvest': {
    name: 'વાર્તાઓની લણણી',
    description: 'તમારા જીવનની યાદો અને કિસ્સા વહેંચો',
    scoreNoun: 'નિખાલસતા',
  },
  'gratitude-garden': {
    name: 'કૃતજ્ઞતાનો બગીચો',
    description: 'રોજના આશીર્વાદ ઓળખવા અને વહેંચવા માટેના પ્રશ્નો',
    scoreNoun: 'હૂંફ',
  },
  'virtue-charades': {
    name: 'સદ્ગુણ અભિનય',
    description: 'સદ્ગુણોનો અભિનય કરો, મિત્રો ઝટ ઓળખે',
    scoreNoun: 'પડકાર',
    howToPlay: 'એક કાર્ડ ખોલો, પછી 60 સેકન્ડ સુધી બોલ્યા વિના એ સદ્ગુણનો અભિનય કરો અને બાકીના ઓળખે.',
  },
  'draw-that': {
    name: 'દોરી બતાવો!',
    description: 'તમે સંકેત દોરો, તમારી ટીમ ઓળખે',
    scoreNoun: 'મુશ્કેલી',
    howToPlay: '90 સેકન્ડમાં સંકેત દોરો — અક્ષર નહીં, અંક નહીં, બોલવાનું નહીં.',
  },
  'two-truths-one-tale': {
    name: 'બે સાચી, એક ઉપજાવેલી',
    description: 'સાચી વાતો વચ્ચે ઘડી કાઢેલી વાર્તા પકડો',
    scoreNoun: 'ચતુરાઈ',
    howToPlay: 'કાર્ડના વિષય પર ત્રણ ટૂંકી વાર્તા કહો; ઉપજાવેલી કઈ, તે માટે સમૂહ મત આપે.',
  },
  'sing-or-say': {
    name: 'ગાઓ કે બોલો',
    description: 'ગીતો, પ્રાર્થનાઓ અને મનને ઊંચે લઈ જતી પંક્તિઓ વહેંચો',
    scoreNoun: 'હિંમત',
    howToPlay: 'કાર્ડ કહે તે કરો — અથવા હસતાં હસતાં કોઈ હિંમતવાન મિત્રને સોંપો.',
  },
  'kids-corner': {
    name: 'બાળકોનો ખૂણો',
    description: 'નાના દોસ્તો માટે ખાસ બનાવેલા મજાના સવાલો',
    scoreNoun: 'ગમ્મત',
  },
  'quote-quest': {
    name: 'વચનની શોધ',
    description: 'જાણીતાં પવિત્ર વચનોનો સ્રોત ઓળખો',
    scoreNoun: 'વિરલતા',
  },
  'dawn-breakers': {
    name: 'પ્રભાતના અગ્રદૂતો',
    description: 'ધર્મના શૌર્યભર્યા પ્રભાત વિશે પ્રશ્નોત્તરી',
    scoreNoun: 'કઠિનતા',
  },
  'exile-trails': {
    name: 'દેશનિકાલના માર્ગો',
    description: 'સવાલો દ્વારા બહાઉલ્લાહની યાત્રાઓને અનુસરો',
    scoreNoun: 'કઠિનતા',
  },
  'nineteen-days': {
    name: 'ઓગણીસ દિવસ',
    description: 'Badí’ પંચાંગ વિશેનું તમારું જ્ઞાન ચકાસો',
    scoreNoun: 'કઠિનતા',
  },
  'around-the-world': {
    name: 'વિશ્વની સફર',
    description: 'વિશ્વભરના બહાઈ સમુદાયને સાથે મળીને જાણો',
    scoreNoun: 'રખડપટ્ટી',
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: 'પ્રશ્નોત્તરી દ્વારા ઈશ્વરના અધિકાર વિશે જાણો',
    scoreNoun: 'કઠિનતા',
  },
  'memory-lane': {
    name: 'યાદોની ગલી',
    description: 'આપણા સામુદાયિક જીવનની મનગમતી પળો ફરી માણો',
    scoreNoun: 'સ્મરણ',
  },
  'consultation-corner': {
    name: 'પરામર્શનો ખૂણો',
    description: 'વિચારશીલ સામૂહિક વાતચીત માટે મોટા સવાલો',
    scoreNoun: 'ઊંડાણ',
  },
  'service-sprints': {
    name: 'સેવાની દોડ',
    description: 'આ મહિને અજમાવવા જેવાં સેવાનાં નાનાં કાર્યો',
    scoreNoun: 'પરિશ્રમ',
    howToPlay: 'એક કાર્ડ ખેંચો અને આગામી ફીસ્ટ પહેલાં તે પૂરું કરવાનો સંકલ્પ કરો.',
  },
  'future-visions': {
    name: 'ભવિષ્યનાં સપનાં',
    description: 'આવતી કાલની કલ્પના કરો અને સાથે મળી સપનાં જુઓ',
    scoreNoun: 'કલ્પના',
  },
  'feast-baha': { name: 'Bahá', description: 'વૈભવ — વર્ષનું ઝળહળતું પ્રભાત', scoreNoun: 'ઊંડાણ' },
  'feast-jalal': { name: 'Jalál', description: 'મહિમા — પૂર્ણતા તરફ ભેગો થતો પ્રકાશ', scoreNoun: 'ઊંડાણ' },
  'feast-jamal': { name: 'Jamál', description: 'સૌંદર્ય — એકબીજામાં દેખાતી કૃપા', scoreNoun: 'ઊંડાણ' },
  'feast-azamat': { name: "'Aẓamat", description: 'ભવ્યતા — આપણને ધારણ કરતી વિશાળતા', scoreNoun: 'ઊંડાણ' },
  'feast-nur': { name: 'Núr', description: 'પ્રકાશ — જે ચૂપચાપ માર્ગ અજવાળે છે', scoreNoun: 'ઊંડાણ' },
  'feast-rahmat': { name: 'Raḥmat', description: 'દયા — છૂટા હાથે અપાતી કોમળતા', scoreNoun: 'ઊંડાણ' },
  'feast-kalimat': { name: 'Kalimát', description: 'શબ્દો — આપણે જે બોલીએ તેની શક્તિ', scoreNoun: 'ઊંડાણ' },
  'feast-kamal': { name: 'Kamál', description: 'પરિપૂર્ણતા — જે સંપૂર્ણતા તરફ આપણે વિકસીએ છીએ', scoreNoun: 'ઊંડાણ' },
  'feast-asma': { name: "Asmá'", description: 'નામો — દિવ્યતાને ઓળખવાની અનેક રીતો', scoreNoun: 'ઊંડાણ' },
  'feast-izzat': { name: "'Izzat", description: 'પરાક્રમ — નમ્રતા સાથે ધારણ કરેલું બળ', scoreNoun: 'ઊંડાણ' },
  'feast-mashiyyat': { name: 'Mashíyyat', description: 'ઇચ્છા — આપણને કર્મ તરફ પ્રેરતો સંકલ્પ', scoreNoun: 'ઊંડાણ' },
  'feast-ilm': { name: "'Ilm", description: 'જ્ઞાન — સંગતમાં વહેંચાતી સમજ', scoreNoun: 'ઊંડાણ' },
  'feast-qudrat': { name: 'Qudrat', description: 'સામર્થ્ય — ભલાઈ માટે જાગેલી ક્ષમતા', scoreNoun: 'ઊંડાણ' },
  'feast-qawl': { name: 'Qawl', description: 'વાણી — કાળજીથી અર્પેલા શબ્દો', scoreNoun: 'ઊંડાણ' },
  'feast-masail': { name: "Masá'il", description: 'પ્રશ્નો — ઉતાવળ વિના, સાથે મળીને વિસ્મય', scoreNoun: 'ઊંડાણ' },
  'feast-sharaf': { name: 'Sharaf', description: 'સન્માન — જે ગૌરવ આપણે સૌને આપીએ છીએ', scoreNoun: 'ઊંડાણ' },
  'feast-sultan': { name: 'Sulṭán', description: 'સાર્વભૌમત્વ — સંસારથી પર એવી મહાનતા', scoreNoun: 'ઊંડાણ' },
  'feast-mulk': { name: 'Mulk', description: 'રાજ્ય — આપણને સોંપાયેલું પૃથ્વીલોક', scoreNoun: 'ઊંડાણ' },
  'feast-ala': { name: "'Alá'", description: 'ઉદાત્તતા — ઉપવાસની શાંત ઊંચાઈઓ', scoreNoun: 'ઊંડાણ' },
};
