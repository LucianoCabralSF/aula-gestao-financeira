// Teste de ponta a ponta da Aula 01 no navegador (Playwright), contra o servidor local de teste.
// Uso: com `node testes/servidor-local.mjs 8790` rodando, executar este arquivo pelo browser_run_code do Playwright.
// Cria 2 alunos em "celulares" separados (375x812), faz as 7 atividades, testa recuperação, isolamento,
// envio duplicado, queda de internet e dois envios simultâneos. Não toca na planilha real.
async (page) => {
  const U = 'http://localhost:8790', log = [], falhas = [];
  const ok = (cond, txt) => { (cond ? log : falhas).push((cond ? 'ok  ' : 'FALHA ') + txt); };
  const api = async (d) => (await page.request.post(U + '/api', { data: JSON.stringify(d) })).json();
  const banco = async () => { const b = await (await page.request.get(U + '/__banco')).json(), o = {}; for (const k in b) { const [h, ...rs] = b[k]; o[k] = rs.map(r => Object.fromEntries(h.map((c, i) => [c, r[i]]))); } return o; };
  const falha = async (modo) => page.request.post(U + '/__falha', { data: JSON.stringify({ modo }) });
  const espera = (ms) => new Promise(r => setTimeout(r, ms));
  await page.request.post(U + '/__reset'); await falha('ok');
  const prof = await api({ acao: 'prof_entrar', senha: 'Teste-Prof-123' });
  ok(prof.ok, 'professor entra com a senha');
  const ATV = ['a1diag', 'a1class', 'a1ret', 'a1mov', 'a1contas', 'a1comp', 'a1aval'];
  const browser = page.context().browser();
  const novoCel = async () => { const c = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true }); const p = await c.newPage(); p.on('pageerror', e => falhas.push('FALHA erro JS: ' + e.message)); p.on('dialog', d => d.accept()); return { c, p }; };
  const syncTxt = (p, id) => p.$eval('#' + id + ' [data-sync]', e => e.textContent);
  const larguraOk = async (p, nome) => { const w = await p.evaluate(() => document.documentElement.scrollWidth); ok(w <= 376, nome + ': sem rolagem para o lado no celular (' + w + 'px)'); };
  const atvRows = async (aluno, atv) => (await banco()).ATIVIDADES.filter(r => r.aluno_id === aluno && r.atividade_id === atv);

  // 1. atividade bloqueada
  let A = await novoCel();
  await A.p.goto(U + '/?a=a1diag'); await A.p.waitForTimeout(600);
  ok(/não foi liberada/.test(await A.p.$eval('#lockTit', e => e.textContent)), 'atividade bloqueada não abre para o aluno');
  const cfg = await api({ acao: 'prof_config', token: prof.token, liberadas: ATV, completo: false });
  ok(cfg.ok && cfg.liberadas.length === 7, 'professor libera as 7 atividades');

  // 2. cadastro do aluno A
  await A.p.goto(U + '/?a=a1diag'); await A.p.waitForTimeout(600);
  ok(await A.p.isVisible('#gate'), 'sem acesso, aparece a tela de entrada');
  await A.p.fill('#gNome', 'Aluno Teste Um'); await A.p.fill('#gTurma', 'ERRADO');
  await A.p.click('#formNovo button[type=submit]'); await A.p.waitForTimeout(500);
  ok(/turma/i.test(await A.p.textContent('#gErr1')), 'código da turma errado é recusado');
  await A.p.fill('#gTurma', 'LOTUS7'); await A.p.click('#formNovo button[type=submit]'); await A.p.waitForTimeout(700);
  const idA = await A.p.textContent('#credId'), codA = await A.p.textContent('#credCod');
  ok(/^G2-[A-Z0-9]{4}$/.test(idA) && codA.length === 6, 'aluno A recebe ID ' + idA + ' e código de 6 caracteres');
  await A.p.fill('#credConf', 'XXXXXX'); await A.p.click('#credOk');
  ok(/não confere/.test(await A.p.textContent('#credErr')), 'precisa redigitar o código certo para continuar');
  await A.p.fill('#credConf', codA.toLowerCase()); await A.p.click('#credOk'); await A.p.waitForTimeout(600);
  ok(!(await A.p.isVisible('#gate')) && await A.p.isVisible('#a1diag'), 'aluno A entra na atividade');
  ok((await banco()).ALUNOS.every(r => !JSON.stringify(r).includes(codA)), 'o código não aparece na planilha (só o hash)');

  // 3. a1diag
  await larguraOk(A.p, 'a1diag');
  await A.p.click('#dgEnviar'); ok(/situação/.test(await A.p.textContent('#dgErr')), 'diagnóstico: avisa o que falta');
  await A.p.click('[data-pf="mei"]');
  for (let i = 0; i < 8; i++) await A.p.click(`#dgQuest [data-q="${i}"][data-r="${i % 3}"]`);
  await A.p.click('#dgEnviar'); await A.p.waitForTimeout(900);
  ok(/Enviado/.test(await syncTxt(A.p, 'a1diag')), 'diagnóstico enviado e salvo');
  ok(/de 16 pontos/.test(await A.p.textContent('#dgRes')), 'diagnóstico mostra a faixa e a pontuação');

  // 4. a1class (erra o item 4 de propósito)
  await A.p.goto(U + '/?a=a1class'); await A.p.waitForTimeout(700); await larguraOk(A.p, 'a1class');
  const CERTO = ['pj', 'pf', 'pj', 'pf', 'pj', 'pf', 'pj', 'pf', 'pj', 'pf'];
  for (let i = 0; i < 10; i++) { const v = i === 3 ? 'pj' : CERTO[i]; await A.p.click(`#clCard button[data-v="${v}"]`); await A.p.click('#clCard [data-prox]'); }
  await A.p.waitForTimeout(900);
  ok(/9 de 10/.test(await A.p.textContent('#clCard')), 'classificação: mostra 9 de 10');
  ok((await atvRows(idA, 'a1class'))[0]?.nota == 9, 'classificação: servidor corrigiu e gravou nota 9');

  // 5. a1ret
  await A.p.goto(U + '/?a=a1ret'); await A.p.waitForTimeout(700); await larguraOk(A.p, 'a1ret');
  await A.p.click('[data-rv="2000"]'); ok(/Falta/.test(await A.p.textContent('#rtMsg')), 'retirada de R$ 2.000: avisa que falta dinheiro na terça');
  await A.p.click('[data-rv="600"]'); ok(/sem folga/.test(await A.p.textContent('#rtMsg')), 'retirada de R$ 600: cabe, mas sem folga');
  await A.p.click('#rtLucro [data-o="nao"]'); await A.p.click('#rtForma [data-o="prolabore"]'); await A.p.click('#rtEnviar'); await A.p.waitForTimeout(900);
  ok((await atvRows(idA, 'a1ret'))[0]?.nota == 3, 'retirada: nota 3 de 3 no servidor');

  // 6. a1mov (livro-caixa completo e certo)
  await A.p.goto(U + '/?a=a1mov'); await A.p.waitForTimeout(700); await larguraOk(A.p, 'a1mov');
  const MV = ['e', 'e', 'n', 'n', 's', 's', 's', 's', 's', 's', 'r', 'n'];
  for (let i = 0; i < 12; i++) await A.p.click(`#mvLista [data-m="${i}"][data-t="${MV[i]}"]`);
  await A.p.fill('#mvSaldo', '5.500'); await A.p.click('#mvEnviar'); await A.p.waitForTimeout(900);
  ok(/13 de 13/.test(await A.p.textContent('#mvScore')), 'livro-caixa: 13 de 13 na tela');
  const negA = (await banco()).NEGOCIOS.filter(r => r.aluno_id === idA && r.situacao === 'ativo')[0];
  ok(negA && Number(negA.saldo_registrado) === 5500, 'livro-caixa: o Comércio Nova Olinda do aluno A ficou com saldo R$ 5.500');

  // 7. a1contas
  await A.p.goto(U + '/?a=a1contas'); await A.p.waitForTimeout(700); await larguraOk(A.p, 'a1contas');
  const CT = [['p', '3200', '5'], ['p', '1200', '10'], ['p', '450', '12'], ['p', '965', '20'], ['p', '2000', '25'], ['r', '3000', '7'], ['r', '5000', '30']];
  for (let i = 0; i < 7; i++) { await A.p.click(`#ctDocs [data-d="${i}"][data-tp="${CT[i][0]}"]`); await A.p.fill('#ctV' + i, CT[i][1]); await A.p.fill('#ctD' + i, CT[i][2]); }
  await A.p.click('#ctMontar'); ok(await A.p.isVisible('#ctAgenda'), 'agenda montada');
  await A.p.fill('#ctDia', '25'); await A.p.fill('#ctMenor', '685'); await A.p.click('#ctEnviar'); await A.p.waitForTimeout(900);
  ok(/9 de 9/.test(await A.p.textContent('#ctScore')), 'agenda: 9 de 9');
  ok((await atvRows(idA, 'a1contas'))[0]?.nota == 9, 'agenda: nota 9 no servidor');

  // 8. a1comp
  await A.p.goto(U + '/?a=a1comp'); await A.p.waitForTimeout(700); await larguraOk(A.p, 'a1comp');
  for (const k of ['conta', 'prolabore', 'anotar', 'agenda']) await A.p.click(`#cpAcoes [data-a="${k}"]`);
  ok(/No máximo 3/.test(await A.p.textContent('#cpErr')), 'compromisso: no máximo 3 ações');
  await A.p.selectOption('#cpP0', 'semana'); await A.p.selectOption('#cpP1', '15dias'); await A.p.selectOption('#cpP2', 'curso');
  await A.p.fill('#cpInd', '=SOMA(A1) toda sexta confiro o caixa'); await A.p.click('#cpEnviar'); await A.p.waitForTimeout(900);
  ok(/Enviado/.test(await syncTxt(A.p, 'a1comp')), 'compromisso enviado');

  // 9. a1aval (erra a 1ª questão de primeira)
  await A.p.goto(U + '/?a=a1aval'); await A.p.waitForTimeout(700); await larguraOk(A.p, 'a1aval');
  const AV = [3, 0, 0, 0, 0, 1, 0, 0];
  await A.p.click('#avQuiz [data-q="0"][data-k="0"]'); await A.p.click('#avQuiz [data-q="0"][data-k="3"]');
  for (let i = 1; i < 8; i++) await A.p.click(`#avQuiz [data-q="${i}"][data-k="${AV[i]}"]`);
  await A.p.waitForTimeout(900);
  ok(/7 de 8/.test(await A.p.textContent('#avScore')), 'avaliação: 7 de 8 de primeira');
  ok((await atvRows(idA, 'a1aval'))[0]?.nota == 7, 'avaliação: nota 7 no servidor');
  ok(await A.p.isVisible('#avExtra'), 'avaliação: aparece questão parecida (sem nota) para a que errou');

  // 10. recuperação em outro celular (ID + código)
  let A2 = await novoCel();
  await A2.p.goto(U + '/?a=a1mov'); await A2.p.waitForTimeout(600);
  await A2.p.click('#abaVolta'); await A2.p.fill('#gId', idA); await A2.p.fill('#gCod', 'AAAAAA'); await A2.p.click('#formVolta button[type=submit]'); await A2.p.waitForTimeout(500);
  ok(/incorret|não confere|inválid/i.test(await A2.p.textContent('#gErr2')), 'código errado não entra');
  await A2.p.fill('#gCod', codA); await A2.p.click('#formVolta button[type=submit]'); await A2.p.waitForTimeout(1000);
  ok(await A2.p.$$eval('#mvLista button.on', b => b.length) === 12 && /5\.500/.test(await A2.p.inputValue('#mvSaldo')), 'outro celular: o livro-caixa enviado volta preenchido');

  // 11. aluno B: rascunho no servidor e recuperação
  let B = await novoCel();
  await B.p.goto(U + '/?a=a1mov'); await B.p.waitForTimeout(600);
  await B.p.fill('#gNome', 'Aluno Teste Um'); await B.p.fill('#gTurma', 'LOTUS7'); await B.p.click('#formNovo button[type=submit]'); await B.p.waitForTimeout(700);
  const idB = await B.p.textContent('#credId'), codB = await B.p.textContent('#credCod');
  ok(idB !== idA, 'mesmo nome, outro aluno: IDs diferentes (' + idB + ')');
  await B.p.fill('#credConf', codB); await B.p.click('#credOk'); await B.p.waitForTimeout(800);
  ok(await B.p.$$eval('#mvLista button.on', b => b.length) === 0, 'isolamento: aluno B não vê o livro-caixa do aluno A');
  for (let i = 0; i < 5; i++) await B.p.click(`#mvLista [data-m="${i}"][data-t="e"]`);
  await B.p.waitForTimeout(6500);
  let B2 = await novoCel();
  await B2.p.goto(U + '/?a=a1mov'); await B2.p.waitForTimeout(500);
  await B2.p.click('#abaVolta'); await B2.p.fill('#gId', idB); await B2.p.fill('#gCod', codB); await B2.p.click('#formVolta button[type=submit]'); await B2.p.waitForTimeout(1000);
  ok(await B2.p.$$eval('#mvLista button.on', b => b.length) === 5, 'rascunho: as 5 marcações do aluno B voltam em outro celular');
  ok(/rascunho salvo no servidor/.test(await syncTxt(B2.p, 'a1mov')), 'rascunho: avisa que continuou de onde parou');

  // 12. resposta perdida (servidor gravou, celular não soube) → reenvio não duplica
  await A.p.goto(U + '/?a=a1ret'); await A.p.waitForTimeout(800);
  const antes = (await atvRows(idA, 'a1ret')).length;
  await falha('perder'); await A.p.click('[data-rv="300"]'); await A.p.click('#rtEnviar'); await A.p.waitForTimeout(1200);
  ok(/guardada neste aparelho/.test(await syncTxt(A.p, 'a1ret')), 'sem resposta: avisa que ficou guardado no aparelho');
  await falha('ok'); await A.p.waitForTimeout(6500);
  const depois = await atvRows(idA, 'a1ret');
  ok(depois.length === antes + 1, 'reenvio automático não duplicou (' + antes + ' → ' + depois.length + ' versões)');
  ok(/Enviado/.test(await syncTxt(A.p, 'a1ret')), 'depois do reenvio, mostra “Enviado”');

  // 13. internet caiu, aluno recarrega a página, a resposta vai quando volta
  await A.p.goto(U + '/?a=a1comp'); await A.p.waitForTimeout(800);
  await falha('cair'); await A.p.fill('#cpInd', 'Vou conferir o caixa toda sexta-feira'); await A.p.click('#cpEnviar'); await A.p.waitForTimeout(800);
  ok(/guardada neste aparelho/.test(await syncTxt(A.p, 'a1comp')), 'internet caiu: resposta guardada no aparelho');
  await falha('ok'); await A.p.reload(); await A.p.waitForTimeout(1500);
  const comp = await atvRows(idA, 'a1comp'), ultimo = comp.filter(r => r.situacao === 'atual')[0];
  ok(comp.length === 2 && /sexta-feira/.test(ultimo?.dados || ''), 'depois de recarregar, o envio pendente foi gravado');
  const c1 = comp.find(r => /SOMA/.test(r.dados || ''));
  ok(!c1 || !/^=/.test(JSON.parse(c1.dados).indicador), 'texto começando com “=” não vira fórmula');

  // 14. dois alunos enviando ao mesmo tempo
  await A.p.goto(U + '/?a=a1aval'); await B.p.goto(U + '/?a=a1aval'); await A.p.waitForTimeout(900); await B.p.waitForTimeout(300);
  const responde = async (p) => { for (let i = 0; i < 8; i++) await p.click(`#avQuiz [data-q="${i}"][data-k="${AV[i]}"]`); };
  // A já enviou antes: refaz pelo carregamento (não reenviaria). B faz pela primeira vez, junto com outra aba do A no a1diag.
  await Promise.all([responde(B.p), (async () => { await A2.p.goto(U + '/?a=a1diag'); await A2.p.waitForTimeout(600); await A2.p.click('#dgEnviar'); })()]);
  await B.p.waitForTimeout(1500);
  ok((await atvRows(idB, 'a1aval'))[0]?.nota == 8, 'envios simultâneos: avaliação do aluno B gravada (8 de 8)');
  ok((await atvRows(idA, 'a1diag')).length === 2, 'envios simultâneos: segundo diagnóstico do aluno A gravado');
  ok((await atvRows(idA, 'a1aval')).length === 1, 'reabrir a avaliação já enviada não cria envio novo');

  // 15. painel parcial (anônimo, mínimo 3)
  const par = await api({ acao: 'prof_parcial', token: prof.token, atv: 'a1aval' });
  ok(par.ok && par.poucos && !JSON.stringify(par).includes('Aluno'), 'parcial com 2 alunos: espera o mínimo de 3 e não mostra nomes');
  const sem = await api({ acao: 'prof_parcial', token: 'x', atv: 'a1aval' });
  ok(!sem.ok, 'parcial sem token do professor é recusado');

  for (const x of [A, A2, B, B2]) await x.c.close();
  return { ok: log.length, falhas, log };
}
