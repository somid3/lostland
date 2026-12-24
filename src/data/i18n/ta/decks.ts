/**
 * Feast Cards — Tamil deck metadata: all 40 decks.
 * Feast names stay as the sacred transliterations; only the meaning and
 * the score noun are translated. Modern written Tamil.
 */
import type { DeckTranslation } from '@/lib/types';

export const taDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: 'வரவேற்பு வட்டம்',
    description: 'புதியவர்களுக்கும் பழைய நண்பர்களுக்கும் எளிய தொடக்கங்கள்',
    scoreNoun: 'ஆழம்',
  },
  'what-would-you-do': {
    name: 'நீங்கள் என்ன செய்வீர்கள்?',
    description: 'கலகலப்பான கலந்துரையாடலைத் தூண்டும் கற்பனைச் சூழல்கள்',
    scoreNoun: 'துணிச்சல்',
  },
  'would-you-rather': {
    name: 'எது உங்கள் தேர்வு?',
    description: 'இரண்டு வாய்ப்புகள், ஒரு தேர்வு, முடிவில்லா நட்பு விவாதம்',
    scoreNoun: 'கடினம்',
  },
  'hot-seat': {
    name: 'சூடான இருக்கை',
    description: 'சூட்டைக் கூட்டும் தனிப்பட்ட கேள்விகள்',
    scoreNoun: 'காரம்',
  },
  'story-harvest': {
    name: 'கதை அறுவடை',
    description: 'உங்கள் வாழ்க்கையின் நினைவுகளையும் கதைகளையும் பகிருங்கள்',
    scoreNoun: 'மனத்திறப்பு',
  },
  'gratitude-garden': {
    name: 'நன்றித் தோட்டம்',
    description: 'அன்றாட ஆசிகளைக் கவனித்துப் பகிர உதவும் தூண்டுதல்கள்',
    scoreNoun: 'இதம்',
  },
  'virtue-charades': {
    name: 'நற்பண்பு நடிப்பு',
    description: 'நற்பண்புகளை நடித்துக் காட்ட, நண்பர்கள் விரைவாக ஊகிக்கட்டும்',
    scoreNoun: 'சவால்',
    howToPlay: 'அட்டையைத் திருப்பி, மற்றவர்கள் ஊகிக்கும் வரை 60 வினாடிகள் பேசாமல் அந்தப் பண்பை நடித்துக் காட்டுங்கள்.',
  },
  'draw-that': {
    name: 'அதை வரையுங்கள்!',
    description: 'குறிப்பை வரையுங்கள், உங்கள் அணி ஊகிக்கட்டும்',
    scoreNoun: 'கடினம்',
    howToPlay: '90 வினாடிகளில் குறிப்பை வரையுங்கள் — எழுத்துகள், எண்கள், பேச்சு எதுவும் கூடாது.',
  },
  'two-truths-one-tale': {
    name: 'இரண்டு உண்மை, ஒரு கற்பனை',
    description: 'உண்மைக் கதைகளுக்கு நடுவே இட்டுக்கட்டியதைக் கண்டுபிடியுங்கள்',
    scoreNoun: 'தந்திரம்',
    howToPlay: 'அட்டையின் தலைப்பில் மூன்று சிறு கதைகள் சொல்லுங்கள்; கற்பனைக் கதை எது என்று குழு வாக்களிக்கும்.',
  },
  'sing-or-say': {
    name: 'பாடு அல்லது சொல்',
    description: 'பாடல்கள், பிரார்த்தனைகள், மனத்தை உயர்த்தும் வரிகளைப் பகிருங்கள்',
    scoreNoun: 'தைரியம்',
    howToPlay: 'அட்டை கேட்பதைச் செய்யுங்கள் — அல்லது ஒரு துணிச்சலான நண்பருக்கு நயமாகக் கொடுங்கள்.',
  },
  'kids-corner': {
    name: 'குழந்தைகள் மூலை',
    description: 'சின்னஞ்சிறு நண்பர்களுக்கென்றே அமைந்த விளையாட்டுக் கேள்விகள்',
    scoreNoun: 'குறும்பு',
  },
  'quote-quest': {
    name: 'மேற்கோள் தேடல்',
    description: 'புகழ்பெற்ற புனிதச் சொற்கள் எங்கிருந்து வந்தவை என்று ஊகியுங்கள்',
    scoreNoun: 'அரிதான தன்மை',
  },
  'dawn-breakers': {
    name: 'விடியல் வீரர்கள்',
    description: 'சமயத்தின் வீர விடியலிலிருந்து வினாடி வினா',
    scoreNoun: 'கடினம்',
  },
  'exile-trails': {
    name: 'நாடுகடத்தல் தடங்கள்',
    description: 'பஹாவுல்லாவின் பயணங்களை வினாடி வினா வழியே பின்தொடருங்கள்',
    scoreNoun: 'கடினம்',
  },
  'nineteen-days': {
    name: 'பத்தொன்பது நாட்கள்',
    description: 'பதீ நாட்காட்டி பற்றிய உங்கள் அறிவைச் சோதியுங்கள்',
    scoreNoun: 'கடினம்',
  },
  'around-the-world': {
    name: 'உலகம் சுற்றி',
    description: 'உலகளாவிய பஹாய் சமூகத்தைச் சேர்ந்து அறியுங்கள்',
    scoreNoun: 'பயண ஆர்வம்',
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: 'கடவுளின் உரிமை பற்றி வினாடி வினா வழியே அறியுங்கள்',
    scoreNoun: 'கடினம்',
  },
  'memory-lane': {
    name: 'நினைவுப் பாதை',
    description: 'நம் சமூக வாழ்வின் இனிய தருணங்களை மீண்டும் வாழுங்கள்',
    scoreNoun: 'ஏக்கம்',
  },
  'consultation-corner': {
    name: 'ஆலோசனை மூலை',
    description: 'சிந்தனைமிக்க குழு உரையாடலுக்கான பெரிய கேள்விகள்',
    scoreNoun: 'ஆழம்',
  },
  'service-sprints': {
    name: 'சேவைத் துளிகள்',
    description: 'இந்த மாதம் முயன்று பார்க்கச் சிறு சேவைச் செயல்கள்',
    scoreNoun: 'முயற்சி',
    howToPlay: 'ஒரு அட்டையை எடுத்து, அடுத்த விருந்துக்குள் அதைச் செய்ய உறுதிகொள்ளுங்கள்.',
  },
  'future-visions': {
    name: 'எதிர்காலக் காட்சிகள்',
    description: 'நாளையைக் கற்பனை செய்து, சேர்ந்து உரக்கக் கனவு காணுங்கள்',
    scoreNoun: 'கற்பனை',
  },

  /* The 19 Nineteen-Day Feast decks. */
  'feast-baha': { name: 'Bahá', description: 'பிரகாசம் — ஆண்டின் ஒளிமிக்க விடியல்', scoreNoun: 'ஆழம்' },
  'feast-jalal': { name: 'Jalál', description: 'மகிமை — நிறைவை நோக்கித் திரளும் ஒளி', scoreNoun: 'ஆழம்' },
  'feast-jamal': { name: 'Jamál', description: 'அழகு — ஒருவரில் ஒருவர் காணும் அருள்', scoreNoun: 'ஆழம்' },
  'feast-azamat': { name: "'Aẓamat", description: 'மாட்சி — நம்மைத் தாங்கும் பேரகலம்', scoreNoun: 'ஆழம்' },
  'feast-nur': { name: 'Núr', description: 'ஒளி — அமைதியாக வழியை ஒளிரச் செய்வது', scoreNoun: 'ஆழம்' },
  'feast-rahmat': { name: 'Raḥmat', description: 'கருணை — மனமுவந்து தரும் மென்மை', scoreNoun: 'ஆழம்' },
  'feast-kalimat': { name: 'Kalimát', description: 'சொற்கள் — நாம் சொல்வதன் ஆற்றல்', scoreNoun: 'ஆழம்' },
  'feast-kamal': { name: 'Kamál', description: 'பூரணம் — நாம் வளர்ந்து அடைய முயலும் முழுமை', scoreNoun: 'ஆழம்' },
  'feast-asma': { name: "Asmá'", description: 'திருநாமங்கள் — தெய்வீகத்தை நாம் அறியும் பல வழிகள்', scoreNoun: 'ஆழம்' },
  'feast-izzat': { name: "'Izzat", description: 'வலிமை — பணிவுடன் தாங்கும் உறுதி', scoreNoun: 'ஆழம்' },
  'feast-mashiyyat': { name: 'Mashíyyat', description: 'சித்தம் — நம்மைச் செயலுக்கு நகர்த்தும் நோக்கம்', scoreNoun: 'ஆழம்' },
  'feast-ilm': { name: "'Ilm", description: 'அறிவு — தோழமையில் பகிரும் புரிதல்', scoreNoun: 'ஆழம்' },
  'feast-qudrat': { name: 'Qudrat', description: 'ஆற்றல் — நன்மைக்காக விழித்தெழும் திறன்', scoreNoun: 'ஆழம்' },
  'feast-qawl': { name: 'Qawl', description: 'பேச்சு — அக்கறையுடன் சொல்லும் சொற்கள்', scoreNoun: 'ஆழம்' },
  'feast-masail': { name: "Masá'il", description: 'கேள்விகள் — அவசரமின்றிச் சேர்ந்து வியத்தல்', scoreNoun: 'ஆழம்' },
  'feast-sharaf': { name: 'Sharaf', description: 'கண்ணியம் — அனைவருக்கும் அளிக்கும் மதிப்பு', scoreNoun: 'ஆழம்' },
  'feast-sultan': { name: 'Sulṭán', description: 'இறையாண்மை — உலகியலுக்கு அப்பாற்பட்ட மேன்மை', scoreNoun: 'ஆழம்' },
  'feast-mulk': { name: 'Mulk', description: 'ஆட்சிப்பரப்பு — நம்மிடம் ஒப்படைக்கப்பட்ட பூவுலகு', scoreNoun: 'ஆழம்' },
  'feast-ala': { name: "'Alá'", description: 'உயர்வு — நோன்பின் அமைதியான சிகரங்கள்', scoreNoun: 'ஆழம்' },
};
