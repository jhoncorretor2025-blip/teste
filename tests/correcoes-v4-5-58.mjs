// Regressões da v4.5.58: desafio de sobreviver não soma o tempo a cada tick,
// tempo total curto não vira "0min" e os gatilhos das correções existem no jogo real.
import fs from 'fs';
import path from 'path';
import { RAIZ, novoRelatorio } from './_ambiente.mjs';

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
globalThis.document = { getElementById: () => null, querySelectorAll: () => [], dispatchEvent: () => true, addEventListener: () => {} };
globalThis.window = { addEventListener: () => {} };

const r = novoRelatorio();
r.secao('Desafio de sobreviver 90s (executa a progressão de verdade)');
store.set('snakeArenaProgressionV1', JSON.stringify({
  dailyChallenge: { id: 'daily_survive90', title: '🛡️ Sobrevivente do Dia', desc: 'Sobreviva 90 segundos', target: 90, type: 'survive', rewardCoins: 40, rewardXp: 140, progress: 0, completed: false },
}));
const { trackProgressionEvent, loadProgression } = await import('../js/progression.js');
// O loop manda o tempo TOTAL da vida atual a cada tick: 1s, 2s, 3s... Somando,
// passaria de 90 rapidinho; o certo é o progresso ser o maior valor (30).
for (let s = 1; s <= 30; s++) trackProgressionEvent('survive', s);
let daily = loadProgression().dailyChallenge;
r.check('30s de vida = progresso 30, sem completar', daily.progress === 30 && !daily.completed, `progresso=${daily.progress}`);
trackProgressionEvent('survive', 90);
daily = loadProgression().dailyChallenge;
r.check('90s de vida completa o desafio', daily.progress === 90 && daily.completed);

r.secao('Tempo total e maior cobra');
const { formatPlaytime } = await import('../js/storage.js');
r.check('45s jogados mostra "45s", não "0min"', formatPlaytime(45000) === '45s', formatPlaytime(45000));
r.check('0 continua "0min"', formatPlaytime(0) === '0min');
r.check('2min continua "2min"', formatPlaytime(120000) === '2min');

r.secao('Gatilhos no código que o jogo realmente executa');
const main = fs.readFileSync(path.join(RAIZ, 'js/main_stable_342.js'), 'utf8');
const loop = fs.readFileSync(path.join(RAIZ, 'js/loop_stable_336.js'), 'utf8');
const index = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(RAIZ, 'css/style.css'), 'utf8');
r.check('nome do cartão sincroniza e salva', main.includes("$('myName').value = e.target.value; persistProfile();"));
r.check('"Mostrar meu nome" persiste no perfil', main.includes('showName: state.show[0]') && main.includes('profile.showName'));
r.check('pause tem aviso visual e botão Continuar', index.includes('id="pausedOverlay"') && main.includes("'▶️ Continuar'"));
r.check('tempo pausado é descontado da sobrevivência', main.includes('state.spawnedAt = state.spawnedAt.map'));
r.check('Menu durante a partida salva o progresso sem pedir confirmação', main.includes('if (state.running && !net.isOnline()) snapshotGameState();') && !main.includes('!state.paused && !confirm'));
r.check('loop ativo salva maior cobra', loop.includes('saveBestLength(mySnake.length)'));
r.check('tela de progresso preenche maior cobra', main.includes("$('progressLengthValue')"));
r.check('campo da sala simples tem largura mínima', css.includes('.onlineSimpleLinkRow .input{width:100%;min-width:160px'));
r.check('diálogo de paisagem escondido fica invisível', css.includes('.landscapeHint{visibility:hidden}'));
r.check('barra de abas não cobre o fim dos cards', css.includes('scroll-padding-bottom:calc(96px'));
r.fim();
