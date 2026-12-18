// Teste de ponta a ponta do backend (contra o servidor local de teste, sem tocar na planilha real).
// Uso: node testes/teste-backend.mjs [url-base]   (padrão http://localhost:8790)
const BASE = process.argv[2] || 'http://localhost:8790';
const API = BASE + '/api';
let falhas = 0, oks = 0;
function ok(c, msg) { if (c) { oks++; console.log('  ok   ' + msg); } else { falhas++; console.log('  FALHA ' + msg); } }
const post = d => fetch(API, { method: 'POST', body: JSON.stringify(d) }).then(r => r.json());
const req = () => crypto.randomUUID();
const banco = () => fetch(BASE + '/__banco').then(r => r.json());
const tab = (b, nome) => { const [cab, ...l] = b[nome] || [[]]; return l.map(x => Object.fromEntries(cab.map((c, i) => [c, x[i]]))); };

await fetch(BASE + '/__reset', { method: 'POST' });
await fetch(BASE + '/__falha', { method: 'POST', body: '{"modo":"ok"}' });

console.log('1. Cadastro e identificação');
let r = await post({ acao: 'cadastrar', nome: 'Maria Silva', codigoTurma: 'ERRADO', req: req() });
ok(!r.ok && /turma/i.test(r.erro), 'código da turma errado é recusado');
r = await post({ acao: 'cadastrar', nome: 'Maria', codigoTurma: 'LOTUS7', req: req() });
ok(!r.ok, 'nome sem sobrenome é recusado');
r = await post({ acao: 'cadastrar', nome: '=HYPERLINK("x") Silva', codigoTurma: 'LOTUS7', req: req() });
ok(!r.ok, 'nome com fórmula é recusado');
const rq = req();
const A = await post({ acao: 'cadastrar', nome: 'Maria Silva', codigoTurma: 'lotus7', req: rq });
ok(A.ok && /^G2-[A-Z0-9]{4}$/.test(A.aluno.id) && /^[A-Z0-9]{6}$/.test(A.codigo) && /^[a-f0-9]{64}$/.test(A.token), 'cadastro devolve ID, código e token');
const A2 = await post({ acao: 'cadastrar', nome: 'Maria Silva', codigoTurma: 'LOTUS7', req: rq });
ok(A2.ok && A2.aluno.id === A.aluno.id, 'reenvio do mesmo cadastro não cria aluno duplicado');
const V = await post({ acao: 'cadastrar', nome: '  maria   SÍLVA ', codigoTurma: 'LOTUS7', req: req() });
ok(V.ok && V.voltou && V.aluno.id === A.aluno.id && !V.codigo && /^[a-f0-9]{64}$/.test(V.token), 'voltar com o MESMO nome (sem ligar para maiúsculas, acentos e espaços) entra na mesma conta, sem ID nem código');
const V2 = await post({ acao: 'cadastrar', nome: 'Maria Silva', codigoTurma: 'ERRADO', req: req() });
ok(!V2.ok && /turma/i.test(V2.erro), 'voltar pelo nome ainda exige o código da turma');
ok(V.expira - Date.now() > 20 * 24 * 3600 * 1000, 'o acesso no celular dura o curso todo (mais de 20 dias)');
const B = await post({ acao: 'cadastrar', nome: 'Maria Souza', codigoTurma: 'LOTUS7', req: req() });
ok(B.ok && B.aluno.id !== A.aluno.id && !B.voltou, 'nome diferente cria outro aluno');
let b = await banco();
ok(tab(b, 'ALUNOS').length === 2, 'planilha tem 2 alunos (não 3)');
ok(tab(b, 'ALUNOS').every(a => a.codigo_hash && !JSON.stringify(a).includes(A.codigo)), 'código de acesso NÃO fica gravado em texto na planilha');
ok(tab(b, 'SESSOES').every(s => !JSON.stringify(s).includes(A.token)), 'token NÃO fica gravado em texto na planilha');
ok(tab(b, 'NEGOCIOS').length === 2, 'cada aluno ganhou a sua instância do Comércio Nova Olinda');

r = await post({ acao: 'entrar', alunoId: A.aluno.id, codigo: B.codigo });
ok(!r.ok, 'código de outro aluno não entra');
r = await post({ acao: 'entrar', alunoId: A.aluno.id.toLowerCase(), codigo: A.codigo.toLowerCase() });
ok(r.ok && r.aluno.id === A.aluno.id, 'login com ID e código (minúsculas aceitas)');
const tokA2 = r.token;
for (let i = 0; i < 5; i++) await post({ acao: 'entrar', alunoId: B.aluno.id, codigo: 'AAAAAA' });
r = await post({ acao: 'entrar', alunoId: B.aluno.id, codigo: B.codigo });
ok(!r.ok && /tentativas/.test(r.erro), 'depois de 5 erros, bloqueia por 10 minutos (mesmo com o código certo)');

