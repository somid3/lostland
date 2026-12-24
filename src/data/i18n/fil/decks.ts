/**
 * Feast Cards — Filipino deck metadata. Natural, warm Filipino; common English
 * loanwords kept (Hot Seat, Trivia, Charades). Feast names keep Latin forms.
 */
import type { DeckTranslation } from '@/lib/types';

export const filDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: 'Bilog ng Pagbati',
    description: 'Magagaan na tanong para sa bago at dating kaibigan',
    scoreNoun: 'Lalim',
  },
  'what-would-you-do': {
    name: 'Ano ang Gagawin Mo?',
    description: 'Mga kunwaring sitwasyon para sa masiglang talakayan',
    scoreNoun: 'Tapang',
  },
  'would-you-rather': {
    name: 'Alin ang Pipiliin Mo?',
    description: 'Dalawang pagpipilian, isang sagot, walang katapusang debate',
    scoreNoun: 'Hirap',
  },
  'hot-seat': {
    name: 'Hot Seat',
    description: 'Mga personal na tanong na nagpapainit ng usapan',
    scoreNoun: 'Anghang',
  },
  'story-harvest': {
    name: 'Ani ng Kuwento',
    description: 'Magbahagi ng mga alaala at kuwento ng buhay',
    scoreNoun: 'Pagbubukas-loob',
  },
  'gratitude-garden': {
    name: 'Hardin ng Pasasalamat',
    description: 'Mapansin at ibahagi ang mga pagpapala sa araw-araw',
    scoreNoun: 'Init ng Puso',
  },
  'virtue-charades': {
    name: 'Charades ng Birtud',
    description: 'Isadula ang mga birtud habang nanghuhula ang mga kaibigan',
    scoreNoun: 'Hamon',
    howToPlay: 'Buksan ang kard, saka isadula ang birtud nang walang salita sa loob ng 60 segundo habang nanghuhula ang lahat.',
  },
  'draw-that': {
    name: 'Iguhit Mo!',
    description: 'Iguhit ang pahiwatig habang nanghuhula ang kakampi mo',
    scoreNoun: 'Hirap',
    howToPlay: 'Iguhit ang pahiwatig sa loob ng 90 segundo — bawal ang letra, numero at pagsasalita.',
  },
  'two-truths-one-tale': {
    name: 'Dalawang Totoo, Isang Imbento',
    description: 'Hulihin ang gawa-gawang kuwento sa mga totoo',
    scoreNoun: 'Panlilinlang',
    howToPlay: 'Magkuwento ng tatlong maikling kuwento tungkol sa tema ng kard; pagbobotohan ng grupo ang imbento.',
  },
  'sing-or-say': {
    name: 'Awitin o Sambitin',
    description: 'Magbahagi ng mga awit, panalangin at paboritong talata',
    scoreNoun: 'Lakas ng Loob',
    howToPlay: 'Gawin ang hinihingi ng kard — o magalang na ipasa ito sa isang matapang na kaibigan.',
  },
  'kids-corner': {
    name: 'Sulok ng mga Bata',
    description: 'Masasayang tanong para talaga sa mga batang kaibigan',
    scoreNoun: 'Kakulitan',
  },
  'quote-quest': {
    name: 'Hanap-Sipi',
    description: 'Hulaan ang pinagmulan ng mga kilalang banal na salita',
    scoreNoun: 'Pagkabihira',
  },
  'dawn-breakers': {
    name: 'Mga Tagapagdala ng Bukang-Liwayway',
    description: 'Trivia mula sa magiting na bukang-liwayway ng Pananampalataya',
    scoreNoun: 'Antas ng Hirap',
  },
  'exile-trails': {
    name: 'Landas ng Pagpapatapon',
    description: "Sundan ang paglalakbay ni Bahá'u'lláh sa mga tanong na trivia",
    scoreNoun: 'Antas ng Hirap',
  },
  'nineteen-days': {
    name: 'Labinsiyam na Araw',
    description: "Subukin ang alam mo sa kalendaryong Badí'",
    scoreNoun: 'Antas ng Hirap',
  },
  'around-the-world': {
    name: 'Sa Buong Mundo',
    description: "Sama-samang tuklasin ang pandaigdigang komunidad Bahá'í",
    scoreNoun: 'Hilig Maglakbay',
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: 'Alamin ang Karapatan ng Diyos sa mga tanong na trivia',
    scoreNoun: 'Antas ng Hirap',
  },
  'memory-lane': {
    name: 'Balik-Alaala',
    description: 'Balikan ang mga paboritong sandali ng buhay-komunidad',
    scoreNoun: 'Nostalgia',
  },
  'consultation-corner': {
    name: 'Sulok ng Sanggunian',
    description: 'Malalaking tanong para sa mapag-isip na usapan ng grupo',
    scoreNoun: 'Lalim',
  },
  'service-sprints': {
    name: 'Mabilisang Paglilingkod',
    description: 'Maliliit na gawa ng paglilingkod na susubukan ngayong buwan',
    scoreNoun: 'Pagsisikap',
    howToPlay: 'Bumunot ng isang kard at panindigan ito bago ang susunod na Kapistahan.',
  },
  'future-visions': {
    name: 'Tanaw sa Hinaharap',
    description: 'Ilarawan ang bukas at sabay-sabay na mangarap',
    scoreNoun: 'Imahinasyon',
  },
  'feast-baha': { name: 'Bahá', description: 'Karilagan — ang maningning na bukang-liwayway ng taon', scoreNoun: 'Lalim' },
  'feast-jalal': { name: 'Jalál', description: 'Kaluwalhatian — liwanag na nabubuo nang ganap', scoreNoun: 'Lalim' },
  'feast-jamal': { name: 'Jamál', description: 'Kagandahan — biyayang nakikita sa isa’t isa', scoreNoun: 'Lalim' },
  'feast-azamat': { name: "'Aẓamat", description: 'Karingalan — ang lawak na kumakalinga sa atin', scoreNoun: 'Lalim' },
  'feast-nur': { name: 'Núr', description: 'Liwanag — ang tahimik na tumatanglaw sa daan', scoreNoun: 'Lalim' },
  'feast-rahmat': { name: 'Raḥmat', description: 'Awa — kahinahunang kusang ibinibigay', scoreNoun: 'Lalim' },
  'feast-kalimat': { name: 'Kalimát', description: 'Mga Salita — ang bisa ng ating sinasabi', scoreNoun: 'Lalim' },
  'feast-kamal': { name: 'Kamál', description: 'Kasakdalan — ang kabuuang ating inaabot', scoreNoun: 'Lalim' },
  'feast-asma': { name: "Asmá'", description: 'Mga Pangalan — ang maraming paraan ng pagkilala sa Diyos', scoreNoun: 'Lalim' },
  'feast-izzat': { name: "'Izzat", description: 'Kapangyarihan — lakas na may kababaang-loob', scoreNoun: 'Lalim' },
  'feast-mashiyyat': { name: 'Mashíyyat', description: 'Kalooban — hangaring nagtutulak sa ating kumilos', scoreNoun: 'Lalim' },
  'feast-ilm': { name: "'Ilm", description: 'Kaalaman — pag-unawang pinagsasaluhan sa pagkakaibigan', scoreNoun: 'Lalim' },
  'feast-qudrat': { name: 'Qudrat', description: 'Lakas — kakayahang ginising para sa kabutihan', scoreNoun: 'Lalim' },
  'feast-qawl': { name: 'Qawl', description: 'Pananalita — mga salitang inihahandog nang may ingat', scoreNoun: 'Lalim' },
  'feast-masail': { name: "Masá'il", description: 'Mga Tanong — sama-samang pagninilay, walang pagmamadali', scoreNoun: 'Lalim' },
  'feast-sharaf': { name: 'Sharaf', description: 'Karangalan — dignidad na iniaabot sa lahat', scoreNoun: 'Lalim' },
  'feast-sultan': { name: 'Sulṭán', description: 'Paghahari — kadakilaang higit sa makamundo', scoreNoun: 'Lalim' },
  'feast-mulk': { name: 'Mulk', description: 'Nasasakupan — ang daigdig na ipinagkatiwala sa atin', scoreNoun: 'Lalim' },
  'feast-ala': { name: "'Alá'", description: 'Kataasan — ang payapang tugatog ng Pag-aayuno', scoreNoun: 'Lalim' },
};
