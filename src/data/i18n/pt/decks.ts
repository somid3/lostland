/**
 * Feast Cards — Portuguese deck metadata (FR-21.2, localization-plan-v2 §3/§5).
 *
 * name / description / scoreNoun / howToPlay for all 20 decks. Descriptions
 * stay one short line (5–10-word rule in spirit). Score nouns are playful
 * renderings per localization-plan-v2 §5 (brand, not chrome) — anchors from
 * the strategist's table (Picância, Calor, Astúcia, Aventura, Profundidade).
 * Register: warm, invitational, region-neutral (works for Brazil + Portugal).
 * No scripture appears in deck metadata, so the sacred-content policy (§4)
 * does not apply here. deckId keys are locale-invariant; any missing field
 * falls back to English (FR-21.2).
 */
import type { DeckTranslation } from '@/lib/types';

export const ptDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: 'Círculo de Boas-Vindas',
    description: 'Perguntas leves para novatos e velhos amigos',
    scoreNoun: 'Profundidade',
  },
  'what-would-you-do': {
    name: 'O Que Você Faria?',
    description: 'Dilemas hipotéticos para animar a conversa',
    scoreNoun: 'Ousadia',
  },
  'would-you-rather': {
    name: 'O Que Você Prefere?',
    description: 'Duas opções, uma escolha, debate sem fim',
    scoreNoun: 'Dilema',
  },
  'hot-seat': {
    name: 'Berlinda',
    description: 'Perguntas pessoais que aumentam a temperatura',
    scoreNoun: 'Picância',
  },
  'story-harvest': {
    name: 'Colheita de Histórias',
    description: 'Compartilhe memórias e histórias da sua vida',
    scoreNoun: 'Franqueza',
  },
  'gratitude-garden': {
    name: 'Jardim da Gratidão',
    description: 'Convites para notar e partilhar bênçãos diárias',
    scoreNoun: 'Calor',
  },
  'virtue-charades': {
    name: 'Mímica de Virtudes',
    description: 'Encene virtudes enquanto os amigos adivinham',
    scoreNoun: 'Desafio',
    howToPlay:
      'Vire uma carta e encene a virtude em silêncio por 60 segundos enquanto todos adivinham.',
  },
  'draw-that': {
    name: 'Desenhe Isso!',
    description: 'Desenhe a dica enquanto sua equipe adivinha',
    scoreNoun: 'Dureza',
    howToPlay: 'Desenhe a dica em 90 segundos — sem letras, números nem falar.',
  },
  'two-truths-one-tale': {
    name: 'Duas Verdades, Uma Lorota',
    description: 'Descubra a história inventada entre as verdadeiras',
    scoreNoun: 'Astúcia',
    howToPlay:
      'Conte três histórias curtas sobre o tema da carta; o grupo vota na inventada.',
  },
  'sing-or-say': {
    name: 'Cante ou Conte',
    description: 'Compartilhe canções, orações e versos inspiradores',
    scoreNoun: 'Coragem',
    howToPlay: 'Faça o que a carta pede — ou passe-a com graça a um amigo corajoso.',
  },
  'kids-corner': {
    name: 'Cantinho das Crianças',
    description: 'Perguntas divertidas feitas para os pequenos',
    scoreNoun: 'Maluquice',
  },
  'quote-quest': {
    name: 'Caça às Citações',
    description: 'Adivinhe a fonte de palavras sagradas famosas',
    scoreNoun: 'Raridade',
  },
  'dawn-breakers': {
    name: 'Os Rompedores da Alvorada',
    description: 'Curiosidades da heroica alvorada da Fé',
    scoreNoun: 'Dificuldade',
  },
  'exile-trails': {
    name: 'Trilhas do Exílio',
    description: "Siga as jornadas de Bahá'u'lláh em perguntas",
    scoreNoun: 'Dificuldade',
  },
  'nineteen-days': {
    name: 'Dezenove Dias',
    description: "Teste seu conhecimento do calendário Badí'",
    scoreNoun: 'Dificuldade',
  },
  'around-the-world': {
    name: 'Volta ao Mundo',
    description: 'Explorem juntos a comunidade bahá’í mundial',
    scoreNoun: 'Aventura',
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: "Aprenda sobre o Direito de Deus com perguntas de trivia",
    scoreNoun: 'Dificuldade',
  },
  'memory-lane': {
    name: 'Baú de Memórias',
    description: 'Reviva momentos queridos da vida em comunidade',
    scoreNoun: 'Nostalgia',
  },
  'consultation-corner': {
    name: 'Canto da Consulta',
    description: 'Grandes perguntas para uma conversa profunda',
    scoreNoun: 'Profundidade',
  },
  'service-sprints': {
    name: 'Maratonas de Serviço',
    description: 'Pequenos atos de serviço para este mês',
    scoreNoun: 'Esforço',
    howToPlay: 'Tire uma carta e comprometa-se com ela antes da próxima Festa.',
  },
  'future-visions': {
    name: 'Visões do Futuro',
    description: 'Imagine o amanhã e sonhe alto em conjunto',
    scoreNoun: 'Imaginação',
  },

  /* --- v3: os 19 baralhos das Festas de Dezenove Dias (FR-36.1) ---
     Os NOMES são as transliterações sagradas com diacríticos e NÃO se
     traduzem (regra 9); traduzem-se o significado (descrição) e o
     substantivo de pontuação reverente («Profundidade»). */
  'feast-baha': { name: 'Bahá', description: 'Esplendor — a aurora radiante do ano', scoreNoun: 'Profundidade' },
  'feast-jalal': { name: 'Jalál', description: 'Glória — a luz que chega à plenitude', scoreNoun: 'Profundidade' },
  'feast-jamal': { name: 'Jamál', description: 'Beleza — a graça que vemos uns nos outros', scoreNoun: 'Profundidade' },
  'feast-azamat': { name: "'Aẓamat", description: 'Grandeza — a vastidão que nos sustém', scoreNoun: 'Profundidade' },
  'feast-nur': { name: 'Núr', description: 'Luz — o que ilumina o caminho em silêncio', scoreNoun: 'Profundidade' },
  'feast-rahmat': { name: 'Raḥmat', description: 'Misericórdia — ternura dada livremente', scoreNoun: 'Profundidade' },
  'feast-kalimat': { name: 'Kalimát', description: 'Palavras — o poder do que dizemos', scoreNoun: 'Profundidade' },
  'feast-kamal': { name: 'Kamál', description: 'Perfeição — a inteireza para a qual crescemos', scoreNoun: 'Profundidade' },
  'feast-asma': { name: "Asmá'", description: 'Nomes — as muitas formas de conhecer o divino', scoreNoun: 'Profundidade' },
  'feast-izzat': { name: "'Izzat", description: 'Poderio — força carregada com humildade', scoreNoun: 'Profundidade' },
  'feast-mashiyyat': { name: 'Mashíyyat', description: 'Vontade — a intenção que nos move a agir', scoreNoun: 'Profundidade' },
  'feast-ilm': { name: "'Ilm", description: 'Conhecimento — compreensão partilhada em comunhão', scoreNoun: 'Profundidade' },
  'feast-qudrat': { name: 'Qudrat', description: 'Poder — capacidade despertada para o bem', scoreNoun: 'Profundidade' },
  'feast-qawl': { name: 'Qawl', description: 'Fala — palavras oferecidas com cuidado', scoreNoun: 'Profundidade' },
  'feast-masail': { name: "Masá'il", description: 'Perguntas — maravilhar-se em conjunto, sem pressa', scoreNoun: 'Profundidade' },
  'feast-sharaf': { name: 'Sharaf', description: 'Honra — a dignidade que estendemos a todos', scoreNoun: 'Profundidade' },
  'feast-sultan': { name: 'Sulṭán', description: 'Soberania — uma grandeza além do mundano', scoreNoun: 'Profundidade' },
  'feast-mulk': { name: 'Mulk', description: 'Domínio — o mundo terreno confiado a nós', scoreNoun: 'Profundidade' },
  'feast-ala': { name: "'Alá'", description: 'Sublimidade — as alturas serenas do Jejum', scoreNoun: 'Profundidade' },
};
