// Teste local do orquestrador contra um GitHub simulado (sem rede, sem custo).
// Uso: node .agents/orquestrador/teste-orquestrador.mjs
import http from 'node:http';

import { writeFileSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SCRIPT = join(RAIZ, '.agents/orquestrador/orquestrador.mjs');
let oks = 0, falhas = 0;
const ok = (c, m) => { c ? oks++ : falhas++; console.log((c ? '  ok    ' : '  FALHA ') + m); };

// ---- GitHub falso ----
const G = { issues: {}, comments: [], dispatches: [], nextComment: 1, pulls: {} };
function novaIssue(n, labels, body = 'task_id: GES2-TESTE\nDescrição') { G.issues[n] = { number: n, title: 'Tarefa ' + n, body, state: 'open', labels: labels.map(name => ({ name })) }; }
const srv = http.createServer((req, res) => {
  let b = ''; req.on('data', c => b += c); req.on('end', () => {
    const u = new URL(req.url, 'http://x'), p = u.pathname, d = b ? JSON.parse(b) : null;
    const env = (s, o) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(o === undefined ? '' : JSON.stringify(o)); };
    let m;
    if ((m = p.match(/\/issues\/(\d+)\/comments$/))) {
      const n = +m[1];
      if (req.method === 'GET') { const pg = +(u.searchParams.get('page') || 1); return env(200, pg > 1 ? [] : G.comments.filter(c => c.issue === n)); }
      const c = { id: G.nextComment++, issue: n, body: d.body, user: { login: 'github-actions[bot]' }, created_at: new Date().toISOString() }; G.comments.push(c); return env(201, c);
    }
    if ((m = p.match(/\/issues\/comments\/(\d+)$/))) { const c = G.comments.find(x => x.id === +m[1]); c.body = d.body; return env(200, c); }
    if ((m = p.match(/\/issues\/(\d+)\/labels$/))) { G.issues[+m[1]].labels = d.labels.map(name => ({ name })); return env(200, G.issues[+m[1]].labels); }
    if ((m = p.match(/\/issues\/(\d+)$/))) return env(200, G.issues[+m[1]]);
    if ((m = p.match(/\/pulls\/(\d+)$/))) return env(200, G.pulls[+m[1]]);
    if (p.endsWith('/dispatches')) { G.dispatches.push({ ...d.inputs, ref: d.ref }); return env(204); }
    env(404, { message: 'nao simulado ' + p });
  });
});
await new Promise(r => srv.listen(0, r));
const API = `http://127.0.0.1:${srv.address().port}`;
const tmp = mkdtempSync(join(tmpdir(), 'agentes-'));

import { spawn } from 'node:child_process';
function rodarA(args, o = {}) {
  return new Promise(res => {
    const env = { ...process.env, GITHUB_API_URL: API, GITHUB_TOKEN: 'falso', GITHUB_REPOSITORY: 'x/y', GITHUB_WORKSPACE: RAIZ, AGENTES_ATIVOS: o.ativo ?? 'sim', GITHUB_RUN_ID: '1', GITHUB_SERVER_URL: 'https://github.com', GITHUB_OUTPUT: join(tmp, 'out'), AGENTES_ESPERA_SEGUNDOS: '0', ...(o.env || {}) };
    if (o.evento) { const f = join(tmp, 'ev.json'); writeFileSync(f, JSON.stringify(o.evento)); env.GITHUB_EVENT_PATH = f; env.GITHUB_EVENT_NAME = o.nome; }
    writeFileSync(join(tmp, 'out'), '');
    const p = spawn(process.execPath, [SCRIPT, ...args], { env }); let s = '';
    p.stdout.on('data', d => s += d); p.stderr.on('data', d => s += d); p.on('close', code => res({ s, code }));
  });
}
const labels = n => G.issues[n].labels.map(l => l.name).sort().join(',');
const estado = n => { const c = G.comments.find(x => x.issue === n && x.body.startsWith('<!-- agentes-estado -->')); return c ? JSON.parse(c.body.match(/```json\s*([\s\S]*?)```/)[1]) : null; };
const LUC = { login: 'LucianoCabralSF' }, CODEX = { login: 'chatgpt-codex-connector[bot]' };
const revisao = (pr, texto, state = 'COMMENTED', id = Math.floor(Math.random() * 1e9), sender = CODEX) => ({ nome: 'pull_request_review', evento: { action: 'submitted', sender, pull_request: { number: pr, head: { ref: 'agentes/tarefa-1' } }, review: { id, body: texto, state } } });
const msgJson = (tipo, id, extra = {}) => '```json\n' + JSON.stringify({ protocol_version: '1.0', message_id: id, type: tipo, sender: 'chatgpt', recipient: 'claude', summary: 'x', ...extra }) + '\n```';

