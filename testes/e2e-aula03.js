// Teste de ponta a ponta da Aula 3 (dentro do index.html) contra o servidor local de teste.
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

  await p.goto(U + '/?a=a3class'); await p.waitForTimeout(600);
  ok(/não foi liberada/.test(await p.$eval('#lockTit', e => e.textContent)), 'a3class bloqueada antes de liberar');
  const A3 = ['a3class', 'a3cmv', 'a3ficha', 'a3aval'];
  const cfg = await api({ acao: 'prof_config', token: prof.token, liberadas: A3, completo: false, aulas: [] });
  ok(cfg.ok && cfg.liberadas.length === 4, 'professor libera as 4 atividades da Aula 3');

  await p.goto(U + '/?a=a3class'); await p.waitForTimeout(600);
  await p.fill('#gNome', 'Aluno Teste Tres'); await p.fill('#gTurma', 'LOTUS7'); await p.click('#formNovo button[type=submit]'); await p.waitForTimeout(700);
  const cod = await p.textContent('#credCod'); await p.fill('#credConf', cod); await p.click('#credOk'); await p.waitForTimeout(600);
  ok(await p.isVisible('#a3class'), 'aluno entra na a3class'); await larg('a3class');

  // a3class: erra a ficha 4 (compra) e acerta os totais
  const CT = ['cv', 'df', 'cv', 'fora', 'dv', 'df', 'dv', 'df', 'fora', 'df'];
  await p.click('#ccEnviar'); ok(/Falta classificar/.test(await p.textContent('#ccErr')), 'a3class: avisa o que falta');
  for (let i = 0; i < 10; i++) await p.click(`#ccLista [data-c="${i}"][data-t="${i === 3 ? 'cv' : CT[i]}"]`);
  await p.fill('#ccTv', '13.100'); await p.fill('#ccTf', '3450'); await p.click('#ccEnviar'); await p.waitForTimeout(1000);
  ok(/Compra de mercadorias/.test(await p.textContent('#ccLista')) && /✗ Resposta: Não é gasto do mês/.test(await p.textContent('#ccLista')), 'a3class: mostra a correção da ficha errada');
  let r = await nota('a3class'); ok(r && +r.nota === 11 && +r.total === 12, 'a3class: servidor corrige 11 de 12 → ' + (r && r.nota));
  ok((await banco()).CUSTOS.some(x => /dezembro/.test(JSON.stringify(x))), 'a3class: grava a classificação em CUSTOS');

  const quiz = async (id, resp) => {
    await p.goto(U + '/?a=' + id); await p.waitForTimeout(700); await larg(id);
    for (let i = 0; i < resp.length; i++) await p.click(`#${id}Q [data-q="${i}"][data-k="${resp[i]}"]`);
    await p.waitForTimeout(1000); return nota(id);
  };
  await p.goto(U + '/?a=a3cmv'); await p.waitForTimeout(700);
  await p.click('#a3cmvQ [data-q="0"][data-k="0"]');
  ok(/Pagar é caixa/.test(await p.textContent('#a3cmvQ .card:nth-child(1) .fb')), 'a3cmv: errou, aparece o comentário daquela alternativa');
  r = await quiz('a3cmv', [1, 2, 0]); ok(r && +r.nota === 2, 'a3cmv: 2 de 3 (vale a primeira) → ' + (r && r.nota));
  // a3ficha (Bazar Estrela, folha passada para o celular): 12 pontos, tolerância ±0,05
  await p.goto(U + '/?a=a3ficha'); await p.waitForTimeout(700); await larg('a3ficha');
  await p.fill('#fiCA', '15'); await p.click('#fiEnviar');
  ok(/Preencha custo e preço/.test(await p.textContent('#fiErr')), 'a3ficha: avisa o que falta');
  const FICHA = { fiCA: '15,00', fiPA: '30,00', fiCB: '18', fiPB: '36', fiCC: '24', fiPC: '48', fiCD: '75', fiPD: '135', fiDiv: '0,5', fiD1: '5,40', fiD2: '107,14', fiD3: '14,27' };
  for (const k in FICHA) await p.fill('#' + k, FICHA[k]);
  await p.fill('#fiJ1', '=Não acompanha: o lucro cai para 12,9%'); await p.fill('#fiJ3', 'Aceita, ainda sobra lucro');
  await p.click('#fiEnviar'); await p.waitForTimeout(1200);
  const fr = await p.textContent('#fiRes');
  ok(/Preço certo: R\$ 150,00/.test(fr) && /75,00 ÷ 0,50 = 150,00/.test(fr), 'a3ficha: no erro do preço da cesta, mostra a conta montada');
  r = await nota('a3ficha'); ok(r && +r.nota === 11 && +r.total === 12, 'a3ficha: servidor corrige 11 de 12 (D3 = 14,27 está na tolerância) → ' + (r && r.nota));
  const pr = (await banco()).PRECOS || [];
  ok(pr.length >= 8 && pr.some(x => /cesta/.test(x.item) && x.acertou === 'NÃO') && pr.every(x => !String(x.observacao).startsWith('=')), 'a3ficha: grava em PRECOS, sem fórmula no texto');
  await p.goto(U + '/?a=a3ficha&r=1'); await p.waitForTimeout(900);
  ok(await p.$eval('#fiPD', e => e.value) !== '', 'a3ficha: ao voltar, a resposta enviada aparece de novo');
  r = await quiz('a3aval', [1, 0, 2, 1]); ok(r && +r.nota === 4, 'a3aval: 4 de 4 → ' + (r && r.nota));

  await p.goto(U + '/?a=a3class&r=1'); await p.waitForTimeout(900);
  ok(await p.$eval('#ccTv', e => e.value) !== '', 'a3class: ao voltar, a resposta enviada aparece de novo');
  const par = await api({ acao: 'prof_parcial', token: prof.token, atv: 'a3class' });
  ok(par.ok, 'parcial da a3class responde');

  // estudo: Aulas 1, 2 e 3 abertas; a 3 é a padrão
  const cfg2 = await api({ acao: 'prof_config', token: prof.token, liberadas: [], completo: true, aulas: [1, 2, 3] });
  ok(cfg2.ok && cfg2.aulas.join() === '1,2,3', 'Aulas 1, 2 e 3 abertas para estudo');
  const c2 = await browser.newContext({ viewport: { width: 360, height: 760 }, isMobile: true }); const q = await c2.newPage();
  q.on('pageerror', e => falhas.push('FALHA erro JS (estudo): ' + e.message));
  await q.goto(U + '/'); await q.waitForTimeout(1000);
  const est = await q.evaluate(() => ({ ids: [...document.querySelectorAll('.slide')].filter(s => !s.hidden).map(s => s.id), op: [...document.querySelectorAll('#aulaSel option')].map(o => o.value).join() }));
  ok(est.ids[0] === 'a3-capa' && est.op === '1,2,3', 'aluno cai na Aula 3 e o seletor mostra as Aulas 1, 2 e 3');
  ok(!est.ids.some(i => /^c-|a3-acesso|a3-din|a3-intervalo/.test(i)), 'versão de estudo sem QR, dinâmicas e intervalo (' + est.ids.length + ' slides)');
  let largo = [];
  for (let i = 0; i < est.ids.length; i++) { const w = await q.evaluate(() => document.documentElement.scrollWidth); if (w > 360) largo.push(i); await q.click('#next'); await q.waitForTimeout(40); }
  ok(!largo.length, 'celular 360px: nenhum slide da Aula 3 rola para o lado');
  await q.goto(U + '/aula-03.html#a3-s15'); await q.waitForTimeout(1200);
  ok(/#a3-calc$/.test(q.url()), 'aula-03.html#a3-s15 vai para a calculadora → ' + q.url());
  await q.goto(U + '/aula-03.html?prof'); await q.waitForTimeout(1000);
  ok(/\?prof#a3$/.test(q.url()), 'aula-03.html?prof leva ao modo professor da Aula 3');
  await c.close(); await c2.close();
  return { ok: log.length, falhas, log };
}