console.log('2. Liberação e professor');
r = await post({ acao: 'enviar', token: A.token, atv: 'a1class', base: 0, req: req(), dados: { r: {} } });
ok(!r.ok && /liberada/.test(r.erro), 'atividade bloqueada não aceita envio');
r = await post({ acao: 'prof_entrar', senha: 'errada' });
ok(!r.ok, 'senha de professor errada é recusada');
const P = await post({ acao: 'prof_entrar', senha: 'Teste-Prof-123' });
ok(P.ok && P.token, 'professor entra');
r = await post({ acao: 'prof_config', token: A.token, liberadas: ['a1class'], completo: false });
ok(!r.ok, 'token de ALUNO não consegue liberar atividade');
r = await post({ acao: 'prof_config', token: P.token, liberadas: ['a1diag', 'a1class', 'a1ret', 'a1mov', 'a1contas', 'a1comp', 'a1aval', 'xx'], completo: false });
ok(r.ok && r.liberadas.length === 7, 'professor libera as 7 atividades (id inválido ignorado)');
r = await fetch(API).then(x => x.json());
ok(r.ok && r.liberadas.length === 7 && !('senha' in r), 'GET público mostra liberadas e não mostra senha');

console.log('3. Correção no servidor (gabarito)');
const tok = A.token;
const env = (atv, dados, base = 0, t = tok, rid = req()) => post({ acao: 'enviar', token: t, atv, base, req: rid, dados });
r = await env('a1diag', { perfil: 'informal', r: { q0: 2, q1: 2, q2: 0, q3: 2, q4: 2, q5: 0, q6: 2, q7: 2 } });
ok(r.ok && r.nota === 16, 'diagnóstico: hábitos todos bons = 16 de 16');
const cl = ['pj', 'pf', 'pj', 'pf', 'pj', 'pf', 'pj', 'pf', 'pj', 'pf'];
r = await env('a1class', { r: Object.fromEntries(cl.map((v, i) => ['i' + i, v])) });
ok(r.ok && r.nota === 10, 'classificação: 10 de 10');
r = await env('a1ret', { retirada: 2000, forma: 'prolabore', lucro: 'nao' });
ok(r.ok && r.nota === 2 && r.resultado.menor === -1400 && r.resultado.diaMenor === 'terça', 'retirada de R$ 2.000: caixa fica em −1.400 na terça (nota 2 de 3)');
r = await env('a1ret', { retirada: 600, forma: 'prolabore', lucro: 'nao' }, 1);
ok(r.ok && r.nota === 3 && r.resultado.menor === 0, 'retirada de R$ 600: caixa chega a zero na terça, sem faltar (nota 3)');
const mv = ['e', 'e', 'n', 'n', 's', 's', 's', 's', 's', 's', 'r', 'n'];
r = await env('a1mov', { t: Object.fromEntries(mv.map((v, i) => ['i' + i, v])), saldo: 5500 });
ok(r.ok && r.nota === 13 && r.resultado.saldoRegistrado === 5500, 'livro-caixa: 13 de 13 e saldo registrado R$ 5.500');
const docs = [['p', 3200, 5], ['p', 1200, 10], ['p', 450, 12], ['p', 965, 20], ['p', 2000, 25], ['r', 3000, 7], ['r', 5000, 30]];
r = await env('a1contas', { c: docs.map(x => ({ tipo: x[0], valor: x[1], dia: x[2] })), diaMenor: 25, menor: 685 });
ok(r.ok && r.nota === 9 && r.resultado.aReceber === 8000 && r.resultado.aPagar === 7815, 'contas: 9 de 9; a receber 8.000; a pagar 7.815');
r = await env('a1comp', { acoes: [{ k: 'conta', prazo: 'semana' }, { k: 'anotar', prazo: 'semana' }], indicador: '=1+1 conferir toda sexta', frase: '@ok' });
ok(r.ok, 'compromisso salvo');
r = await env('a1aval', { r: { q0: 3, q1: 0, q2: 0, q3: 0, q4: 0, q5: 1, q6: 0, q7: 0 } });
ok(r.ok && r.nota === 8, 'avaliação: 8 de 8');
r = await env('a1aval', { r: { q0: 9 } }, 1);
ok(!r.ok, 'avaliação com resposta fora das opções é recusada');
b = await banco();
const pa = tab(b, 'PLANO_ACAO').find(x => x.aluno_id === A.aluno.id);
ok(pa && !String(pa.indicador).startsWith('=') && !String(pa.observacao).startsWith('@'), 'texto com = ou @ não vira fórmula');
const neg = tab(b, 'NEGOCIOS').find(x => x.aluno_id === A.aluno.id && x.situacao === 'ativo');
ok(neg && neg.saldo_registrado === 5500 && neg.a_receber === 8000 && neg.a_pagar === 7815, 'negócio do aluno guarda saldo, a receber e a pagar');
ok(tab(b, 'NEGOCIOS').some(x => x.aluno_id === A.aluno.id && x.situacao === 'substituida'), 'versão anterior do negócio preservada');