console.log('1. Interruptor geral e autorização');
novaIssue(1, ['agent:claude', 'status:pending', 'priority:normal']);
let r = await rodarA(['evento'], { nome: 'issues', ativo: 'nao', evento: { action: 'opened', sender: LUC, issue: G.issues[1] } });
ok(/INTERRUPTOR GERAL DESLIGADO/.test(r.s) && G.dispatches.length === 0, 'interruptor desligado: nada é acionado');
r = await rodarA(['evento'], { nome: 'issues', evento: { action: 'opened', sender: { login: 'estranho' }, issue: G.issues[1] } });
ok(/não autorizado/.test(r.s) && G.dispatches.length === 0, 'tarefa criada por terceiro é ignorada');
r = await rodarA(['evento'], { nome: 'issues', evento: { action: 'opened', sender: { login: 'github-actions[bot]' }, issue: G.issues[1] } });
ok(/anti-loop/.test(r.s), 'evento do próprio robô é ignorado (anti-loop)');

console.log('2. Nova tarefa aciona o Claude (uma única vez)');
r = await rodarA(['evento'], { nome: 'issues', evento: { action: 'opened', sender: LUC, issue: G.issues[1] } });
ok(G.dispatches.length === 1 && G.dispatches[0].modo === 'implementar', 'Claude acionado em modo implementar');
ok(estado(1).task_id === 'GES2-TESTE', 'task_id lido da Issue');

console.log('3. Execução do Claude: preparar → entregar');
r = await rodarA(['preparar', '1', 'implementar']);
ok(labels(1).includes('status:in-progress') && estado(1).revision === 1 && estado(1).lock, 'preparar: in-progress, revisão 1, trava ativa');
r = await rodarA(['preparar', '1', 'implementar']);
ok(/não permite/.test(r.s) || /travada/.test(r.s), 'segunda execução simultânea é recusada');
r = await rodarA(['evento'], { nome: 'issues', evento: { action: 'labeled', label: { name: 'status:pending' }, sender: LUC, issue: { ...G.issues[1], labels: [{ name: 'agent:claude' }, { name: 'status:pending' }] } } });
ok(G.dispatches.length === 1, 'reetiquetar tarefa já iniciada não aciona de novo (idempotência)');
mkdirSync(join(RAIZ, '.agents/runtime'), { recursive: true });
writeFileSync(join(RAIZ, '.agents/runtime/entrega.json'), JSON.stringify({ summary: 'entrega fictícia', tests: [{ name: 't', result: 'pass' }] }));
G.pulls[7] = { number: 7, head: { ref: 'agentes/tarefa-1' } };
r = await rodarA(['entregar', '1', 'abc1234', '7']);
ok(labels(1).includes('status:ready-for-review') && labels(1).includes('agent:chatgpt') && !estado(1).lock, 'entregar: ready-for-review, agente ChatGPT, trava liberada');
ok(G.comments.some(c => c.issue === 7 && /review_request/.test(c.body)), 'pedido de auditoria publicado no PR');

console.log('4. Auditoria → correções (limite de 3 ciclos)');
for (let ciclo = 1; ciclo <= 3; ciclo++) {
  const antes = G.dispatches.length;
  r = await rodarA(['evento'], revisao(7, 'P1: problema no cálculo'));
  ok(G.dispatches.length === antes + 1 && G.dispatches.at(-1).modo === 'corrigir' && estado(1).ciclos_correcao === ciclo, `ciclo ${ciclo}: correção pedida e Claude reacionado`);
  await rodarA(['preparar', '1', 'corrigir']); await rodarA(['entregar', '1', 'def' + ciclo, '7']);
}
const antes = G.dispatches.length;
r = await rodarA(['evento'], revisao(7, 'P1: ainda errado'));
ok(G.dispatches.length === antes && labels(1).includes('status:human-approval') && G.comments.some(c => /limite de \*\*3 ciclos/.test(c.body)), '4º pedido: para e chama o Luciano');

