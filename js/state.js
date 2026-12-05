// Estado do jogo — tudo que muda durante uma partida vive aqui dentro.
// Todos os outros arquivos importam esse mesmo objeto "state" e leem/alteram ele.
// Os arrays por jogador vão até 6 posições (você + até 5 adversários).

import { COLORS, HUNTER_DEFAULTS } from './config.js';

export const state = {
  count: 1,
  types: ['human', 'cpu', 'cpu', 'cpu', 'cpu', 'cpu'],
  names: ['Jhon', 'Jogador 2', 'Jogador 3', 'Jogador 4', 'Jogador 5', 'Jogador 6'],
  controls: ['arrows', 'wasd', 'ijkl', 'custom', 'custom', 'custom'],
  colors: [...COLORS], // cor escolhida por cada jogador
  heads: ['round', 'round', 'round', 'round', 'round', 'round'], // formato de cabeça
  patterns: ['solid', 'solid', 'solid', 'solid', 'solid', 'solid'], // padrão de pele do corpo
  palettes: ['auto', 'auto', 'auto', 'auto', 'auto', 'auto'], // cores usadas no padrão Tricolor
  teamMode: false, // modo times: aliados não se eliminam entre si
  teams: [0, 1, 0, 1, 0, 1], // qual time (0 ou 1) cada jogador está
  teamSizeMine: 2, // partida online em Times: quantas minhocas no time do anfitrião (contando CPUs)
  teamSizeOther: 2, // ...e quantas no time adversário
  teamPrefs: ['mine'], // preferência de time de cada humano, por slot ('mine' = com o anfitrião, 'other' = contra)
  touchControl: 'joystick', // controle de toque: 'joystick', 'dpad' ou 'swipe'
  zoom: 'normal', // zoom da câmera — preferência pessoal, cada jogador ajusta o seu
  controlSize: 100, // tamanho dos controles de toque (%), ajustável
  controlsSwapped: false, // inverter lado dos controles (bom pra canhotos)
  bigTextMode: false, // modo texto grande, interface mais simples
  lightMode: false, // modo claro da interface (menu), separado do tema do tabuleiro
  highContrast: false, // reforça contraste visual da interface e da arena
  tapVibration: true, // vibração ao tocar nos botões (feedback tátil)
  customKeys: [{}, {}, {}, {}, {}, {}], // teclas personalizadas por jogador (melhoria de mapeamento)
  show: [true, true, true, true, true, true],
  showOthers: true,
  mode: 'classic',
  mapSize: 'medium', // tamanho do mapa escolhido no menu
  onlineMapMode: 'random', // no online: sorteio ou escolha manual
  onlineMapPrepared: false, // controle de rodada online
  mapW: 40, mapH: 31, // dimensões reais do mapa atual (mudam junto com mapSize)
  foodCount: 3,
  speed: 'normal', // velocidade escolhida no menu
  noWalls: false,
  theme: 'space', // tema visual do tabuleiro (fundo, grade e comida) — antes era só cor de fundo
  vibrationOn: true, // vibração pode ser desligada separado do som
  difficulty: 'normal',
  running: false,
  paused: false,
  muted: false,
  timer: null,

  snakes: [],
  alive: [],
  dirs: [],
  nextDirs: [],
  foods: [],
  scores: [],
  foodsEaten: [],
  starsCollected: [0, 0, 0, 0, 0, 0], // estrelas ⭐ pegas por jogador nesta partida (zera em reset()); declarado aqui pra existir antes da 1ª partida
  grow: [],
  respawnAt: [],
  particles: [],
  shake: 0,
  flash: 0, // clarão vermelho ao morrer
  milestones: [0, 0, 0, 0, 0, 0], // maior marco de tamanho já comemorado
  toast: null, // {x, y, text, color, until} — texto flutuante de comemoração
  reactionToast: null, // {emoji, text, until} — reação rápida recebida de outro jogador
  floatingScores: [], // números "+1", "+5" etc. que sobem e desaparecem ao comer
  lastTurnAt: [0, 0, 0, 0, 0, 0], // quando cada minhoca virou por último — pro efeito "squash" na cabeça
  trailColors: ['auto', 'auto', 'auto', 'auto', 'auto', 'auto'], // cor do rastro neon, separada da cor da minhoca
  nameColor: 'auto', // cor do texto do SEU nome no placar (só o jogador 0/você)
  shortcuts: { pause: 'KeyP', restart: 'KeyR', mute: 'KeyM', zoom: 'KeyZ', compact: 'KeyC' }, // atalhos de teclado remapeáveis
  amoledMode: false, // preto puro (#000), economiza bateria em telas OLED

  // --- Minhoca Caçadora (invencível, persegue o líder) ---
  hunterConfig: JSON.parse(JSON.stringify(HUNTER_DEFAULTS)),
  hunterActive: false,
  hunterSnake: [], // segmentos dela, no mesmo formato de uma minhoca normal
  hunterDir: { x: 1, y: 0 },
  hunterEndsAt: 0,
  hunterStartedAt: 0, // quando a Caçadora apareceu nesta partida — usado para conquistas de sobrevivência
  hunterMilestoneIndex: 0, // quantos marcos (100, 150...) já foram usados nessa partida
  diagAutoShown: false, // o painel 🩺 foi aberto sozinho (não pela pessoa) — some sozinho quando os dados chegarem
  diagManual: false, // a pessoa abriu o painel 🩺 de propósito — aí ele NÃO some sozinho
  secondPlaceBonusTarget: -1, // jogador atualmente em 2º lugar que pode receber a sequência de bônus
  secondPlaceBonusRemaining: 0, // quantas comidas especiais de 10 ainda podem nascer para esse 2º lugar
  secondPlaceBonusCollected: 0, // quantas das comidas especiais o jogador já coletou nesta partida
  hunterBurstUntil: 0, // até quando a rajada de velocidade atual dura (0 = sem rajada agora)
  hunterNextBurstAt: 0, // quando a próxima rajada de velocidade pode começar
  hunterDistractedUntil: 0, // até quando ela tá "distraída" perseguindo outro alvo (não o líder)
  hunterDistractedTarget: -1, // o slot de quem a distraiu com o turbo (-1 = ninguém)
  hunterNearMiss: [false, false, false, false, false, false], // por jogador: tá "por pouco" perto da caçadora agora?
  hunterCloseToAnyone: false, // pra piscar no minimapa quando ela chega perto de QUALQUER jogador
  // Três zonas vermelhas que a Caçadora precisa visitar; em cada uma, ela fica 3 segundos.
  hunterZones: [],
  hunterZoneCompleted: [false, false, false],
  hunterZoneProgress: 0,
  hunterZoneCurrent: -1,
  hunterZoneEnteredAt: 0,
  hunterZoneHoldProgress: 0,
  boostUsedCount: [0, 0, 0, 0, 0, 0], // quantas vezes cada um usou o turbo nessa partida
  spawnedAt: [0, 0, 0, 0, 0, 0], // quando cada minhoca nasceu por último — pra conquista de sobreviver
  spawnProtectionUntil: [0, 0, 0, 0, 0, 0], // invulnerabilidade curta após nascer ou renascer
  hunterVictims: new Set(), // quem morreu enquanto a Minhoca Caçadora estava ativa nessa aparição
  inputPredictionDir: null, // cliente online: feedback visual imediato até o próximo estado oficial
  receivedFirstState: false, // cliente: já recebeu o primeiro pacote de estado real do anfitrião?
  debugStatesReceived: 0, // diagnóstico: quantos pacotes de estado o cliente já recebeu
  debugLastStateAt: 0, // diagnóstico: timestamp do último pacote de estado recebido
  debugCountdownRecebidoAt: 0, // diagnóstico: quando a contagem regressiva chegou (detecta "nunca recebeu nada depois disso")
  deathMessage: null, // {text, sub, until} — aviso grande de "Você morreu" pro jogador local; "sub" é uma segunda linha menor, usada pra "🎉 Novo recorde!" (melhoria #4)
  tournamentMode: false, // modo torneio: melhor de 3 rodadas
  tournamentRound: 0, // rodada atual (1, 2 ou 3)
  tournamentWins: [0, 0, 0, 0, 0, 0], // quantas rodadas cada jogador já venceu no torneio
  tournamentRoundEndsAt: 0, // timestamp de quando a rodada atual termina
  tournamentRoundScore: [0, 0, 0, 0, 0, 0], // pontos acumulados na rodada (não zera ao morrer, ao contrário do score normal)
  tournamentChampion: null, // índice de quem venceu o torneio (definido só quando termina)

  joyId: null,

  // --- Turbo — por jogador ---
  boosting: [false, false, false, false, false, false],
  boostUntil: [0, 0, 0, 0, 0, 0],
  boostReadyAt: [0, 0, 0, 0, 0, 0],
  boostReadySoundPlayed: [false, false, false, false, false, false], // evita tocar o aviso mais de uma vez por espera

  // --- Missão ativa ---
  mission: null,

  // --- Recorde salvo no navegador ---
  best: 0,

  // --- Eliminações desta sessão, sobrevive a "Reiniciar" ---
  eliminations: [0, 0, 0, 0, 0, 0],
  comboCount: [0, 0, 0, 0, 0, 0], // quantas comidas seguidas rápidas — combo de velocidade
  lastEatAt: [0, 0, 0, 0, 0, 0], // timestamp da última comida, pra calcular o combo
  progression: { comboFlashUntil: 0 }, // feedback visual local; dados permanentes ficam no localStorage
  negativeEvent: null, // desafio negativo temporário: {id, until}
};
