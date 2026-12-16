// Teste de ponta a ponta da Aula 2 (dentro do index.html) contra o servidor local de teste.
// Uso: com `node testes/servidor-local.mjs 8790` rodando, executar pelo browser_run_code do Playwright.
// Testa: atividade a2* bloqueada, liberação pelo professor, as 6 atividades no celular (375px),
// nota corrigida no servidor, liberação da Aula 2 para estudo e o redirecionamento do aula-02.html.
async (page) => {
  const U = 'http://localhost:8790', log = [], falhas = [];
  const ok = (cond, txt) => { (cond ? log : falhas).push((cond ? 'ok  ' : 'FALHA ') + txt); };
  const api = async (d) => (await page.request.post(U + '/api', { data: JSON.stringify(d) })).json();
  const banco = async () => { const b = await (await page.request.get(U + '/__banco')).json(), o = {}; for (const k in b) { const [h, ...rs] = b[k]; o[k] = rs.map(r => Object.fromEntries(h.map((c, i) => [c, r[i]]))); } return o; };
  await page.request.post(U + '/__reset'); await page.request.post(U + '/__falha', { data: JSON.stringify({ modo: 'ok' }) });
  const prof = await api({ acao: 'prof_entrar', senha: 'Teste-Prof-123' });
  ok(prof.ok && Array.isArray(prof.aulas), 'professor entra e recebe a lista de aulas liberadas');
  const browser = page.context().browser();
  const c = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  const p = await c.newPage(); p.on('pageerror', e => falhas.push('FALHA erro JS: ' + e.message)); p.on('dialog', d => d.accept());
  const larg = async (n) => { const w = await p.evaluate(() => document.documentElement.scrollWidth); ok(w <= 376, n + ': sem rolagem para o lado (' + w + 'px)'); };
  const nota = async (atv) => { const r = (await banco()).ATIVIDADES.filter(x => x.atividade_id === atv); return r.length ? r[r.length - 1] : null; };

  await p.goto(U + '/?a=a2maq'); await p.waitForTimeout(600);
  ok(/não foi liberada/.test(await p.$eval('#lockTit', e => e.textContent)), 'a2maq bloqueada antes de liberar');
  const A2 = ['a2mexe', 'a2maq', 'a2ciclo', 'a2livro', 'a2dec', 'a2aval'];
  const cfg = await api({ acao: 'prof_config', token: prof.token, liberadas: A2, completo: false, aulas: [] });
  ok(cfg.ok && cfg.liberadas.length === 6, 'professor libera as 6 atividades da Aula 2');

  await p.goto(U + '/?a=a2mexe'); await p.waitForTimeout(600);
  await p.fill('#gNome', 'Aluno Teste Dois'); await p.fill('#gTurma', 'LOTUS7'); await p.click('#formNovo button[type=submit]'); await p.waitForTimeout(700);
  const cod = await p.textContent('#credCod'); await p.fill('#credConf', cod); await p.click('#credOk'); await p.waitForTimeout(600);
  ok(await p.isVisible('#a2mexe'), 'aluno entra na a2mexe');

  const quiz = async (id, resp) => {
    await p.goto(U + '/?a=' + id); await p.waitForTimeout(700); await larg(id);
    for (let i = 0; i < resp.length; i++) await p.click(`#${id}Q [data-q="${i}"][data-k="${resp[i]}"]`);
    await p.waitForTimeout(1000); return nota(id);
  };
  // a2mexe: erra a 2ª de primeira e depois acerta (vale a primeira)
  await p.goto(U + '/?a=a2mexe'); await p.waitForTimeout(700); await larg('a2mexe');
  const M = [0, 1, 0, 1, 0, 1, 1, 0];
  await p.click('#a2mexeQ [data-q="1"][data-k="0"]');
  ok(/30 dias/.test(await p.textContent('#a2mexeQ .card:nth-child(2) .fb')), 'a2mexe: errou, aparece a dica');
  for (let i = 0; i < 8; i++) await p.click(`#a2mexeQ [data-q="${i}"][data-k="${M[i]}"]`);
  await p.waitForTimeout(1000);
  let r = await nota('a2mexe'); ok(r && +r.nota === 7 && +r.total === 8, 'a2mexe: servidor corrige 7 de 8 (vale a primeira) → ' + (r && r.nota));
  r = await quiz('a2maq', [1, 2, 1]); ok(r && +r.nota === 3, 'a2maq: 3 de 3 → ' + (r && r.nota));
  r = await quiz('a2ciclo', [0, 2, 0]); ok(r && +r.nota === 2, 'a2ciclo: 2 de 3 → ' + (r && r.nota));
  r = await quiz('a2aval', [0, 1, 2, 1, 2, 1]); ok(r && +r.nota === 6, 'a2aval: 6 de 6 → ' + (r && r.nota));

  // a2livro
  await p.goto(U + '/?a=a2livro'); await p.waitForTimeout(700); await larg('a2livro');
  const LVT = ['e', 's', 's', 'n', 'e', 'n', 'r', 's', 'n', 'e', 's', 'e', 'e', 's', 'e', 's'];
  await p.click('#lvEnviar'); ok(/Falta classificar/.test(await p.textContent('#lvErr')), 'a2livro: avisa o que falta');
  for (let i = 0; i < 16; i++) await p.click(`#lvLista [data-m="${i}"][data-t="${LVT[i]}"]`);
  await p.fill('#lvSaldo', '2.030'); await p.fill('#lvMenor', '1500'); await p.click('#lvEnviar'); await p.waitForTimeout(1000);
  ok(/R\$ 2\.030/.test(await p.textContent('#lvRes')) && /não é/.test(await p.textContent('#lvRes')), 'a2livro: confere o saldo e aponta o menor saldo errado');
  r = await nota('a2livro'); ok(r && +r.nota === 17 && +r.total === 18, 'a2livro: servidor corrige 17 de 18 → ' + (r && r.nota));
  ok((await banco()).MOVIMENTACOES.some(x => /Oficina|Moto Peças|Aluguel/.test(JSON.stringify(x))), 'a2livro: grava as linhas em MOVIMENTACOES');

  // a2dec
  await p.goto(U + '/?a=a2dec'); await p.waitForTimeout(700); await larg('a2dec');
  await p.click('#dcEnviar'); ok(/Escolha/.test(await p.textContent('#dcErr')), 'a2dec: pede ação e indicador');
  await p.click('#dcAcao [data-v="nego"]'); await p.click('#dcInd [data-v="vendas"]'); await p.click('#dcEnviar'); await p.waitForTimeout(1000);
  ok(/Vendas não mostram/.test(await p.textContent('#dcRes')), 'a2dec: explica por que o indicador de vendas é fraco');
  r = await nota('a2dec'); ok(r && +r.nota === 1 && +r.total === 2, 'a2dec: servidor corrige 1 de 2 → ' + (r && r.nota));

  // recarregar recupera a resposta
  await p.goto(U + '/?a=a2livro&r=1'); await p.waitForTimeout(900);
  ok(await p.$eval('#lvSaldo', e => e.value) !== '', 'a2livro: ao voltar, a resposta enviada aparece de novo');

  // parcial do professor
  const par = await api({ acao: 'prof_parcial', token: prof.token, atv: 'a2livro' });
  ok(par.ok, 'parcial da a2livro responde');

  // liberação da Aula 2 para estudo
  const cfg2 = await api({ acao: 'prof_config', token: prof.token, liberadas: [], completo: false, aulas: [2] });
  ok(cfg2.ok && cfg2.aulas.join() === '2' && cfg2.completo === false, 'só a Aula 2 aberta para estudo');
  const c2 = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true }); const q = await c2.newPage();
  q.on('pageerror', e => falhas.push('FALHA erro JS (estudo): ' + e.message));
  await q.goto(U + '/'); await q.waitForTimeout(1000);
  const est = await q.evaluate(() => ({ modo: document.body.classList.contains('modo-aluno'), ids: [...document.querySelectorAll('.slide')].filter(s => !s.hidden).map(s => s.id) }));
  ok(est.modo && est.ids[0] === 'a2-capa', 'aluno abre o link e cai na Aula 2');
  ok(!est.ids.some(i => /^c-|a2-acesso|a2-din-|a2-intervalo/.test(i)), 'versão de estudo sem QR, sem dinâmicas e sem intervalo');
  ok(!est.ids.some(i => /^s\d/.test(i)), 'Aula 1 fechada não aparece');
  await q.goto(U + '/?a=a1diag'); await q.waitForTimeout(700);
  ok(/não foi liberada/.test(await q.$eval('#lockTit', e => e.textContent)), 'atividade da Aula 1 continua fechada');
  // redirecionamento
  await q.goto(U + '/aula-02.html#s-ed1'); await q.waitForTimeout(1200);
  ok(/index\.html#a2-ed1$|\/#a2-ed1$/.test(q.url()), 'aula-02.html#s-ed1 vai para o slide certo → ' + q.url());
  await q.goto(U + '/aula-02.html?prof'); await q.waitForTimeout(1000);
  ok(/\?prof#a2$/.test(q.url()), 'aula-02.html?prof leva ao modo professor da Aula 2 → ' + q.url());
  await c.close(); await c2.close();
  return { ok: log.length, falhas, log };
}
