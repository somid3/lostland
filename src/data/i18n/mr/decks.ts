/**
 * Feast Cards — Marathi deck metadata (Devanagari, polite "तुम्ही").
 * Feast and Bahá'í month names stay in Latin letters; only their
 * descriptions and the score noun are translated.
 */
import type { DeckTranslation } from '@/lib/types';

export const mrDecks: Record<string, DeckTranslation> = {
  'welcome-circle': { name: 'स्वागत मंडळ', description: 'नवे पाहुणे आणि जुन्या मित्रांसाठी सोपे प्रश्न', scoreNoun: 'खोली' },
  'what-would-you-do': { name: 'तुम्ही काय कराल?', description: 'चर्चा रंगवणारे काल्पनिक प्रसंग', scoreNoun: 'धाडस' },
  'would-you-rather': { name: 'काय निवडाल?', description: 'दोन पर्याय, एक निवड, मैत्रीपूर्ण वाद', scoreNoun: 'पेच' },
  'hot-seat': { name: 'गरम खुर्ची', description: 'वातावरण तापवणारे वैयक्तिक प्रश्न', scoreNoun: 'तिखटपणा' },
  'story-harvest': { name: 'आठवणींचे पीक', description: 'आयुष्यातील आठवणी आणि गोष्टी सांगा', scoreNoun: 'मोकळेपणा' },
  'gratitude-garden': { name: 'कृतज्ञतेची बाग', description: 'रोजच्या आशीर्वादांची दखल घेऊन ते सांगण्याची आमंत्रणे', scoreNoun: 'उब' },
  'virtue-charades': {
    name: 'सद्गुणांचा अभिनय',
    description: 'सद्गुणाचा अभिनय करा, मित्र ओळखतील',
    scoreNoun: 'आव्हान',
    howToPlay: 'कार्ड उलटा आणि ६० सेकंद न बोलता त्या सद्गुणाचा अभिनय करा; बाकीच्यांनी ओळखायचे.',
  },
  'draw-that': {
    name: 'चित्र काढा!',
    description: 'सूचनेचे चित्र काढा, गट ओळखेल',
    scoreNoun: 'अवघडपणा',
    howToPlay: '९० सेकंदांत सूचनेचे चित्र काढा — अक्षरे नाहीत, अंक नाहीत, बोलायचेही नाही.',
  },
  'two-truths-one-tale': {
    name: 'दोन खरे, एक गोष्ट',
    description: 'खऱ्या गोष्टींमधील रचलेली गोष्ट ओळखा',
    scoreNoun: 'चतुराई',
    howToPlay: 'कार्डावरील विषयावर तीन छोट्या गोष्टी सांगा; रचलेली कोणती ते गटाने मत देऊन ठरवायचे.',
  },
  'sing-or-say': {
    name: 'गा किंवा सांगा',
    description: 'गाणी, प्रार्थना आणि आवडत्या प्रेरणादायी ओळी सांगा',
    scoreNoun: 'हिंमत',
    howToPlay: 'कार्ड जे सांगेल ते करा — किंवा ऐटीत एखाद्या धाडसी मित्राकडे सोपवा.',
  },
  'kids-corner': { name: 'बालकोपरा', description: 'छोट्या दोस्तांसाठी खास मजेशीर प्रश्न', scoreNoun: 'मजा' },
  'quote-quest': { name: 'वचनांचा शोध', description: 'प्रसिद्ध पवित्र वचनांचा स्रोत ओळखा', scoreNoun: 'दुर्मिळता' },
  'dawn-breakers': { name: 'पहाटेचे अग्रदूत', description: 'धर्माच्या वीरोचित पहाटेवरील प्रश्नमंजुषा', scoreNoun: 'काठिण्य' },
  'exile-trails': { name: 'हद्दपारीच्या वाटा', description: 'प्रश्नांतून बहाउल्लाह यांचे प्रवास जाणून घ्या', scoreNoun: 'काठिण्य' },
  'nineteen-days': { name: 'एकोणीस दिवस', description: 'बदी कॅलेंडरचे तुमचे ज्ञान तपासा', scoreNoun: 'काठिण्य' },
  'around-the-world': { name: 'जगभ्रमंती', description: 'जगभरातील बहाई समुदायाची सोबतीने ओळख करून घ्या', scoreNoun: 'भटकंती' },
  'huququllah': { name: "Huqúqu'lláh", description: 'प्रश्नमंजुषेतून ईश्वराचा हक्क जाणून घ्या', scoreNoun: 'काठिण्य' },
  'memory-lane': { name: 'आठवणींची वाट', description: 'सामुदायिक जीवनातील गोड क्षण पुन्हा जगा', scoreNoun: 'आठवण' },
  'consultation-corner': { name: 'सल्लामसलत कट्टा', description: 'विचारपूर्वक सामूहिक चर्चेसाठी मोठे प्रश्न', scoreNoun: 'खोली' },
  'service-sprints': {
    name: 'सेवेची धाव',
    description: 'या महिन्यात करून पाहण्याजोगी सेवेची छोटी कामे',
    scoreNoun: 'मेहनत',
    howToPlay: 'एक कार्ड काढा आणि पुढच्या सहभोजाआधी ते पूर्ण करण्याचा निश्चय करा.',
  },
  'future-visions': { name: 'भविष्याची स्वप्ने', description: 'उद्याची कल्पना करा आणि एकत्र स्वप्ने रंगवा', scoreNoun: 'कल्पकता' },

  /* १९ सहभोज संच — नावे लॅटिन लिपीतच. */
  'feast-baha': { name: 'Bahá', description: 'वैभव — वर्षाची तेजस्वी पहाट', scoreNoun: 'खोली' },
  'feast-jalal': { name: 'Jalál', description: 'महिमा — पूर्णत्वाकडे वाढत जाणारा प्रकाश', scoreNoun: 'खोली' },
  'feast-jamal': { name: 'Jamál', description: 'सौंदर्य — एकमेकांमध्ये दिसणारी कृपा', scoreNoun: 'खोली' },
  'feast-azamat': { name: "'Aẓamat", description: 'भव्यता — आपल्याला सामावून घेणारी विशालता', scoreNoun: 'खोली' },
  'feast-nur': { name: 'Núr', description: 'प्रकाश — शांतपणे वाट उजळणारा', scoreNoun: 'खोली' },
  'feast-rahmat': { name: 'Raḥmat', description: 'दया — कोणत्याही अटीविना दिलेली माया', scoreNoun: 'खोली' },
  'feast-kalimat': { name: 'Kalimát', description: 'शब्द — आपल्या बोलण्यातील सामर्थ्य', scoreNoun: 'खोली' },
  'feast-kamal': { name: 'Kamál', description: 'परिपूर्णता — ज्या पूर्णत्वाकडे आपण वाढतो', scoreNoun: 'खोली' },
  'feast-asma': { name: "Asmá'", description: 'नामे — ईश्वराला जाणण्याचे अनेक मार्ग', scoreNoun: 'खोली' },
  'feast-izzat': { name: "'Izzat", description: 'शक्ती — नम्रतेने धारण केलेले बळ', scoreNoun: 'खोली' },
  'feast-mashiyyat': { name: 'Mashíyyat', description: 'इच्छा — आपल्याला कृतीकडे नेणारा संकल्प', scoreNoun: 'खोली' },
  'feast-ilm': { name: "'Ilm", description: 'ज्ञान — सहवासात वाटलेली समज', scoreNoun: 'खोली' },
  'feast-qudrat': { name: 'Qudrat', description: 'सामर्थ्य — भल्यासाठी जागी झालेली क्षमता', scoreNoun: 'खोली' },
  'feast-qawl': { name: 'Qawl', description: 'वाणी — जपून अर्पण केलेले शब्द', scoreNoun: 'खोली' },
  'feast-masail': { name: "Masá'il", description: 'प्रश्न — घाई न करता, एकत्र कुतूहल', scoreNoun: 'खोली' },
  'feast-sharaf': { name: 'Sharaf', description: 'सन्मान — आपण सर्वांना देतो ती प्रतिष्ठा', scoreNoun: 'खोली' },
  'feast-sultan': { name: 'Sulṭán', description: 'प्रभुत्व — ऐहिकतेपलीकडचा थोरपणा', scoreNoun: 'खोली' },
  'feast-mulk': { name: 'Mulk', description: 'साम्राज्य — आपल्यावर सोपवलेले पार्थिव जग', scoreNoun: 'खोली' },
  'feast-ala': { name: "'Alá'", description: 'उदात्तता — उपवासाची शांत उंची', scoreNoun: 'खोली' },
};
