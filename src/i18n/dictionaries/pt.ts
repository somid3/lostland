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
    sourceLabel: "Fonte",
    lengthLabel: "Extensão da oração",
    lengths: { short: "Curta", medium: "Média", long: "Longa" },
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
    tips: "Dicas",
    tipsTitle: "Como usar o Daily",
    tipSelect: "Selecione quaisquer palavras da citação ou da oração para guardar ou partilhar só essa parte.",
    tipShare: "Toque em Partilhar para enviar uma passagem como imagem ou vídeo curto.",
    tipSave: "Toque no marcador para guardar uma passagem. Vai encontrá-la em Guardados.",
    tipListen: "Toque em Ouvir para escutar uma passagem em voz alta.",
    tipBrowse: "Use as setas ao lado da data para ler outros dias, e A A para mudar o tamanho do texto.",
    tipSong: "Toque na nota musical, quando existir, para ouvir a passagem cantada.",
    playerLabel: "Abrir músicas em",
    songYoutube: "Ver no YouTube",
    songSuggest: "Sugerir uma canção",
    songSuggestSoon: "Em breve haverá um formulário para sugerir canções.",
    songSuggestBack: "Voltar ao Daily",
  },

  /* Daily's next-Feast card: countdown, notepad, email drafts. */
  feastPrep: {
    // native review: new wording, leads into the Feast's name below it
    label: "Ideias para consultar na próxima:",
    feastOf: "Festa de {name}",
    openCards: "Abrir os seus Feast Cards",
    notesPlaceholder: "Ideias para a comunidade, temas de consulta, coisas que podemos melhorar…",
    assemblyLabel: "E-mail da sua instituição local",
    emailIdeas: "Enviar à instituição local",
    requestHost: "Oferecer-me para acolher a Festa",
    privateNote: "As suas notas ficam neste dispositivo. Os botões abrem um rascunho na sua própria aplicação de e-mail; nada é enviado até que o envie.",
    ideasSubject: "Ideias para a Festa de {name}",
    ideasIntro: "Queridos amigos,\n\nAqui ficam algumas ideias e temas de consulta para a Festa de {name} ({date}):",
    hostSubject: "Oferta para acolher a Festa de {name}",
    hostBody: "Queridos amigos,\n\nTeria muito gosto em acolher a Festa de {name} ({date}). Digam-me, por favor, se isso seria útil.\n\nCom saudações afetuosas,",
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
    finishSoundLabel: 'Som ao terminar',
    eachSoundBefore: 'Som a cada',
    eachSoundAfter: 'menções',
    eachSoundAfterOne: 'menção',
    zLess: 'Menos',
    zMore: 'Mais',
    eachVibrateBefore: 'Vibrar a cada',
    eachVibrateAfter: 'menções',
    eachVibrateAfterOne: 'menção',
    hapticSub: 'Onde houver suporte',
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

  /* O calendário de prática sob o contador ("Past"). */
  history: {
    sectionAria: 'Histórico de prática',
    past: 'Histórico',
    prevYear: 'Ano anterior',
    prevMonth: 'Mês anterior',
    nextMonth: 'Mês seguinte',
    nextYear: 'Ano seguinte',
    progress: '{reps}/{target}',
    completed: 'Concluído',
    notFinished: 'Não concluído',
    separator: ' · ',
    emptyHint: 'Toque num dia. A sua prática diária fica guardada neste dispositivo.',
    speechTitle: 'Tempo para dizer cada repetição',
    pausesTitle: 'Pausa entre repetições',
    gapsTitle: 'Segundos por contagem',
    paceCaption: 'total {total} · média {avg} · máx. {max}',
    seconds: '{s} s',
    minutesSeconds: '{m} min {s} s',
    legendDone: 'concluído',
    legendPartial: 'iniciado',
    legendHint: 'quanto mais tempo, melhor',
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
    cardNumber: 'N.º {n}',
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
