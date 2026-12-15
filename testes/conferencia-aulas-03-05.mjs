// Conferência dos números das Aulas 03, 04 e 05 (Comércio Nova Olinda, valores FICTÍCIOS).
// Rodar: node testes/conferencia-aulas-03-05.mjs   (sai com código 1 se alguma conferência falhar)
// Todas as contas em centavos inteiros; percentuais conferidos com tolerância de 0,005 ponto.
const C = (r) => Math.round(r * 100);           // reais -> centavos
const R = (c) => c / 100;                       // centavos -> reais
const brl = (c) => (c < 0 ? '−' : '') + 'R$ ' + (Math.abs(c) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct = (x) => (x * 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
let falhas = 0;
function confere(nome, obtido, esperado, tol = 0) {
  const ok = Math.abs(obtido - esperado) <= tol;
  if (!ok) falhas++;
  console.log((ok ? 'ok   ' : 'FALHA') + ' · ' + nome + ' = ' + obtido + (ok ? '' : ' (esperado ' + esperado + ')'));
}
const linha = (t) => console.log('\n== ' + t);

// ============ DADOS DAS AULAS 01–02 (não mudam) ============
const saldoIni = C(5000), vendas = C(20000), recebido = C(12000), pago = C(10000), retirada = C(1500);
const pagos = { mercadorias: C(7000), aluguel: C(1200), frete: C(900), energia: C(450), internet: C(300), embalagens: C(150) };
const aReceber = C(8000), rioNegro = C(3200), madeira = C(2000), das = C(965);
linha('Aulas 01–02 (conferência de que nada mudou)');
confere('soma dos pagamentos de dezembro', Object.values(pagos).reduce((a, b) => a + b, 0), pago);
confere('saldo final de dezembro', saldoIni + recebido - pago - retirada, C(5500));
confere('vendas = recebido + a receber', recebido + aReceber, vendas);

// ============ DADOS NOVOS DA AULA 03 ============
const estoqueIni = C(8000), estoqueFim = C(9115);
const compras = pagos.mercadorias + rioNegro + madeira;           // compras de mercadorias de dezembro
const cmv = estoqueIni + compras - estoqueFim;                     // custo das mercadorias vendidas
const proLabore = retirada;                                        // retirada de dezembro = pró-labore combinado
const cv = cmv + pagos.frete + pagos.embalagens + das;             // custos variáveis
const df = pagos.aluguel + pagos.energia + pagos.internet + proLabore; // despesas fixas
const mc = vendas - cv;
linha('Aula 03 · custos de dezembro');
confere('compras de mercadorias (7.000 + 3.200 + 2.000)', R(compras), 12200);
confere('CMV = 8.000 + 12.200 − 9.115', R(cmv), 11085);
confere('custos variáveis = CMV + frete + embalagens + DAS', R(cv), 13100);
confere('despesas fixas = aluguel + energia + internet + pró-labore', R(df), 3450);
confere('margem de contribuição', R(mc), 6900);
confere('MC % (x100)', mc / vendas * 100, 34.5, 1e-9);
confere('CV % (x100)', cv / vendas * 100, 65.5, 1e-9);
confere('DAS % das vendas (x1000)', das / vendas * 1000, 48.25, 1e-9);
confere('CMV % das vendas (x1000)', cmv / vendas * 1000, 554.25, 1e-9);
confere('frete % (x100)', pagos.frete / vendas * 100, 4.5, 1e-9);
confere('embalagens % (x100)', pagos.embalagens / vendas * 100, 0.75, 1e-9);

// Preço por markup divisor: preço = custo ÷ (1 − (imposto% + fixas% + lucro%))
const mesComum = C(15000);
const fixasPct = df / mesComum;                                   // despesas fixas ÷ vendas de um mês comum
const impostoPct = 0.05, lucroPct = 0.12;
const divisor = 1 - (impostoPct + fixasPct + lucroPct);
linha('Aula 03 · formação de preço');
confere('despesas fixas ÷ 15.000 (x100)', fixasPct * 100, 23, 1e-9);
confere('divisor', Math.round(divisor * 1e6) / 1e6, 0.6);
function preco(custo) { return Math.round(C(custo) / divisor); }
// Por unidade: sem arredondar no meio da conta (centavos fracionários); arredonda só ao mostrar.
function unidade(precoC, custoC) {
  const imp = precoC * impostoPct, mcU = precoC - custoC - imp, fix = precoC * fixasPct;
  return { imp, mcU, fix, lucro: mcU - fix, mcPct: mcU / precoC, lucroPct: (mcU - fix) / precoC };
}
const r3 = (c) => Math.round(c * 10) / 1000; // centavos -> reais com 3 casas
const refri = C(6), pRefri = preco(6);
confere('preço do refrigerante (custo 6,00)', R(pRefri), 10);
let u = unidade(pRefri, refri);
confere('refrigerante · imposto 5%', r3(u.imp), 0.5); confere('refrigerante · MC unitária', r3(u.mcU), 3.5);
confere('refrigerante · parte das fixas 23%', r3(u.fix), 2.3); confere('refrigerante · lucro unitário', r3(u.lucro), 1.2);
confere('markup sobre o custo (x100, 2 casas)', Math.round((pRefri - refri) / refri * 10000) / 100, 66.67);
confere('multiplicador (4 casas)', Math.round(pRefri / refri * 10000) / 10000, 1.6667);
confere('margem bruta sobre o preço (x100)', (pRefri - refri) / pRefri * 100, 40, 1e-9);
// "Põe 50% em cima" e "põe 30% em cima"
u = unidade(C(9), refri);
confere('markup 50% · preço', 9, 9); confere('markup 50% · MC', r3(u.mcU), 2.55); confere('markup 50% · lucro', r3(u.lucro), 0.48);
confere('markup 50% · margem bruta (x100, 2 casas)', Math.round((C(9) - refri) / C(9) * 10000) / 100, 33.33);
u = unidade(C(7.8), refri);
confere('markup 30% · imposto', r3(u.imp), 0.39); confere('markup 30% · MC', r3(u.mcU), 1.41);
confere('markup 30% · parte das fixas', r3(u.fix), 1.794); confere('markup 30% · lucro (prejuízo)', r3(u.lucro), -0.384);
// Promoções sobre o preço de 10,00
linha('Aula 03 · promoções (refrigerante, preço normal 10,00, MC 3,50)');
for (const d of [0.10, 0.20, 0.35, 0.40]) {
  const p = Math.round(pRefri * (1 - d)), x = unidade(p, refri);
  const fator = x.mcU > 0 ? C(3.5) / x.mcU : Infinity;
  console.log('      desconto ' + pct(d) + ': preço ' + brl(p) + ', MC R$ ' + r3(x.mcU).toFixed(3) + ', vender ' + (isFinite(fator) ? (fator).toFixed(4) + ' vezes (' + pct(fator - 1) + ' a mais)' : 'NENHUM volume compensa'));
}
confere('promo 10% · fator (4 casas)', Math.round(C(3.5) / unidade(C(9), refri).mcU * 10000) / 10000, 1.3725);
confere('promo 10% · 100 un viram (arred. p/ cima)', Math.ceil(100 * C(3.5) / unidade(C(9), refri).mcU), 138);
confere('promo 20% · fator', C(3.5) / unidade(C(8), refri).mcU, 2.1875, 1e-9);
confere('promo 40% · MC (negativa)', r3(unidade(C(6), refri).mcU), -0.3);
// Produtos da dinâmica 2
linha('Aula 03 · dinâmica "Preço justo"');
for (const [nome, custo, conc, esp] of [['Arroz 5 kg', 21, 29.9, 35], ['Panetone', 15, 27.9, 25], ['Refrigerante 2 L', 6, 9.5, 10]]) {
  const p = preco(custo); confere(nome + ' · preço pelo divisor', R(p), esp);
  const x = unidade(C(conc), C(custo));
  console.log('      no preço do concorrente ' + brl(C(conc)) + ': imposto ' + r3(x.imp).toFixed(3) + ', MC ' + r3(x.mcU).toFixed(3) + ' (' + pct(x.mcPct) + '), fixas ' + r3(x.fix).toFixed(3) + ', lucro ' + r3(x.lucro).toFixed(3) + ' (' + pct(x.lucroPct) + ')');
}

// ============ AULA 04 · DRE, BALANÇO, PE, INDICADORES ============
linha('Aula 04 · DRE gerencial de dezembro');
const lucro = mc - df;
confere('lucro de dezembro', R(lucro), 3450);
confere('lucratividade (x100)', lucro / vendas * 100, 17.25, 1e-9);
confere('lucro sem o pró-labore (erro comum)', R(mc - (df - proLabore)), 4950);
linha('Aula 04 · lucro × caixa');
const varCaixa = lucro - aReceber - (estoqueFim - estoqueIni) + (rioNegro + madeira) + das;
confere('lucro − a receber − aumento do estoque + fornecedores + DAS a pagar', R(varCaixa), 500);
confere('variação do caixa (5.500 − 5.000)', R(C(5500) - saldoIni), 500);
linha('Aula 04 · balanço simplificado');
const equip = C(9000);
const ativo01 = saldoIni + 0 + estoqueIni + equip, passivo01 = 0, pl01 = ativo01 - passivo01;
confere('ativo 01/12', R(ativo01), 22000); confere('PL 01/12', R(pl01), 22000);
const ac = C(5500) + aReceber + estoqueFim, ativo31 = ac + equip, pc = rioNegro + madeira + das, pl31 = ativo31 - pc;
confere('ativo circulante 31/12', R(ac), 22615); confere('ativo total 31/12', R(ativo31), 31615);
confere('passivo circulante 31/12', R(pc), 6165); confere('PL 31/12', R(pl31), 25450);
confere('PL 31/12 − PL 01/12 = lucro', R(pl31 - pl01), R(lucro));
linha('Aula 04 · indicadores');
confere('liquidez corrente (2 casas)', Math.round(ac / pc * 100) / 100, 3.67);
confere('liquidez seca (2 casas)', Math.round((ac - estoqueFim) / pc * 100) / 100, 2.19);
confere('liquidez imediata (2 casas)', Math.round(C(5500) / pc * 100) / 100, 0.89);
confere('endividamento passivo/ativo (x100, 2 casas)', Math.round(pc / ativo31 * 10000) / 100, 19.5);
confere('passivo/PL (x100, 2 casas)', Math.round(pc / pl31 * 10000) / 100, 24.22);
confere('rentabilidade lucro/PL inicial (x100, 2 casas)', Math.round(lucro / pl01 * 10000) / 100, 15.68);
linha('Aula 04 · simulador "E se…?" (a partir do balanço de 31/12)');
const cenE = [
  ['base (nada muda)', 0, 0, 0, 0],
  ['pagar hoje os fornecedores (5.200)', -5200, 0, 0, -5200],
  ['Mercadinho paga hoje (3.000)', 3000, -3000, 0, 0],
  ['empréstimo de curto prazo (3.000)', 3000, 0, 0, 3000],
  ['comprar R$ 3.000 de estoque a prazo', 0, 0, 3000, 3000]];
for (const [nome, dCaixa, dRec, dEst, dPc] of cenE) {
  const cx = C(5500 + dCaixa), acx = cx + C(8000 + dRec) + C(9115 + dEst), pcx = C(6165 + dPc), atx = acx + equip;
  console.log('      ' + nome + ': caixa ' + brl(cx) + ', liq. corrente ' + (acx / pcx).toFixed(2) + ', liq. imediata ' + (cx / pcx).toFixed(2) + ', endividamento ' + pct(pcx / atx));
}
confere('pagar fornecedores · liq. imediata (2 casas)', Math.round(30000 / 96500 * 100) / 100, 0.31);
confere('empréstimo 3.000 · liq. corrente (2 casas)', Math.round(2561500 / 916500 * 100) / 100, 2.79);
linha('Aula 04 · ponto de equilíbrio');
const mcPct = mc / vendas;
confere('PE = 3.450 ÷ 0,345', Math.round(df / mcPct), C(10000));
confere('margem de segurança (x100)', (vendas - C(10000)) / vendas * 100, 50, 1e-9);
confere('PE sem pró-labore (1.950 ÷ 0,345)', R(Math.round((df - proLabore) / mcPct)), 5652.17);
confere('vendas para lucrar 2.070', R(Math.round((df + C(2070)) / mcPct)), 16000);
confere('lucro se vender 9.000', R(Math.round(C(9000) * mcPct) - df), -345);
linha('Aula 04 · personas (dinâmica "Médico de empresas")');
const personas = [
  { n: 'Açaí da Praça', v: 7000, cv: 3500, df: 2800, caixa: 300, rec: 0, est: 200, eq: 7000, pc: 4400, pnc: 1600 },
  { n: 'Ateliê da Costureira', v: 4000, cv: 800, df: 2900, caixa: 2500, rec: 500, est: 1000, eq: 4000, pc: 200, pnc: 0 },
  { n: 'Mercadinho São José', v: 30000, cv: 22500, df: 8300, caixa: 500, rec: 4000, est: 15000, eq: 10000, pc: 18000, pnc: 6000 }];
for (const p of personas) {
  const l = p.v - p.cv - p.df, acp = p.caixa + p.rec + p.est, at = acp + p.eq, pas = p.pc + p.pnc, pl = at - pas, m = (p.v - p.cv) / p.v;
  console.log('      ' + p.n + ': MC ' + pct(m) + ', lucro ' + brl(C(l)) + ' (lucratividade ' + pct(l / p.v) + '), PE ' + brl(Math.round(C(p.df) / m)) +
    ', ativo ' + brl(C(at)) + ', passivo ' + brl(C(pas)) + ', PL ' + brl(C(pl)) + ', liq. corrente ' + (acp / p.pc).toFixed(2) + ', liq. imediata ' + (p.caixa / p.pc).toFixed(2) +
    ', endividamento ' + pct(pas / at) + ', rentabilidade ' + pct(l / pl));
}
confere('Açaí · lucro', 7000 - 3500 - 2800, 700);
confere('Costureira · lucro', 4000 - 800 - 2900, 300);
confere('Mercadinho · lucro', 30000 - 22500 - 8300, -800);
confere('Mercadinho · PE', 8300 / 0.25, 33200, 1e-9);

// ============ AULA 05 · ORÇAMENTO, CRÉDITO, INVESTIMENTO, CENÁRIOS ============
linha('Aula 05 · orçamento de fevereiro e cenários (MC 34,5%, fixas 3.450)');
const lucroVendas = (v) => Math.round(C(v) * mcPct) - df;
confere('orçado: vendas 15.000 → lucro', R(lucroVendas(15000)), 1725);
confere('pessimista 12.000 → lucro', R(lucroVendas(12000)), 690);
confere('otimista 18.000 → lucro', R(lucroVendas(18000)), 2760);
confere('meta 16.000 → lucro', R(lucroVendas(16000)), 2070);
confere('realizado 14.200 → lucro', R(lucroVendas(14200)), 1449);
confere('desvio realizado − orçado', R(lucroVendas(14200) - lucroVendas(15000)), -276);
confere('cada R$ 1.000 a mais de vendas → lucro', R(lucroVendas(16000) - lucroVendas(15000)), 345);
linha('Aula 05 · juros simples × compostos (R$ 6.000, 3% a.m., 12 meses, exemplo fictício)');
const P = 6000, i = 0.03, n = 12;
confere('juros simples (total)', P * i * n, 2160, 1e-9);
const mont = Math.round(C(P * Math.pow(1 + i, n)));
confere('montante composto', R(mont), 8554.57);
confere('juros compostos', R(mont - C(P)), 2554.57);
const parcela = Math.round(C(P * i / (1 - Math.pow(1 + i, -n))));
confere('parcela (tabela Price)', R(parcela), 602.77);
confere('total pago em 12 parcelas', R(parcela * 12), 7233.24);
confere('juros pagos no parcelado', R(parcela * 12 - C(P)), 1233.24);
linha('Aula 05 · CET (Res. CMN 4.881/2020, art. 4º; tarifa e IOF de EXEMPLO FICTÍCIO)');
const tarifa = C(200), iof = C(100), fc0 = C(P) - tarifa - iof;
const d0 = Date.UTC(2027, 1, 1);                                   // liberação em 01/02/2027
const datas = Array.from({ length: 12 }, (_, k) => Date.UTC(2027, 2 + k, 1)); // 01/03/2027 ... 01/02/2028
const dias = datas.map((d) => Math.round((d - d0) / 86400000));
function vpDias(cetAno) { return datas.reduce((s, _, k) => s + parcela / Math.pow(1 + cetAno, dias[k] / 365), 0); }
let lo = 0, hi = 5; for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (vpDias(m) > fc0) lo = m; else hi = m; }
const cetAno = (lo + hi) / 2;
confere('valor liberado (6.000 − 200 − 100)', R(fc0), 5700);
console.log('      dias de cada parcela: ' + dias.join(', ') + ' (último = ' + dias[11] + ')');
console.log('      CET pela fórmula oficial (dias/365): ' + pct(cetAno) + ' ao ano');
function vpMes(t) { let s = 0; for (let k = 1; k <= 12; k++) s += parcela / Math.pow(1 + t, k); return s; }
lo = 0; hi = 1; for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (vpMes(m) > fc0) lo = m; else hi = m; }
const cetMes = (lo + hi) / 2;
console.log('      taxa mensal equivalente (meses iguais): ' + pct(cetMes) + ' ao mês → ' + pct(Math.pow(1 + cetMes, 12) - 1) + ' ao ano');
console.log('      taxa de juros do contrato: 3,00% a.m. → ' + pct(Math.pow(1.03, 12) - 1) + ' ao ano');
confere('CET anual > taxa anual dos juros', cetAno > Math.pow(1.03, 12) - 1 ? 1 : 0, 1);
linha('Aula 05 · "10x de R$ 600 sem juros" ou R$ 5.400 à vista (exemplo fictício)');
function vp10(t) { let s = 0; for (let k = 1; k <= 10; k++) s += 600 / Math.pow(1 + t, k); return s; }
lo = 0; hi = 1; for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (vp10(m) > 5400) lo = m; else hi = m; }
const tLoja = (lo + hi) / 2;
console.log('      juros embutidos: ' + pct(tLoja) + ' ao mês (' + pct(Math.pow(1 + tLoja, 12) - 1) + ' ao ano); paga R$ 600 a mais que à vista');
confere('juros embutidos (x100, 2 casas)', Math.round(tLoja * 10000) / 100, 1.96);
linha('Aula 05 · dinâmica "Qual crédito?": cheque especial de EXEMPLO (8% a.m., 6 meses)');
confere('6.000 × 1,08^6', R(Math.round(C(6000 * Math.pow(1.08, 6)))), 9521.25);
confere('loja parcelada: total', 600 * 10, 6000);
linha('Aula 05 · reserva (depósito no fim de cada mês, rendimentos de EXEMPLO)');
function acumula(dep, taxa, meses) { let s = 0; for (let k = 0; k < meses; k++) s = Math.round(s * (1 + taxa)) + C(dep); return s; }
for (const [taxa, rot] of [[0, 'sem rendimento'], [0.006, '0,6% a.m. (perto da poupança de dez/2026)'], [0.01, '1,0% a.m.']]) {
  let m = 1; while (acumula(500, taxa, m) < C(3250)) m++;
  console.log('      R$ 500/mês, ' + rot + ': chega a R$ 3.250 no mês ' + m + ' com ' + brl(acumula(500, taxa, m)));
}
confere('reserva 500/mês a 0,6% · 6 meses', R(acumula(500, 0.006, 6)), 3045.36);
confere('reserva 500/mês a 0,6% · 7 meses', R(acumula(500, 0.006, 7)), 3563.63);
confere('juntar R$ 600/mês a 0,6% · 9 meses (à vista 5.400)', R(acumula(600, 0.006, 9)) >= 5400 ? 1 : 0, 1);
console.log('      R$ 600/mês a 0,6%: 8 meses ' + brl(acumula(600, 0.006, 8)) + '; 9 meses ' + brl(acumula(600, 0.006, 9)));
linha('Aula 05 · expositor de bebidas (R$ 6.000; energia extra R$ 150/mês; MC 34,5%)');
for (const [nome, dv] of [['pessimista', 1000], ['base', 2000], ['otimista', 3000]]) {
  const mcExtra = Math.round(C(dv) * mcPct), semParcela = mcExtra - C(150);
  console.log('      ' + nome + ' (+' + brl(C(dv)) + ' de vendas): MC extra ' + brl(mcExtra) + '; sobra por mês sem parcela ' + brl(semParcela) +
    '; com parcela do banco ' + brl(semParcela - parcela) + '; com a loja (600) ' + brl(semParcela - C(600)) + '; retorno à vista (5.400) em ' + (semParcela > 0 ? (C(5400) / semParcela).toFixed(1) + ' meses' : 'nunca'));
}
confere('base · caixa por mês com o empréstimo', R(Math.round(C(2000) * mcPct) - C(150) - parcela), -62.77);
confere('base · retorno do preço cheio 6.000 em meses (1 casa)', Math.round(6000 / 540 * 10) / 10, 11.1);