console.log('4. Anti-duplicidade, versões e concorrência');
const rid = req();
const errado = { r: Object.fromEntries(cl.map((v, i) => ['i' + i, i === 0 ? 'pf' : v])) };
r = await env('a1class', errado, 1, tok, rid);
ok(r.ok && r.versao === 2 && r.nota === 9, 'reenvio corrigido vira versão 2');
r = await env('a1class', errado, 1, tok, rid);
ok(r.ok && r.duplicado && r.versao === 2, 'mesmo envio repetido NÃO cria versão 3');
r = await env('a1class', errado, 1, tokA2, req());
ok(!r.ok && r.conflito && r.versao === 2, 'outro aparelho com versão velha recebe "conflito" (não sobrescreve)');
b = await banco();
const hist = tab(b, 'ATIVIDADES').filter(x => x.aluno_id === A.aluno.id && x.atividade_id === 'a1class');
ok(hist.length === 2 && hist.filter(x => x.situacao === 'atual').length === 1, 'histórico: 2 versões guardadas, 1 atual');
const cls = tab(b, 'CLASSIFICACAO').filter(x => x.aluno_id === A.aluno.id);
ok(cls.length === 20 && cls.filter(x => x.situacao === 'substituida').length === 10, 'respostas corrigidas preservam a versão anterior (20 linhas)');
const pr = tab(b, 'PROGRESSO').find(x => x.aluno_id === A.aluno.id && x.atividade_id === 'a1class');
ok(pr.nota_primeira === 10 && pr.nota_melhor === 10 && pr.versao === 2, 'progresso guarda nota de primeira e a melhor');

console.log('5. Isolamento entre alunos');
const C = await post({ acao: 'cadastrar', nome: 'João Pereira', codigoTurma: 'LOTUS7', req: req() });
r = await post({ acao: 'eu', token: C.token });
ok(r.ok && r.aluno.id === C.aluno.id && r.progresso.length === 0, 'aluno novo não vê o progresso da Maria');
r = await post({ acao: 'estado', token: C.token, atv: 'a1class' });
ok(r.ok && r.versao === 0 && !r.ultimo, 'estado da atividade do João vem vazio');
r = await post({ acao: 'enviar', token: C.token, atv: 'a1class', base: 0, req: req(), dados: { r: Object.fromEntries(cl.map((v, i) => ['i' + i, 'pf'])) }, alunoId: A.aluno.id });
ok(r.ok && r.versao === 1, 'mesmo mandando alunoId da Maria, o envio vai para o João (servidor usa o token)');
b = await banco();
ok(tab(b, 'ATIVIDADES').filter(x => x.aluno_id === A.aluno.id && x.atividade_id === 'a1class' && x.situacao === 'atual')[0].versao === 2, 'versão da Maria continua intacta');
r = await post({ acao: 'eu', token: 'f'.repeat(64) });
ok(!r.ok && r.semSessao, 'token inventado não acessa nada');

console.log('6. Rascunho e recuperação');
r = await post({ acao: 'rascunho', token: C.token, atv: 'a1mov', dados: { t: { i0: 'e' }, saldo: '' } });
ok(r.ok, 'rascunho salvo');
const L = await post({ acao: 'entrar', alunoId: C.aluno.id, codigo: C.codigo });
r = await post({ acao: 'estado', token: L.token, atv: 'a1mov' });
ok(r.ok && r.rascunho && r.rascunho.t.i0 === 'e' && r.situacao === 'em_andamento', 'outro aparelho recupera o rascunho');

console.log('7. Sair e novo código');
r = await post({ acao: 'sair', token: L.token });
r = await post({ acao: 'eu', token: L.token });
ok(!r.ok && r.semSessao, 'depois de sair, o token não vale mais');
r = await post({ acao: 'prof_novo_codigo', token: P.token, alunoId: C.aluno.id });
ok(r.ok && r.codigo && r.codigo !== C.codigo, 'professor gera código novo');
r = await post({ acao: 'eu', token: C.token });
ok(!r.ok, 'sessões antigas do aluno são encerradas');
r = await post({ acao: 'entrar', alunoId: C.aluno.id, codigo: C.codigo });
ok(!r.ok, 'código antigo não entra mais');

console.log('8. Painel e parcial');
r = await post({ acao: 'prof_painel', token: P.token });
ok(r.ok && r.alunos.length === 3 && r.erros['a1class|0'], 'painel lista alunos, notas e erros por questão');
r = await post({ acao: 'prof_painel', token: A.token });
ok(!r.ok, 'aluno não abre o painel');
r = await post({ acao: 'prof_parcial', token: P.token, atv: 'a1class' });
ok(r.ok && r.poucos && r.n === 2, 'parcial esconde com menos de 3 respostas');

console.log('9. Falha de conexão');
await fetch(BASE + '/__falha', { method: 'POST', body: '{"modo":"cair"}' });
r = await fetch(API, { method: 'POST', body: '{}' }).then(x => x.status);
ok(r === 503, 'modo "servidor fora" responde 503');
await fetch(BASE + '/__falha', { method: 'POST', body: '{"modo":"ok"}' });

console.log(`\n${oks} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
