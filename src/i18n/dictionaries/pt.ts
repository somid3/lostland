/**
 * Feast Cards — Portuguese UI dictionary (FR-21.2).
 * Register: warm, invitational, region-neutral (reads naturally in Brazil
 * and Portugal; "você" for the intimate card voice). Digits are NOT typed
 * here — templates receive numerals from Intl.NumberFormat at fill time
 * (FR-17.6; pt uses Western digits). No scripture is quoted in chrome, so
 * the sacred-content policy does not apply here.
 */
import type { Dictionary } from '@/i18n/types';

export const pt: Dictionary = {
  meta: {
    title: 'Lostland',
    description:
      'Tire uma carta. Acenda a conversa. Baralhos de cartas que tornam a Festa de Dezenove Dias mais divertida.',
    deckTitle: '{deck} — Feast Cards',
    notFoundTitle: 'Baralho não encontrado — Feast Cards',
    transcendentalTitle: 'Meditation — Lostland',
    dailyTitle: 'Daily — Lostland',
    savedTitle: "Guardados — Lostland",
  },

  /* v4 FR-41.1 — o hub de seções (nomes de seção invariantes). */
  hub: {
    welcome: "Três salas, um lar tranquilo. Escolha por onde começar.",
    ffTitle: 'Feast Cards',
    ffDesc: 'Baralhos para animar a conversa na Festa.',
    ffEnter: 'Abrir os baralhos',
    trKicker: 'Um auxílio devocional',
    trTitle: 'Meditation',
    trDesc: 'Conte os noventa e cinco diários, com calma.',
    trEnter: 'Abrir o contador',
    dyTitle: 'Daily',
    dyDesc: "Uma citação e uma oração para cada dia do ano bahá’í.",
    dyEnter: "Abrir a página de hoje",
  },

  /* Daily — today's quote and prayer. */
  daily: {
    quoteLabel: "Citação",
    prayerLabel: "Oração",
    loading: "Buscando a data de hoje…",
    unavailable: "Não foi possível carregar os textos de hoje.",
    excerpt: "excerto",
    sourceNote: "Textos da Biblioteca de Referência Bahá’í:",
    englishNote: "Os textos são apresentados em inglês.",
    prevDay: "Dia anterior",
    nextDay: "Dia seguinte",
    today: "Hoje",
    bookmark: "Guardar",
    removeBookmark: "Remover dos guardados",
    share: "Partilhar",
    listen: "Ouvir",
    stopListening: "Parar",
    smallerText: "Texto menor",
    largerText: "Texto maior",
    saved: "Guardados",
    savedEmpty: "Ainda não há nada guardado. Selecione algumas palavras de uma citação ou oração, ou toque no marcador de um cartão.",
    remove: "Remover",
    shareTitle: "Partilhar esta passagem",
    shareImage: "Partilhar imagem",
    shareVideo: "Partilhar vídeo",
    preparing: "A preparar…",
    close: "Fechar",
  },

  /* v4 FR-41.2/41.4 — navegação entre seções. */
  nav: {
    home: 'Início',
    homeAria: 'Início — Lostland',
    sectionsAria: 'Seções',
    themeToggle: 'Alternar entre modo claro e escuro',
  },

  /* v4 FR-42..46 — o contador Transcendental (reverente). */
  counter: {
    frame: 'Um contador para o Maior Nome diário.',
    targetLabel: 'Repetições',
    quickAria: 'Ajuste rápido',
    dwellLabel: 'Tempo de espera',
    dwellValue: '{s} s',
    dwellTap: 'Toque',
    chimeLabel: 'Tocar a cada',
    chimeUnit: 'repetições',
    chimeOff: 'Desligado',
    zLess: 'Menos',
    zMore: 'Mais',
    soundLabel: 'Som',
    soundSub: 'Nunca desativa o sinal visual',
    hapticLabel: 'Vibração',
    hapticSub: 'Onde houver suporte',
    tickLabel: 'Som de contagem',
    tickSub: 'Um toque suave a cada contagem',
    trackLabel: 'Trilha sonora',
    trackSub: 'Um loop sereno enquanto pratica',
    trackOff: 'Desligada',
    trackVolLabel: 'Volume da trilha',
    micStart: 'Contar com o microfone',
    micStop: 'Parar o microfone',
    micErr: 'Microfone indisponível',
    micInfo:
      'O áudio nunca sai do dispositivo. Toda a análise é feita no telefone e descartada quando a meditação termina.',
    secCounting: 'Contagem',
    secSound: 'Som',
    secMic: 'Microfone',
    micSensLabel: 'Sensibilidade do microfone',
    micSensQuiet: 'Sussurro',
    micSensLoud: 'Em voz alta',
    journalTitle: 'Notas da sessão',
    journalPlaceholder: 'O que surgiu nesta sessão?',
    journalRecord: 'Gravar uma nota',
    journalStop: 'Parar a gravação',
    journalDelete: 'Excluir a gravação',
    reset: 'Reiniciar',
    more: 'Mais opções',
    instr: 'Pressione e segure; solte para contar um.',
    holdToCount: 'Segure para contar',
    holding: 'Segure…',
    armed: 'Solte para contar',
    doneTitle: 'Completo',
    doneSaid: '{t} recitadas',
    glossLabel: 'significado',
    gloss: 'Deus é o Mais Glorioso',
    srCount: 'Restam {n}',
    srMile: '{k} recitadas',
    srDone: 'Completo — {t} recitadas',
  },

  gallery: {
    tagline: 'Tire uma carta. Acenda a conversa.',
    footer: 'FEITO PARA A FESTA DE DEZENOVE DIAS · ESCOLHA UM BARALHO E JOGUE',
    gridAria: 'Todos os baralhos',
    langLabel: 'Idioma',
    chipsAria: 'Filtrar baralhos por categoria',
  },

  /* FR-23 — rótulos de categoria: uma só fonte para selos e chips. */
  categories: {
    all: 'Todos',
    Icebreakers: 'Quebra-gelo',
    Discussion: 'Conversa',
    'Party Games': 'Jogos de festa',
    Knowledge: 'Conhecimento',
    Reflection: 'Reflexão',
  },

  /* v3 FR-32/35/36.1 — chrome da coleção de Festas (reverente). */
  feast: {
    collectionGame: 'Baralhos de jogo',
    collectionFeasts: 'Festas de Dezenove Dias',
    chooseAria: 'Escolha uma coleção',
    word: 'Festa',
    byDate: 'Pela data de hoje',
    thisFeast: 'Esta Festa',
    nextFeast: 'Próxima Festa',
  },

  play: {
    backToDecks: '← Todos os baralhos',
    cardCountOne: '1 carta',
    cardCountOther: '{n} cartas',
    rankedByLabel: 'ordenadas por',
    howToPlayLabel: 'Como jogar',
    modeGroupAria: 'Modo de jogo',
    modeRandom: 'Ao acaso',
    modeSorted: 'Por {noun}',
    drawCard: 'Tirar carta',
    drawNext: 'Tirar outra carta',
    drawFinish: 'Era a última carta — terminar',
    remainingLine: 'Restam {remaining} de {total} cartas',
    pileAria: 'Baralho de cartas de {deck}, restam {remaining}. Tire uma carta.',
    chipLeft: 'Restam {remaining} de {total}',
    drawToBegin: 'Tire uma carta para começar',
    deckEmpty: 'baralho vazio',
    hintReveal: 'Toque na carta para revelar',
    hintBack: 'Toque na carta para virá-la de volta',
    hintTeach: 'Toque em ⤢ para ampliar para a sala',
    nudge: 'Não esqueça de revelar esta última!',
    cardAriaFaceDown: 'Carta de {deck}, virada para baixo. Pressione Enter para revelar.',
    cardAriaFaceUp: 'Carta de {deck}, virada para cima. Pressione Enter para virá-la de volta.',
    previous: '‹ Anterior',
    next: 'Próxima ›',
    finish: 'Terminar ›',
    prevCardAria: 'Carta anterior',
    nextCardAria: 'Próxima carta',
    cardOf: 'Carta {k} de {n}',
    restoreNote: 'Retomando de onde você parou.',
  },

  slider: {
    ariaLabel: 'Saltar para uma carta por {noun}',
    valueText: 'Carta {k} de {n} — {noun} {s}',
  },

  card: {
    scoreCorner: '{noun}: {n}',
    showAnswer: 'Ver resposta',
    answerEyebrow: 'Resposta',
    enlargeAria: 'Ler esta carta em tamanho grande',
    enlargeLabel: 'Ver em grande',
    coverAlt: 'Capa do baralho {deck}',
  },

  reading: {
    dialogAria: 'Carta em tamanho de leitura',
    closeAria: 'Fechar a vista de leitura',
  },

  end: {
    title: 'Essa foi a última carta!',
    copy: 'Todas as {n} cartas passaram pela mesa — que a conversa continue.',
    recapTitle: 'As cartas desta noite',
    shuffle: 'Embaralhar e recomeçar',
  },

  notFound: {
    eyebrow: '404 · baralho não encontrado',
    title: 'Não há tal baralho nesta mesa.',
    copy:
      'O endereço aponta para um baralho que não está na pilha desta noite. Pode ter sido digitado errado — ou se perdeu entre as Festas.',
    cardPrompt: 'Esta página parece ter saído da mesa.',
    lostNoun: 'Extravio',
    /* v4: o botão principal agora leva ao hub (início do app). */
    backHome: '← Voltar ao início',
  },
};
