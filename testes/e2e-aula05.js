// Teste de ponta a ponta da Aula 5 (dentro do index.html) contra o servidor local de teste.
// Uso: com `node testes/servidor-local.mjs 8790` rodando, executar pelo browser_run_code do Playwright.
async (page) => {
  const U = 'http://localhost:8790', log = [], falhas = [];
  const ok = (cond, txt) => { (cond ? log : falhas).push((cond ? 'ok  ' : 'FALHA ') + txt); };
  const api = async (d) => (await page.request.post(U + '/api', { data: JSON.stringify(d) })).json();
  const banco = async () => { const b = await (await page.request.get(U + '/__banco')).json(), o = {}; for (const k in b) { const [h, ...rs] = b[k]; o[k] = rs.map(r => Object.fromEntries(h.map((c, i) => [c, r[i]]))); } return o; };
  await page.request.post(U + '/__reset'); await page.request.post(U + '/__falha', { data: JSON.stringify({ modo: 'ok' }) });
  const prof = await api({ acao: 'prof_entrar', senha: 'Teste-Prof-123' });
  ok(prof.ok, 'professor entra');
  const browser = page.context().browser();
  const c = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, acceptDownloads: true });
  const p = await c.newPage(); p.on('pageerror', e => falhas.push('FALHA erro JS: ' + e.message)); p.on('dialog', d => d.accept());
  const larg = async (n) => { const w = await p.evaluate(() => document.documentElement.scrollWidth); ok(w <= 376, n + ': sem rolagem para o lado (' + w + 'px)'); };
  const nota = async (atv) => { const r = (await banco()).ATIVIDADES.filter(x => x.atividade_id === atv); return r.length ? r[r.length - 1] : null; };

  await p.goto(U + '/?a=a5cred'); await p.waitForTimeout(600);
  ok(/não foi liberada/.test(await p.$eval('#lockTit', e => e.textContent)), 'a5cred bloqueada antes de liberar');
  const A5 = ['a5cred', 'a5giro', 'a5dec', 'a5plano', 'a5aval'];
  const cfg = await api({ acao: 'prof_config', token: prof.token, liberadas: A5, completo: false, aulas: [] });
  ok(cfg.ok && cfg.liberadas.length === 5, 'professor libera as 5 atividades da Aula 5');

  await p.goto(U + '/?a=a5cred'); await p.waitForTimeout(600);
  await p.fill('#gNome', 'Aluno Teste Cinco'); await p.fill('#gTurma', 'LOTUS7'); await p.click('#formNovo button[type=submit]'); await p.waitForTimeout(700);
  const cod = await p.textContent('#credCod'); await p.fill('#credConf', cod); await p.click('#credOk'); await p.waitForTimeout(600);
  ok(await p.isVisible('#a5cred'), 'aluno entra na a5cred'); await larg('a5cred');

  const quiz = async (id, resp) => {
    await p.goto(U + '/?a=' + id); await p.waitForTimeout(700); await larg(id);
    for (let i = 0; i < resp.length; i++) await p.click(`#${id}Q [data-q="${i}"][data-k="${resp[i]}"]`);
    await p.waitForTimeout(1000); return nota(id);
  };
  await p.click('#a5credQ [data-q="0"][data-k="0"]');
  ok(/juros simples/.test(await p.textContent('#a5credQ .card:nth-child(1) .fb')), 'a5cred: errou, aparece o comentário daquela alternativa');
  let r = await quiz('a5cred', [1, 2, 0]); ok(r && +r.nota === 2 && +r.total === 3, 'a5cred: 2 de 3 (vale a primeira) → ' + (r && r.nota));
  r = await quiz('a5giro', [2, 1, 0, 2]); ok(r && +r.nota === 4, 'a5giro: 4 de 4 → ' + (r && r.nota));
  r = await quiz('a5aval', [1, 2, 0, 1]); ok(r && +r.nota === 4, 'a5aval: 4 de 4 → ' + (r && r.nota));

  // a5dec: decisão sem resposta única
  await p.goto(U + '/?a=a5dec'); await p.waitForTimeout(700); await larg('a5dec');
  await p.click('#e5Enviar'); ok(/Escolha uma decisão/.test(await p.textContent('#e5Err')), 'a5dec: pede decisão e indicador');
  await p.click('#e5Esc [data-v="emp"]'); await p.click('#e5Ind [data-v="juros"]'); await p.fill('#e5Mud', 'as vendas de gelada não subirem');
  await p.click('#e5Enviar'); await p.waitForTimeout(1000);
  ok(/precisa da reserva antes/i.test(await p.textContent('#e5Res')) && /sozinho não diz/.test(await p.textContent('#e5Res')), 'a5dec: explica a decisão e o indicador fraco');
  r = await nota('a5dec'); ok(r && +r.nota === 0 && +r.total === 1, 'a5dec: 0 de 1 → ' + (r && r.nota));
  await p.click('#e5Ind [data-v="sobra"]'); await p.click('#e5Enviar'); await p.waitForTimeout(1000);
  r = await nota('a5dec'); ok(r && +r.nota === 1, 'a5dec: reenvio com a sobra de caixa → 1 de 1');
  ok((await banco()).SIMULACOES.some(x => /expositor_decisao/.test(JSON.stringify(x))), 'a5dec: grava a decisão em SIMULACOES');

  // a5plano: plano de ação
  await p.goto(U + '/?a=a5plano'); await p.waitForTimeout(700); await larg('a5plano');
  await p.fill('#p5oque', 'Juntar reserva'); await p.click('#p5Enviar');
  ok(/Complete a meta/.test(await p.textContent('#p5Err')), 'a5plano: pede a meta completa');
  await p.fill('#p5quanto', 'R$ 3.250'); await p.fill('#p5ate', 'julho de 2027'); await p.fill('#p5medir', 'saldo toda segunda');
  await p.fill('#p5a1', 'Guardar R$ 500 todo dia 5'); await p.fill('#p5q1', 'dia 5'); await p.fill('#p5c1', 'R$ 500');
  await p.fill('#p5a2', '=Cobrar o Mercadinho'); await p.fill('#p5ind', 'saldo da reserva'); await p.fill('#p5rev', 'segunda');
  await p.click('#p5Enviar'); await p.waitForTimeout(1000);
  r = await nota('a5plano'); ok(r && +r.nota === 1 && +r.total === 1, 'a5plano: plano enviado (1 de 1)');
  const pa = (await banco()).PLANO_ACAO.filter(x => /Juntar reserva/.test(x.observacao || ''));
  ok(pa.length === 2 && pa.every(x => !String(x.acao).startsWith('=')), 'a5plano: 2 ações em PLANO_ACAO, texto com = não vira fórmula');

  // caderno: notas das atividades + plano, gerado no aparelho do aluno
  await p.goto(U + '/#a5-caderno'); await p.waitForTimeout(900);
  await p.evaluate(() => { window.print = () => { window.__imprimiu = 1; }; });
  await p.evaluate(() => document.getElementById('a5cadPdf').click()); await p.waitForTimeout(1500);
  const cad = await p.evaluate(() => ({ vis: !document.getElementById('caderno').hidden, t: document.getElementById('cadConteudo').textContent, pr: window.__imprimiu }));
  ok(cad.vis && /Minhas atividades no curso/.test(cad.t) && /Juros e crédito \(2 de 3\)/.test(cad.t) && /Juntar reserva/.test(cad.t) && /Comprar agora com o empréstimo/.test(cad.t), 'caderno: mostra notas, plano e decisão do aluno' + (cad.vis && /Juros e crédito \(2 de 3\)/.test(cad.t) && /empréstimo/.test(cad.t) ? '' : ' → ' + cad.t.slice(0, 900)));
  ok(cad.pr === 1, 'caderno: abre a impressão (PDF)');
  await p.evaluate(() => document.getElementById('cadFechar').click());
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.evaluate(() => document.getElementById('a5cadXlsx').click())]);
  ok(dl && dl.suggestedFilename() === 'caderno-ges2.xlsx', 'caderno: baixa a planilha .xlsx');

  for (const a of ['a5cred', 'a5dec', 'a5aval']) { const par = await api({ acao: 'prof_parcial', token: prof.token, atv: a }); ok(par.ok, 'parcial da ' + a + ' responde'); }

  // estudo: Aulas 1 a 5 abertas; a 5 é a padrão
  const cfg2 = await api({ acao: 'prof_config', token: prof.token, liberadas: [], completo: true, aulas: [1, 2, 3, 4, 5] });
  ok(cfg2.ok && cfg2.aulas.join() === '1,2,3,4,5', 'Aulas 1 a 5 abertas para estudo');
  const c2 = await browser.newContext({ viewport: { width: 360, height: 760 }, isMobile: true }); const q = await c2.newPage();
  q.on('pageerror', e => falhas.push('FALHA erro JS (estudo): ' + e.message));
  await q.goto(U + '/'); await q.waitForTimeout(1000);
  const est = await q.evaluate(() => ({ ids: [...document.querySelectorAll('.slide')].filter(s => !s.hidden).map(s => s.id), op: [...document.querySelectorAll('#aulaSel option')].map(o => o.value).join() }));
  ok(est.ids[0] === 'a5-capa' && est.op === '1,2,3,4,5', 'aluno cai na Aula 5 e o seletor mostra as Aulas 1 a 5');
  ok(!est.ids.some(i => /^c-|a5-acesso|a5-din|a5-intervalo/.test(i)) && est.ids.length === 27, 'versão de estudo sem QR, dinâmicas e intervalo (' + est.ids.length + ' slides)');
  let largo = [];
  for (let i = 0; i < est.ids.length; i++) { const w = await q.evaluate(() => document.documentElement.scrollWidth); if (w > 360) largo.push(i); await q.click('#next'); await q.waitForTimeout(40); }
  ok(!largo.length, 'celular 360px: nenhum slide da Aula 5 rola para o lado ' + largo.join());
  await q.goto(U + '/aula-05.html#a5-s16'); await q.waitForTimeout(1200);
  ok(/#a5-splitsim$/.test(q.url()), 'aula-05.html#a5-s16 vai para o simulador do split → ' + q.url());
  await q.goto(U + '/aula-05.html?prof'); await q.waitForTimeout(1000);
  ok(/\?prof#a5$/.test(q.url()), 'aula-05.html?prof leva ao modo professor da Aula 5');
  await c.close(); await c2.close();
  return { ok: log.length, falhas, log };
}
