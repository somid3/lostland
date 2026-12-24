/**
 * Feast Cards — Telugu deck metadata, all 40 decks.
 * Register: warm, inviting, polite మీరు forms, in Telugu script.
 * Feast names (Bahá, Jalál, …) stay in Latin letters; only meanings are translated.
 */
import type { DeckTranslation } from '@/lib/types';

export const teDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: 'స్వాగత వలయం',
    description: 'కొత్తవారికీ పాత మిత్రులకూ సులువైన మొదటి ప్రశ్నలు',
    scoreNoun: 'లోతు',
  },
  'what-would-you-do': {
    name: 'మీరైతే ఏం చేస్తారు?',
    description: 'ఉత్సాహమైన చర్చను రేకెత్తించే ఊహాజనిత సందిగ్ధాలు',
    scoreNoun: 'సాహసం',
  },
  'would-you-rather': {
    name: 'ఏది ఎంచుకుంటారు?',
    description: 'రెండు ఎంపికలు, ఒక నిర్ణయం, స్నేహపూర్వక వాదన',
    scoreNoun: 'చిక్కు',
  },
  'hot-seat': {
    name: 'హాట్ సీట్',
    description: 'కాస్త వేడి పుట్టించే వ్యక్తిగత ప్రశ్నలు',
    scoreNoun: 'ఘాటు',
  },
  'story-harvest': {
    name: 'కథల పంట',
    description: 'మీ జీవితంలోని జ్ఞాపకాలు, కథలు పంచుకోండి',
    scoreNoun: 'మనసు విప్పడం',
  },
  'gratitude-garden': {
    name: 'కృతజ్ఞతా తోట',
    description: 'రోజూ దక్కే ఆశీర్వాదాలను గమనించి పంచుకోండి',
    scoreNoun: 'ఆప్యాయత',
  },
  'virtue-charades': {
    name: 'సద్గుణాల మూకాభినయం',
    description: 'సద్గుణాలను అభినయించండి, మిత్రులు చకచకా ఊహిస్తారు',
    scoreNoun: 'సవాలు',
    howToPlay:
      'ఒక కార్డు తిప్పి, అందరూ ఊహిస్తుండగా 60 సెకన్ల పాటు మాట్లాడకుండా ఆ సద్గుణాన్ని అభినయించండి.',
  },
  'draw-that': {
    name: 'బొమ్మ గీయండి!',
    description: 'మీరు క్లూని గీస్తుంటే మీ జట్టు ఊహిస్తుంది',
    scoreNoun: 'కష్టం',
    howToPlay: '90 సెకన్లలో క్లూని బొమ్మగా గీయండి — అక్షరాలు, అంకెలు, మాటలు వద్దు.',
  },
  'two-truths-one-tale': {
    name: 'రెండు నిజాలు, ఒక కల్పన',
    description: 'నిజమైన వాటి మధ్య కల్పించిన కథను పట్టుకోండి',
    scoreNoun: 'మాయ',
    howToPlay:
      'కార్డులోని విషయంపై మూడు చిన్న కథలు చెప్పండి; కల్పించినది ఏదో బృందం ఓటు వేస్తుంది.',
  },
  'sing-or-say': {
    name: 'పాడండి లేదా చెప్పండి',
    description: 'పాటలు, ప్రార్థనలు, మనసును ఉత్తేజపరిచే వాక్యాలు పంచుకోండి',
    scoreNoun: 'ధైర్యం',
    howToPlay: 'కార్డు అడిగింది చేయండి — లేదా మర్యాదగా ఒక ధైర్యవంతుడైన మిత్రుడికి అప్పగించండి.',
  },
  'kids-corner': {
    name: 'పిల్లల మూల',
    description: 'చిన్నారి మిత్రుల కోసం ప్రత్యేకంగా సరదా ప్రశ్నలు',
    scoreNoun: 'అల్లరి',
  },
  'quote-quest': {
    name: 'సూక్తుల అన్వేషణ',
    description: 'ప్రసిద్ధ పవిత్ర వాక్కులు ఎక్కడివో ఊహించండి',
    scoreNoun: 'అరుదుదనం',
  },
  'dawn-breakers': {
    name: 'డాన్-బ్రేకర్స్',
    description: 'ధర్మం యొక్క వీరోచిత ఉషోదయం నుండి క్విజ్ ప్రశ్నలు',
    scoreNoun: 'కఠినత',
  },
  'exile-trails': {
    name: 'ప్రవాస బాటలు',
    description: 'ప్రశ్నల ద్వారా బహాఉల్లా ప్రయాణాలను అనుసరించండి',
    scoreNoun: 'కఠినత',
  },
  'nineteen-days': {
    name: 'పందొమ్మిది రోజులు',
    description: "బదీ క్యాలెండర్‌పై మీ జ్ఞానాన్ని పరీక్షించుకోండి",
    scoreNoun: 'కఠినత',
  },
  'around-the-world': {
    name: 'ప్రపంచం చుట్టూ',
    description: 'ప్రపంచవ్యాప్త బహాయి సమాజాన్ని కలిసి అన్వేషించండి',
    scoreNoun: 'యాత్రాసక్తి',
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: 'ప్రశ్నల ద్వారా భగవంతుని హక్కు గురించి తెలుసుకోండి',
    scoreNoun: 'కఠినత',
  },
  'memory-lane': {
    name: 'జ్ఞాపకాల బాట',
    description: 'మన సమాజ జీవితంలోని ప్రియమైన క్షణాలను మళ్ళీ ఆస్వాదించండి',
    scoreNoun: 'పాత జ్ఞాపకం',
  },
  'consultation-corner': {
    name: 'సంప్రదింపుల మూల',
    description: 'ఆలోచనాత్మక బృంద సంభాషణ కోసం పెద్ద ప్రశ్నలు',
    scoreNoun: 'లోతు',
  },
  'service-sprints': {
    name: 'సేవా పరుగులు',
    description: 'ఈ నెలలో ప్రయత్నించదగ్గ చిన్న సేవా కార్యాలు',
    scoreNoun: 'శ్రమ',
    howToPlay: 'ఒక కార్డు తీసి, తదుపరి విందులోపు అది చేస్తానని నిశ్చయించుకోండి.',
  },
  'future-visions': {
    name: 'భవిష్యత్ దర్శనాలు',
    description: 'రేపటిని ఊహించి, కలిసి కలలను బయటకు చెప్పండి',
    scoreNoun: 'ఊహాశక్తి',
  },

  /* --- పందొమ్మిది రోజుల విందుల 19 డెక్‌లు. పేర్లు అనువదించబడవు. --- */
  'feast-baha': { name: 'Bahá', description: 'వైభవం — సంవత్సరపు ప్రకాశవంతమైన ఉషోదయం', scoreNoun: 'లోతు' },
  'feast-jalal': { name: 'Jalál', description: 'మహిమ — పరిపూర్ణతకు చేరుతున్న కాంతి', scoreNoun: 'లోతు' },
  'feast-jamal': { name: 'Jamál', description: 'సౌందర్యం — ఒకరిలో ఒకరు చూసే దయాగుణం', scoreNoun: 'లోతు' },
  'feast-azamat': { name: "'Aẓamat", description: 'ఘనత — మనల్ని ఆవరించి నిలిపే విశాలత్వం', scoreNoun: 'లోతు' },
  'feast-nur': { name: 'Núr', description: 'కాంతి — దారిని నిశ్శబ్దంగా వెలిగించేది', scoreNoun: 'లోతు' },
  'feast-rahmat': { name: 'Raḥmat', description: 'కరుణ — ఉదారంగా ఇచ్చే సున్నితత్వం', scoreNoun: 'లోతు' },
  'feast-kalimat': { name: 'Kalimát', description: 'వాక్కులు — మనం పలికే మాటల శక్తి', scoreNoun: 'లోతు' },
  'feast-kamal': { name: 'Kamál', description: 'పరిపూర్ణత — మనం ఎదుగుతూ చేరాల్సిన సంపూర్ణత', scoreNoun: 'లోతు' },
  'feast-asma': { name: "Asmá'", description: 'నామాలు — దైవాన్ని తెలుసుకునే అనేక మార్గాలు', scoreNoun: 'లోతు' },
  'feast-izzat': { name: "'Izzat", description: 'బలిమి — వినయంతో నిలిపే శక్తి', scoreNoun: 'లోతు' },
  'feast-mashiyyat': { name: 'Mashíyyat', description: 'సంకల్పం — మనల్ని కార్యాచరణకు నడిపే ఉద్దేశం', scoreNoun: 'లోతు' },
  'feast-ilm': { name: "'Ilm", description: 'జ్ఞానం — సహవాసంలో పంచుకునే అవగాహన', scoreNoun: 'లోతు' },
  'feast-qudrat': { name: 'Qudrat', description: 'శక్తి — మంచి కోసం మేల్కొన్న సామర్థ్యం', scoreNoun: 'లోతు' },
  'feast-qawl': { name: 'Qawl', description: 'పలుకు — శ్రద్ధతో అందించే మాటలు', scoreNoun: 'లోతు' },
  'feast-masail': { name: "Masá'il", description: 'ప్రశ్నలు — తొందర లేకుండా కలిసి ఆశ్చర్యపడటం', scoreNoun: 'లోతు' },
  'feast-sharaf': { name: 'Sharaf', description: 'గౌరవం — అందరికీ మనం అందించే మర్యాద', scoreNoun: 'లోతు' },
  'feast-sultan': { name: 'Sulṭán', description: 'సార్వభౌమత్వం — లౌకికతకు అతీతమైన గొప్పతనం', scoreNoun: 'లోతు' },
  'feast-mulk': { name: 'Mulk', description: 'రాజ్యం — మనకు అప్పగించిన భూలోకం', scoreNoun: 'లోతు' },
  'feast-ala': { name: "'Alá'", description: 'ఔన్నత్యం — ఉపవాస కాలపు ప్రశాంత శిఖరాలు', scoreNoun: 'లోతు' },
};
