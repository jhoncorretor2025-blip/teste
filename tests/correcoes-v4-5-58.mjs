// Testes de regressão das correções v4.5.58 no código que o index.html realmente carrega.
import { RAIZ, novoRelatorio, criarJanela, ativar, importarDe, esperar } from './_ambiente.mjs';

const ENTRADA = 'js/main_stable_342.js';
const $ = (id) => w.document.getElementById(id);
const r = novoRelatorio();

const w = criarJanela();
ativar(w);
await importarDe(RAIZ)(ENTRADA + '?teste-v4-5-58');
const { state } = await importarDe(RAIZ)('js/state.js');
const loop = await importarDe(RAIZ)('js/loop_stable_336.js');
const storage = await importarDe(RAIZ)('js/storage.js');
const config = await importarDe(RAIZ)('js/config.js');

r.secao('Preferências de exibição do nome');
$('showMe').checked = false;
$('showMe').dispatchEvent(new w.Event('change', { bubbles: true }));
$('showOthers').checked = false;
$('showOthers').dispatchEvent(new w.Event('change', { bubbles: true }));
const profile = JSON.parse(w.localStorage.getItem('snakeArenaProfile') || '{}');
r.check('desmarcar Mostrar meu nome atualiza o estado', state.show[0] === false);
r.check('Mostrar meu nome fica salvo no perfil', profile.showMe === false, JSON.stringify(profile));
r.check('Mostrar nomes dos outros fica salvo no perfil', profile.showOthers === false, JSON.stringify(profile));

r.secao('Pausa pelo botão e pela tecla P');
state.running = true;
state.paused = false;
w.document.dispatchEvent(new w.KeyboardEvent('keydown', { code: state.shortcuts.pause, bubbles: true, cancelable: true }));
r.check('a tecla P pausa a partida', state.paused === true);
r.check('a tela visual de pausa aparece', !$('pauseOverlay').classList.contains('hidden'));
$('pauseContinueBtn').click();
r.check('Continuar fecha a tela e retoma o jogo', state.paused === false && $('pauseOverlay').classList.contains('hidden'));
$('pause').click();
r.check('o botão Pausar também abre a tela', state.paused === true && !$('pauseOverlay').classList.contains('hidden'));
$('pauseContinueBtn').click();
r.check('o botão Continuar retoma a partida', state.paused === false);

// Não deve interpretar a letra P digitada no campo de nome como atalho de pausa.
$('myName').focus();
$('myName').dispatchEvent(new w.KeyboardEvent('keydown', { code: state.shortcuts.pause, bubbles: true, cancelable: true }));
r.check('digitar no campo de nome não pausa a partida', state.paused === false);

r.secao('Proteção no nascimento e recorde de tamanho');
state.running = false;
state.count = 1;
state.mapW = 40;
state.mapH = 31;
state.snakes = [];
state.alive = [];
state.dirs = [];
state.nextDirs = [];
state.spawnProtectionUntil = Array(6).fill(0);
loop.spawn(0);
const remainingProtection = state.spawnProtectionUntil[0] - Date.now();
r.check('a minhoca recebe proteção por aproximadamente 3 segundos', remainingProtection > 2500 && remainingProtection <= 3000, String(remainingProtection));
const headAtSpawn = state.snakes[0][0];
const directionAtSpawn = state.dirs[0];
const towardCenter = (state.mapW / 2 - headAtSpawn.x) * directionAtSpawn.x + (state.mapH / 2 - headAtSpawn.y) * directionAtSpawn.y;
r.check('a direção inicial aponta da posição real para o centro', towardCenter > 0, `produto=${towardCenter}, cabeça=${JSON.stringify(headAtSpawn)}, direção=${JSON.stringify(directionAtSpawn)}`);
r.check('os três segmentos nascem dentro dos limites do mapa', state.snakes[0].every((p) => p.x >= 0 && p.x < state.mapW && p.y >= 0 && p.y < state.mapH));
const snakeAtSpawn = state.snakes[0].length;
loop.kill(0);
r.check('uma tentativa de eliminação durante a proteção é ignorada', state.alive[0] === true && state.snakes[0].length === snakeAtSpawn);

state.spawnProtectionUntil[0] = 0;
state.snakes[0] = Array.from({ length: 14 }, (_, i) => ({ x: 10 + i, y: 10 }));
state.scores[0] = 20;
state.foods = [];
loop.kill(0);
r.check('o maior tamanho da minhoca é gravado ao terminar a partida', storage.loadBestLength() === 14, String(storage.loadBestLength()));

r.secao('Patente, duração e campo Online');
for (const achievement of config.ACHIEVEMENTS.slice(0, 15)) {
  const unlocked = storage.unlockAchievement(achievement.id);
  if (unlocked) w.document.dispatchEvent(new w.CustomEvent('achievementUnlocked', { detail: unlocked }));
}
r.check('a patente acompanha 15 conquistas desbloqueadas', $('achievementRankPoints').textContent === '15', $('achievementRankPoints').textContent);
r.check('15 conquistas correspondem à patente Combatente de Prata', $('achievementRankName').textContent === 'Combatente de Prata', $('achievementRankName').textContent);
r.check('a segunda aparição aceita 32 segundos com passo de 1', $('hunterDuration2').step === '1' && $('hunterDuration2').value === '32', `step=${$('hunterDuration2').step}, valor=${$('hunterDuration2').value}`);
r.check('tempo abaixo de um minuto aparece em segundos', storage.formatPlaytime(45000) === '45s', storage.formatPlaytime(45000));
r.check('tempo zerado continua aparecendo como 0min', storage.formatPlaytime(0) === '0min', storage.formatPlaytime(0));

r.fim(w.__erros);
