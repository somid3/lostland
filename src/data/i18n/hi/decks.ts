/**
 * Feast Cards — Hindi deck metadata (FR-21.2, localization-plan-v2 §3/§5).
 *
 * name / description / scoreNoun / howToPlay for all 20 decks, in Devanagari.
 * Score nouns are the playful renderings per localization-plan-v2 §5
 * (anchors: तीखापन, गर्माहट, चतुराई, घुमक्कड़ी, गहराई). Register: warm,
 * invitational, polite आप forms. Digits in TEMPLATES come from
 * Intl.NumberFormat('hi') (Western digits — the plan's documented default).
 * No scripture appears in deck metadata (§4 N/A). deckId keys are
 * locale-invariant; any missing field falls back to English (FR-21.2).
 */
import type { DeckTranslation } from '@/lib/types';

export const hiDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: 'स्वागत मंडली',
    description: 'नए मेहमानों और पुराने दोस्तों के लिए हल्के सवाल',
    scoreNoun: 'गहराई',
  },
  'what-would-you-do': {
    name: 'आप क्या करते?',
    description: 'चर्चा जगाने वाली काल्पनिक दुविधाएँ',
    scoreNoun: 'साहस',
  },
  'would-you-rather': {
    name: 'क्या चुनेंगे आप?',
    description: 'दो विकल्प, एक चुनाव, दोस्ताना बहस',
    scoreNoun: 'उलझन',
  },
  'hot-seat': {
    name: 'गरम कुर्सी',
    description: 'निजी सवाल जो माहौल गरमा दें',
    scoreNoun: 'तीखापन',
  },
  'story-harvest': {
    name: 'किस्सों की फ़सल',
    description: 'अपने जीवन की यादें और कहानियाँ बाँटिए',
    scoreNoun: 'खुलापन',
  },
  'gratitude-garden': {
    name: 'कृतज्ञता की बगिया',
    description: 'रोज़ की नेमतों को देखने और बाँटने के न्योते',
    scoreNoun: 'गर्माहट',
  },
  'virtue-charades': {
    name: 'सद्गुण अभिनय',
    description: 'सद्गुणों का अभिनय कीजिए, दोस्त झट से बूझें',
    scoreNoun: 'चुनौती',
    howToPlay:
      'कार्ड पलटिए और 60 सेकंड चुपचाप उस सद्गुण का अभिनय कीजिए; बाकी सब बूझते रहें।',
  },
  'draw-that': {
    name: 'चित्र बनाओ!',
    description: 'सुराग का चित्र बनाइए, टीम बूझती जाए',
    scoreNoun: 'मुश्किल',
    howToPlay: '90 सेकंड में सुराग का चित्र बनाइए — न अक्षर, न अंक, न बोलना।',
  },
  'two-truths-one-tale': {
    name: 'दो सच, एक किस्सा',
    description: 'सच्ची कहानियों में गढ़ी हुई कहानी पहचानिए',
    scoreNoun: 'चतुराई',
    howToPlay:
      'कार्ड के विषय पर तीन छोटी कहानियाँ सुनाइए; समूह गढ़ी हुई कहानी पर वोट दे।',
  },
  'sing-or-say': {
    name: 'गाओ या सुनाओ',
    description: 'गीत, प्रार्थनाएँ और प्रिय प्रेरक पंक्तियाँ बाँटिए',
    scoreNoun: 'हिम्मत',
    howToPlay: 'कार्ड जो कहे वह कीजिए — या शान से किसी साहसी दोस्त को थमा दीजिए।',
  },
  'kids-corner': {
    name: 'बच्चों का कोना',
    description: 'नन्हे दोस्तों के लिए बने मज़ेदार सवाल',
    scoreNoun: 'मस्ती',
  },
  'quote-quest': {
    name: 'वचन खोज',
    description: 'प्रसिद्ध पावन वचनों का स्रोत बूझिए',
    scoreNoun: 'दुर्लभता',
  },
  'dawn-breakers': {
    name: 'भोर के अग्रदूत',
    description: 'धर्म की वीर भोर से जुड़ी प्रश्नोत्तरी',
    scoreNoun: 'कठिनाई',
  },
  'exile-trails': {
    name: 'निर्वासन की राहें',
    description: 'सवालों के साथ बहाउल्लाह की यात्राएँ जानिए',
    scoreNoun: 'कठिनाई',
  },
  'nineteen-days': {
    name: 'उन्नीस दिन',
    description: 'बदी कैलेंडर की अपनी जानकारी परखिए',
    scoreNoun: 'कठिनाई',
  },
  'around-the-world': {
    name: 'दुनिया की सैर',
    description: 'विश्वभर के बहाई समुदाय को साथ जानिए',
    scoreNoun: 'घुमक्कड़ी',
  },
  'huququllah': {
    name: "हुक़ूक़ुल्लाह",
    description: "प्रश्नोत्तरी के ज़रिए ईश्वर के अधिकार को जानिए",
    scoreNoun: 'कठिनाई',
  },
  'memory-lane': {
    name: 'यादों की गली',
    description: 'सामुदायिक जीवन के प्यारे पल फिर जी लीजिए',
    scoreNoun: 'यादें',
  },
  'consultation-corner': {
    name: 'परामर्श कोना',
    description: 'विचारशील सामूहिक बातचीत के लिए बड़े सवाल',
    scoreNoun: 'गहराई',
  },
  'service-sprints': {
    name: 'सेवा की दौड़',
    description: 'इस महीने आज़माने लायक सेवा के छोटे काम',
    scoreNoun: 'मेहनत',
    howToPlay: 'एक कार्ड खींचिए और अगली दावत से पहले उसे निभाने का वचन लीजिए।',
  },
  'future-visions': {
    name: 'भविष्य के सपने',
    description: 'कल की कल्पना कीजिए और साथ मिलकर सपने बुनिए',
    scoreNoun: 'कल्पना',
  },

  /* --- v3: उन्नीस-दिवसीय भोज के 19 डेक (FR-36.1) ---
     नाम पवित्र महीनों के मानक देवनागरी रूप हैं (नियम 9 — पवित्र नामों का
     मनमाना लिप्यंतरण कभी नहीं); अर्थ (विवरण) और श्रद्धापूर्ण अंक-संज्ञा
     («गहराई») ही अनूदित हैं। */
  'feast-baha': { name: 'बहा', description: 'वैभव — वर्ष की दमकती भोर', scoreNoun: 'गहराई' },
  'feast-jalal': { name: 'जलाल', description: 'महिमा — पूर्णता की ओर बढ़ता प्रकाश', scoreNoun: 'गहराई' },
  'feast-jamal': { name: 'जमाल', description: 'सौंदर्य — वह अनुग्रह जो हम एक-दूसरे में देखते हैं', scoreNoun: 'गहराई' },
  'feast-azamat': { name: 'अज़मत', description: 'भव्यता — वह विशालता जो हमें थामे है', scoreNoun: 'गहराई' },
  'feast-nur': { name: 'नूर', description: 'प्रकाश — जो चुपचाप राह उजली करता है', scoreNoun: 'गहराई' },
  'feast-rahmat': { name: 'रहमत', description: 'दया — बिना शर्त दी गई कोमलता', scoreNoun: 'गहराई' },
  'feast-kalimat': { name: 'कलिमात', description: 'शब्द — हमारी कही बातों की शक्ति', scoreNoun: 'गहराई' },
  'feast-kamal': { name: 'कमाल', description: 'पूर्णता — वह संपूर्णता जिसकी ओर हम बढ़ते हैं', scoreNoun: 'गहराई' },
  'feast-asma': { name: 'अस्मा', description: 'नाम — ईश्वर को जानने के अनेक मार्ग', scoreNoun: 'गहराई' },
  'feast-izzat': { name: 'इज़्ज़त', description: 'शक्ति — विनम्रता के साथ धारण किया बल', scoreNoun: 'गहराई' },
  'feast-mashiyyat': { name: 'मशीय्यत', description: 'इच्छा — वह संकल्प जो हमें कर्म की ओर ले जाता है', scoreNoun: 'गहराई' },
  'feast-ilm': { name: 'इल्म', description: 'ज्ञान — संगति में बाँटी गई समझ', scoreNoun: 'गहराई' },
  'feast-qudrat': { name: 'क़ुदरत', description: 'सामर्थ्य — भलाई के लिए जागी हुई क्षमता', scoreNoun: 'गहराई' },
  'feast-qawl': { name: 'क़ौल', description: 'वाणी — सावधानी से अर्पित शब्द', scoreNoun: 'गहराई' },
  'feast-masail': { name: 'मसाइल', description: 'प्रश्न — बिना जल्दबाज़ी, साथ-साथ विस्मय', scoreNoun: 'गहराई' },
  'feast-sharaf': { name: 'शरफ़', description: 'सम्मान — वह गरिमा जो हम सबको देते हैं', scoreNoun: 'गहराई' },
  'feast-sultan': { name: 'सुल्तान', description: 'प्रभुता — सांसारिकता से परे एक महानता', scoreNoun: 'गहराई' },
  'feast-mulk': { name: 'मुल्क', description: 'साम्राज्य — हमें सौंपा गया पार्थिव संसार', scoreNoun: 'गहराई' },
  'feast-ala': { name: 'अला', description: 'उदात्तता — उपवास की शांत ऊँचाइयाँ', scoreNoun: 'गहराई' },
};
