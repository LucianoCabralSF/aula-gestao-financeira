// Teste de ponta a ponta da Aula 4 (dentro do index.html) contra o servidor local de teste.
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
  const c = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  const p = await c.newPage(); p.on('pageerror', e => falhas.push('FALHA erro JS: ' + e.message)); p.on('dialog', d => d.accept());
  const larg = async (n) => { const w = await p.evaluate(() => document.documentElement.scrollWidth); ok(w <= 376, n + ': sem rolagem para o lado (' + w + 'px)'); };
  const nota = async (atv) => { const r = (await banco()).ATIVIDADES.filter(x => x.atividade_id === atv); return r.length ? r[r.length - 1] : null; };

  await p.goto(U + '/?a=a4dre'); await p.waitForTimeout(600);
  ok(/não foi liberada/.test(await p.$eval('#lockTit', e => e.textContent)), 'a4dre bloqueada antes de liberar');
  const A4 = ['a4dre', 'a4luc', 'a4ind', 'a4dec', 'a4aval'];
  const cfg = await api({ acao: 'prof_config', token: prof.token, liberadas: A4, completo: false, aulas: [] });
  ok(cfg.ok && cfg.liberadas.length === 5, 'professor libera as 5 atividades da Aula 4');

  await p.goto(U + '/?a=a4dre'); await p.waitForTimeout(600);
  await p.fill('#gNome', 'Aluno Teste Quatro'); await p.fill('#gTurma', 'LOTUS7'); await p.click('#formNovo button[type=submit]'); await p.waitForTimeout(700);
  const cod = await p.textContent('#credCod'); await p.fill('#credConf', cod); await p.click('#credOk'); await p.waitForTimeout(600);
  ok(await p.isVisible('#a4dre'), 'aluno entra na a4dre'); await larg('a4dre');

  // a4dre: erra a ficha 10 (Mercadinho em 07/01) e esquece o pró-labore no lucro
  const G = ['d', 'd', 'd', 'd', 'd', 'd', 'd', 'd', 'd', 'f', 'f', 'f', 'f'];
  await p.click('#drEnviar'); ok(/Falta decidir/.test(await p.textContent('#drErr')), 'a4dre: avisa o que falta');
  for (let i = 0; i < 13; i++) await p.click(`#drLista [data-r="${i}"][data-t="${i === 9 ? 'd' : G[i]}"]`);
  await p.fill('#drMc', '6.900'); await p.fill('#drLuc', '4950'); await p.click('#drEnviar'); await p.waitForTimeout(1000);
  ok(/Faltou o pró-labore/.test(await p.textContent('#drRes')), 'a4dre: lucro 4.950 ganha a dica do pró-labore');
  ok(/✗ Fica fora: é caixa de janeiro/.test(await p.textContent('#drLista')), 'a4dre: mostra a correção da ficha errada');
  let r = await nota('a4dre'); ok(r && +r.nota === 13 && +r.total === 15, 'a4dre: servidor corrige 13 de 15 → ' + (r && r.nota));
  ok((await banco()).DRE.some(x => /dezembro/.test(JSON.stringify(x))), 'a4dre: grava a DRE do aluno na aba DRE');

  const quiz = async (id, resp) => {
    await p.goto(U + '/?a=' + id); await p.waitForTimeout(700); await larg(id);
    for (let i = 0; i < resp.length; i++) await p.click(`#${id}Q [data-q="${i}"][data-k="${resp[i]}"]`);
    await p.waitForTimeout(1000); return nota(id);
  };
  await p.goto(U + '/?a=a4luc'); await p.waitForTimeout(700);
  await p.click('#a4lucQ [data-q="0"][data-k="0"]');
  ok(/Faltou o pró-labore/.test(await p.textContent('#a4lucQ .card:nth-child(1) .fb')), 'a4luc: errou, aparece o comentário daquela alternativa');
  r = await quiz('a4luc', [1, 2, 0]); ok(r && +r.nota === 2, 'a4luc: 2 de 3 (vale a primeira) → ' + (r && r.nota));
  r = await quiz('a4ind', [2, 0, 1]); ok(r && +r.nota === 3, 'a4ind: 3 de 3 → ' + (r && r.nota));
  r = await quiz('a4aval', [1, 0, 2, 1]); ok(r && +r.nota === 4, 'a4aval: 4 de 4 → ' + (r && r.nota));

  // a4dec: decisão sem resposta única
  await p.goto(U + '/?a=a4dec'); await p.waitForTimeout(700); await larg('a4dec');
  await p.click('#d4Enviar'); ok(/Escolha uma ação/.test(await p.textContent('#d4Err')), 'a4dec: pede ação e indicador');
  await p.click('#d4Acao [data-v="prazo"]'); await p.click('#d4Ind [data-v="total"]'); await p.fill('#d4Mud', 'ele pagar o atrasado');
  await p.click('#d4Enviar'); await p.waitForTimeout(1000);
  ok(/combinação mais arriscada/.test(await p.textContent('#d4Res')), 'a4dec: prazo + total vendido recebe o alerta');
  r = await nota('a4dec'); ok(r && +r.nota === 0 && +r.total === 2, 'a4dec: 0 de 2 → ' + (r && r.nota));
  await p.click('#d4Acao [data-v="limite"]'); await p.click('#d4Ind [data-v="atraso"]'); await p.click('#d4Enviar'); await p.waitForTimeout(1000);
  r = await nota('a4dec'); ok(r && +r.nota === 2, 'a4dec: reenvio com limite + atraso → 2 de 2');
  ok((await banco()).INDICADORES.some(x => /mercadinho/.test(JSON.stringify(x))), 'a4dec: grava a decisão em INDICADORES');

  await p.goto(U + '/?a=a4dre&r=1'); await p.waitForTimeout(900);
  ok(await p.$eval('#drMc', e => e.value) !== '', 'a4dre: ao voltar, a resposta enviada aparece de novo');
  for (const a of ['a4dre', 'a4dec', 'a4aval']) { const par = await api({ acao: 'prof_parcial', token: prof.token, atv: a }); ok(par.ok, 'parcial da ' + a + ' responde'); }

  // estudo: Aulas 1 a 4 abertas; a 4 é a padrão
  const cfg2 = await api({ acao: 'prof_config', token: prof.token, liberadas: [], completo: true, aulas: [1, 2, 3, 4] });
  ok(cfg2.ok && cfg2.aulas.join() === '1,2,3,4', 'Aulas 1 a 4 abertas para estudo');
  const c2 = await browser.newContext({ viewport: { width: 360, height: 760 }, isMobile: true }); const q = await c2.newPage();
  q.on('pageerror', e => falhas.push('FALHA erro JS (estudo): ' + e.message));
  await q.goto(U + '/'); await q.waitForTimeout(1000);
  const est = await q.evaluate(() => ({ ids: [...document.querySelectorAll('.slide')].filter(s => !s.hidden).map(s => s.id), op: [...document.querySelectorAll('#aulaSel option')].map(o => o.value).join() }));
  ok(est.ids[0] === 'a4-capa' && est.op === '1,2,3,4', 'aluno cai na Aula 4 e o seletor mostra as Aulas 1 a 4');
  ok(!est.ids.some(i => /^c-|a4-acesso|a4-din|a4-intervalo/.test(i)), 'versão de estudo sem QR, dinâmicas e intervalo (' + est.ids.length + ' slides)');
  let largo = [];
  for (let i = 0; i < est.ids.length; i++) { const w = await q.evaluate(() => document.documentElement.scrollWidth); if (w > 360) largo.push(i); await q.click('#next'); await q.waitForTimeout(40); }
  ok(!largo.length, 'celular 360px: nenhum slide da Aula 4 rola para o lado ' + largo.join());
  await q.goto(U + '/aula-04.html#a4-s10'); await q.waitForTimeout(1200);
  ok(/#a4-pesim$/.test(q.url()), 'aula-04.html#a4-s10 vai para o simulador do PE → ' + q.url());
  await q.goto(U + '/aula-04.html?prof'); await q.waitForTimeout(1000);
  ok(/\?prof#a4$/.test(q.url()), 'aula-04.html?prof leva ao modo professor da Aula 4');
  await c.close(); await c2.close();
  return { ok: log.length, falhas, log };
}