console.log('5. Idempotência, origem e comandos humanos');
r = await rodarA(['evento'], revisao(7, 'P1', 'COMMENTED', 555, { login: 'qualquer' }));
ok(/não autorizado/.test(r.s), 'revisão de terceiro é ignorada');
r = await rodarA(['evento'], { nome: 'issue_comment', evento: { action: 'created', sender: LUC, issue: G.issues[1], comment: { id: 9001, body: '/agentes aprovar' } } });
ok(labels(1).includes('status:approved'), 'Luciano aprova pelo comando /agentes aprovar');
r = await rodarA(['evento'], { nome: 'issue_comment', evento: { action: 'created', sender: LUC, issue: G.issues[1], comment: { id: 9001, body: '/agentes aprovar' } } });
ok(/já processad/.test(r.s), 'o mesmo comando não é processado duas vezes');

console.log('6. Aprovação encadeia só a próxima tarefa autorizada');
novaIssue(2, ['agent:claude', 'status:pending'], 'task_id: GES2-B\nPróxima tarefa autorizada: #3');
novaIssue(3, ['agent:claude', 'status:pending'], 'task_id: GES2-C');
await rodarA(['evento'], { nome: 'issues', evento: { action: 'opened', sender: LUC, issue: G.issues[2] } });
G.pulls[8] = { number: 8, head: { ref: 'agentes/tarefa-2' } };
await rodarA(['preparar', '2', 'implementar']); await rodarA(['entregar', '2', 'aaa', '8']);
const d0 = G.dispatches.length;
r = await rodarA(['evento'], { nome: 'issue_comment', evento: { action: 'created', sender: CODEX, issue: { number: 8, pull_request: {} }, comment: { id: 4242, body: msgJson('approval', 'GES2-B-0009') } } });
ok(labels(2).includes('status:approved') && G.dispatches.length === d0 + 1 && G.dispatches.at(-1).issue === '3', 'aprovação com JSON do protocolo inicia a próxima autorizada (#3)');
r = await rodarA(['evento'], { nome: 'issue_comment', evento: { action: 'created', sender: CODEX, issue: { number: 8, pull_request: {} }, comment: { id: 4243, body: msgJson('approval', 'GES2-B-0009') } } });
ok(G.dispatches.length === d0 + 1, 'mensagem repetida (mesmo message_id) não reaciona nada');
r = await rodarA(['evento'], { nome: 'issue_comment', evento: { action: 'created', sender: CODEX, issue: { number: 8, pull_request: {} }, comment: { id: 4244, body: '```json\n{"protocol_version":"9","type":"approval","message_id":"x"}\n```' } } });
ok(G.dispatches.length === d0 + 1, 'mensagem fora do protocolo não aciona nada');

console.log('7. Heurística da revisão do Codex');
const { interpretarRevisaoSemProtocolo: h } = await import('./orquestrador.mjs');
ok(h('COMMENTED', "Codex Review: Didn't find any major issues.") === 'approval', '"Didn\'t find any major issues" = aprovação');
ok(h('COMMENTED', '![P1 Badge] Fix the total') === 'correction_request', 'achado P1 = correção');
ok(h('APPROVED', '') === 'approval' && h('CHANGES_REQUESTED', '') === 'correction_request', 'estados formais de revisão respeitados');

console.log('8. Classificação da causa da falha');
const { classificarFalha: cf, resultadoDoClaude: rc } = await import('./orquestrador.mjs');
ok(cf('Commit, push e PR', 'remote: Internal Server Error\ngh: No server is currently available to service your request. (HTTP 503)').tipo === 'temporaria', 'HTTP 503 do GitHub = temporária');
ok(cf('Claude', 'API Error: 529 {"type":"overloaded_error"}').tipo === 'temporaria', 'Anthropic 529/overloaded = temporária');
ok(cf('Claude', 'error_max_turns: Reached maximum number of turns (40)').tipo === 'limite', 'error_max_turns = limite de interações');
ok(cf('Conferir', 'Alteração em caminho protegido: .github/x').tipo === 'permanente', 'caminho protegido = permanente');
ok(cf('Claude', 'Could not resolve authentication credentials (401)').tipo === 'permanente', 'falha de autenticação = permanente');
ok(cf('Simulação', 'Erro inesperado XJ-77').tipo === 'desconhecida', 'erro sem padrão = desconhecida');
ok(cf('Claude', 'saldo final R$ 5.500 e a receber 8.000').tipo === 'desconhecida', 'valores em reais (5.500) não são confundidos com HTTP 500');
ok(rc('[{"type":"system"},{"type":"result","subtype":"error_max_turns","num_turns":2}]').subtype === 'error_max_turns', 'lê o resultado final do Claude (JSON em lista)');
ok(rc('{"type":"assistant"}\n{"type":"result","subtype":"success"}').subtype === 'success', 'lê o resultado final do Claude (JSON por linha)');