linha('Aula 05 · split payment (HIPÓTESE DE ENSINO: 10% retido; imposto de hoje no dia 20 do mês seguinte)');
// venda média no dia 15 de um mês de 30 dias; vencimento no dia 20 do mês seguinte: 15 + 20 = 35 dias
{ const T = C(15000 * 0.10);
  // saldo médio de imposto ainda não pago ao longo de um mês, dia a dia (confere a fórmula T × 35 ÷ 30)
  let soma = 0; for (let d = 0; d < 3000; d++) { const t = (d + 0.5) / 100; soma += (t < 20 ? T + T * t / 30 : T * t / 30); }
  confere('saldo médio de imposto no caixa (dia a dia) ≈ 1.500 × 35 ÷ 30', Math.round(soma / 3000), Math.round(T * 35 / 30), 1);
  for (const [prazo, esp] of [[0, 1750], [30, 250], [35, 0], [60, -1250]]) confere('capital de giro a mais · prazo ' + prazo + ' dias', R(Math.round(T * (35 - prazo) / 30)), esp);
  confere('cai na conta com o split', R(C(15000) - T), 13500);
  confere('falta de capital de giro da Aula 02 com o split', R(C(3250) + Math.round(T * 35 / 30)), 5000); }

console.log('\n' + (falhas ? falhas + ' FALHA(S)' : 'Todas as conferências passaram.'));
process.exit(falhas ? 1 : 0);
