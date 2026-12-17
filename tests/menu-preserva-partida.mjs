// Garante que voltar ao menu durante uma partida local salva o progresso atual.
import { RAIZ, novoRelatorio, criarJanela, ativar, importarDe } from './_ambiente.mjs';

const w = criarJanela();
ativar(w);
const importar = importarDe(RAIZ);
await importar('js/main_stable_342.js');
const { state } = await importar('js/state.js');
const { loadSavedGame } = await importar('js/loop_stable_336.js');
const r = novoRelatorio();

state.running = true;
state.paused = false;
state.scores = [321, 0, 0, 0, 0, 0];
w.document.getElementById('back').click();

const saved = loadSavedGame();
r.check('Menu retorna à tela inicial sem manter a partida rodando', state.running === false);
r.check('Menu salva a partida local em andamento', !!saved);
r.check('progresso da pontuação foi preservado', saved?.scores?.[0] === 321);
r.check('salvamento continua disponível para retomar', w.localStorage.getItem('snakeArenaSavedGame') !== null);
r.fim(w.__erros);