console.log('9. Cenários de falha no executor');
const dirF = mkdtempSync(join(tmpdir(), 'falha-'));
const passos = (id) => JSON.stringify(Object.fromEntries(['prep', 'branch', 'simular', 'claude', 'verificar', 'protegidos', 'pub', 'entregar'].map(k => [k, { outcome: k === id ? 'failure' : (k === 'prep' || k === 'branch' ? 'success' : 'skipped') }])));
const falhar = async (n, id, texto, extra = {}) => { writeFileSync(join(dirF, 'falha-' + id + '.log'), texto); return rodarA(['falhou', String(n), 'implementar'], { env: { PASSOS_JSON: passos(id), FALHA_DIR: dirF, RUN_URL: 'https://github.com/x/y/actions/runs/' + n + '00', AGENTES_REF: 'manutencao/falhas-workflow', ...extra } }); };
const ultimoComentario = n => G.comments.filter(c => c.issue === n && !c.body.startsWith('<!-- agentes-estado')).at(-1)?.body || '';

// A) temporária: repete uma vez; na 2ª temporária, bloqueia
novaIssue(10, ['agent:claude', 'status:pending']); await rodarA(['preparar', '10', 'implementar']);
let dz = G.dispatches.length;
await falhar(10, 'simular', 'gh: No server is currently available (HTTP 503) [simulada]');
ok(G.dispatches.length === dz + 1 && labels(10).includes('status:pending'), 'temporária (1ª vez): registra e repete uma vez');
ok(/temporária/.test(ultimoComentario(10)) && /runs\/1000/.test(ultimoComentario(10)) && /Simulação de falha/.test(ultimoComentario(10)), 'registro na Issue tem tipo, passo e link da execução');
ok(estado(10).falhas.length === 1 && estado(10).falhas[0].tipo === 'temporaria', 'causa gravada no estado da tarefa');
await rodarA(['preparar', '10', 'implementar']);
dz = G.dispatches.length;
await falhar(10, 'pub', 'remote: Internal Server Error (HTTP 502)');
ok(G.dispatches.length === dz && labels(10).includes('status:blocked') && /bloqueada/.test(ultimoComentario(10)) && /se repetiu/.test(ultimoComentario(10)), 'temporária (2ª vez): não repete de novo e bloqueia');

// B) limite de interações: bloqueia na hora
novaIssue(11, ['agent:claude', 'status:pending']); await rodarA(['preparar', '11', 'implementar']);
dz = G.dispatches.length;
await falhar(11, 'verificar', 'resultado: error_max_turns · turnos: 2\nerror_max_turns: ');
ok(G.dispatches.length === dz && labels(11).includes('status:blocked') && /limite de interações/.test(ultimoComentario(11)) && /runs\/1100/.test(ultimoComentario(11)), 'limite de interações: bloqueia na 1ª vez, com motivo e link');

// C) causa desconhecida: bloqueia na hora
novaIssue(12, ['agent:claude', 'status:pending']); await rodarA(['preparar', '12', 'implementar']);
dz = G.dispatches.length;
await falhar(12, 'simular', 'Erro inesperado XJ-77 [simulada]');
ok(G.dispatches.length === dz && labels(12).includes('status:blocked') && /causa é desconhecida/.test(ultimoComentario(12)) && /runs\/1200/.test(ultimoComentario(12)), 'causa desconhecida: bloqueia na 1ª vez, com motivo e link');
ok(G.dispatches.filter(x => x.issue === '10').at(-1)?.ref === 'manutencao/falhas-workflow', 'nova tentativa sai do mesmo ref da execução que falhou');
rmSync(dirF, { recursive: true, force: true });

rmSync(join(RAIZ, '.agents/runtime'), { recursive: true, force: true });
srv.close();
console.log(`\n${oks} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
