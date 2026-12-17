// Regressão da v4.5.59: voltar ao Menu salva a partida local em vez de apagar o progresso.
import fs from 'fs';
import path from 'path';
import { RAIZ, novoRelatorio } from './_ambiente.mjs';

const r = novoRelatorio();
const main = fs.readFileSync(path.join(RAIZ, 'js/main_stable_342.js'), 'utf8');
const loop = fs.readFileSync(path.join(RAIZ, 'js/loop_stable_336.js'), 'utf8');
const handler = main.split("$('back').addEventListener('click', () => {")[1]?.split("\n});")[0] || '';
r.check('o ponto de entrada importa o salvamento imediato', main.includes('saveCurrentGame } from \'./loop_stable_336.js\''));
r.check('Menu salva antes de parar a partida', handler.indexOf('saveCurrentGame();') >= 0 && handler.indexOf('saveCurrentGame();') < handler.indexOf('state.running = false;'));
r.check('Menu não apaga mais o save ao sair', !handler.includes('clearSavedGame();'));
r.check('o salvamento imediato usa a mesma rotina e chave de sempre', loop.includes("const SAVE_KEY = 'snakeArenaSavedGame'") && loop.includes('export function saveCurrentGame()') && loop.includes('snapshotGameState();'));
r.fim();
