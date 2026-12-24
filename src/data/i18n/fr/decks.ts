/**
 * Feast Cards — French deck metadata.
 * Playful deck names and score nouns; the Feast decks keep the Badí' month
 * names untranslated and translate only the meaning and description.
 */
import type { DeckTranslation } from '@/lib/types';

export const frDecks: Record<string, DeckTranslation> = {
  'welcome-circle': { name: 'Cercle de bienvenue', description: 'Des débuts en douceur pour nouveaux venus et vieux amis', scoreNoun: 'Profondeur' },
  'what-would-you-do': { name: 'Que feriez-vous ?', description: 'Des dilemmes imaginaires pour animer la discussion', scoreNoun: 'Audace' },
  'would-you-rather': { name: 'Vous préférez ?', description: 'Deux options, un choix, des débats amicaux sans fin', scoreNoun: 'Dilemme' },
  'hot-seat': { name: 'La sellette', description: 'Des questions personnelles qui font monter la température', scoreNoun: 'Piquant' },
  'story-harvest': { name: 'Moisson d’histoires', description: 'Partagez des souvenirs et des histoires de votre vie', scoreNoun: 'Ouverture' },
  'gratitude-garden': { name: 'Jardin de gratitude', description: 'Pour remarquer et partager les bienfaits du quotidien', scoreNoun: 'Chaleur' },
  'virtue-charades': {
    name: 'Mimes des vertus',
    description: 'Mimez des vertus pendant que vos amis devinent',
    scoreNoun: 'Défi',
    howToPlay: 'Retournez une carte, puis mimez la vertu en silence pendant 60 secondes pendant que tous devinent.',
  },
  'draw-that': {
    name: 'Dessinez ça !',
    description: 'Dessinez l’indice pendant que votre équipe devine',
    scoreNoun: 'Difficulté',
    howToPlay: 'Dessinez l’indice en 90 secondes — sans lettres, ni chiffres, ni paroles.',
  },
  'two-truths-one-tale': {
    name: 'Deux vérités, une fable',
    description: 'Repérez l’histoire inventée parmi les vraies',
    scoreNoun: 'Ruse',
    howToPlay: 'Racontez trois courtes histoires sur le thème de la carte ; le groupe vote pour celle qui est inventée.',
  },
  'sing-or-say': {
    name: 'Chanter ou dire',
    description: 'Partagez des chants, des prières et des vers qui élèvent',
    scoreNoun: 'Courage',
    howToPlay: 'Faites ce que demande la carte — ou passez-la avec grâce à un ami courageux.',
  },
  'kids-corner': { name: 'Le coin des enfants', description: 'Des questions amusantes pensées pour les plus jeunes', scoreNoun: 'Loufoquerie' },
  'quote-quest': { name: 'La quête des citations', description: 'Devinez l’origine de paroles sacrées célèbres', scoreNoun: 'Rareté' },
  'dawn-breakers': { name: 'La Chronique de Nabíl', description: 'Quiz sur l’aube héroïque de la Foi', scoreNoun: 'Difficulté' },
  'exile-trails': { name: 'Les chemins de l’exil', description: 'Suivez les voyages de Bahá’u’lláh au fil du quiz', scoreNoun: 'Difficulté' },
  'nineteen-days': { name: 'Dix-neuf jours', description: 'Testez vos connaissances du calendrier badí‘', scoreNoun: 'Difficulté' },
  'around-the-world': { name: 'Autour du monde', description: 'Explorez ensemble la communauté bahá’íe mondiale', scoreNoun: 'Évasion' },
  'huququllah': { name: "Huqúqu'lláh", description: 'Découvrez le Droit de Dieu au fil du quiz', scoreNoun: 'Difficulté' },
  'memory-lane': { name: 'Au fil des souvenirs', description: 'Revivez les beaux moments de notre vie communautaire', scoreNoun: 'Nostalgie' },
  'consultation-corner': { name: 'Le coin consultation', description: 'De grandes questions pour une conversation réfléchie', scoreNoun: 'Profondeur' },
  'service-sprints': {
    name: 'Élans de service',
    description: 'De petits gestes de service à essayer ce mois-ci',
    scoreNoun: 'Effort',
    howToPlay: 'Tirez une carte et engagez-vous à la réaliser avant la prochaine Fête.',
  },
  'future-visions': { name: 'Visions d’avenir', description: 'Imaginez demain et rêvez tout haut ensemble', scoreNoun: 'Imagination' },

  'feast-baha': { name: 'Bahá', description: 'Splendeur — l’aube radieuse de l’année', scoreNoun: 'Profondeur' },
  'feast-jalal': { name: 'Jalál', description: 'Gloire — la lumière qui atteint sa plénitude', scoreNoun: 'Profondeur' },
  'feast-jamal': { name: 'Jamál', description: 'Beauté — la grâce que l’on voit les uns chez les autres', scoreNoun: 'Profondeur' },
  'feast-azamat': { name: "'Aẓamat", description: 'Grandeur — l’immensité qui nous porte', scoreNoun: 'Profondeur' },
  'feast-nur': { name: 'Núr', description: 'Lumière — ce qui éclaire doucement le chemin', scoreNoun: 'Profondeur' },
  'feast-rahmat': { name: 'Raḥmat', description: 'Miséricorde — une douceur donnée sans compter', scoreNoun: 'Profondeur' },
  'feast-kalimat': { name: 'Kalimát', description: 'Paroles — le pouvoir de ce que nous disons', scoreNoun: 'Profondeur' },
  'feast-kamal': { name: 'Kamál', description: 'Perfection — la plénitude vers laquelle nous grandissons', scoreNoun: 'Profondeur' },
  'feast-asma': { name: "Asmá'", description: 'Noms — les multiples façons de connaître le divin', scoreNoun: 'Profondeur' },
  'feast-izzat': { name: "'Izzat", description: 'Puissance — une force portée avec humilité', scoreNoun: 'Profondeur' },
  'feast-mashiyyat': { name: 'Mashíyyat', description: 'Volonté — l’intention qui nous pousse à agir', scoreNoun: 'Profondeur' },
  'feast-ilm': { name: "'Ilm", description: 'Connaissance — une compréhension partagée en amitié', scoreNoun: 'Profondeur' },
  'feast-qudrat': { name: 'Qudrat', description: 'Pouvoir — des capacités éveillées pour le bien', scoreNoun: 'Profondeur' },
  'feast-qawl': { name: 'Qawl', description: 'Discours — des mots offerts avec soin', scoreNoun: 'Profondeur' },
  'feast-masail': { name: "Masá'il", description: 'Questions — s’émerveiller ensemble, sans hâte', scoreNoun: 'Profondeur' },
  'feast-sharaf': { name: 'Sharaf', description: 'Honneur — la dignité que nous reconnaissons à tous', scoreNoun: 'Profondeur' },
  'feast-sultan': { name: 'Sulṭán', description: 'Souveraineté — une grandeur au-delà de ce monde', scoreNoun: 'Profondeur' },
  'feast-mulk': { name: 'Mulk', description: 'Domination — le monde terrestre qui nous est confié', scoreNoun: 'Profondeur' },
  'feast-ala': { name: "'Alá'", description: 'Sublimité — les hauteurs paisibles du Jeûne', scoreNoun: 'Profondeur' },
};
