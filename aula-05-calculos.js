/* Aula 05 · Planejamento: funções de cálculo (usadas pela página, pelo caderno e pelo teste).
   Comércio Nova Olinda: todos os valores são FICTÍCIOS. Juros, tarifa, IOF, rendimento e preço do expositor
   são EXEMPLOS FICTÍCIOS. Contas de dinheiro em centavos inteiros; percentuais em fração (0,345 = 34,5%).
   Memória de cálculo: docs/gabarito-aulas-03-05.md, seção 4. */
(function (raiz) {
  'use strict';
  var C = function (reais) { return Math.round(reais * 100); };   // reais -> centavos
  var R = function (cent) { return cent / 100; };                 // centavos -> reais

  // Estrutura de custos de dezembro (Aula 03/04): MC 34,5%; despesas fixas 3.450 (aluguel, energia, internet, pró-labore)
  var CASO = {
    mcPct: 0.345, fixas: 3450, pe: 10000,
    metaReserva: 3250,                 // falta de capital de giro da Aula 02 (NCG 8.750 − caixa 5.500)
    energiaExtra: 150,                 // expositor: energia a mais por mês (exemplo fictício)
    precoExpositor: 6000, aVista: 5400, // exemplo fictício
    liberacao: '2027-02-01'            // data da liberação do crédito de exemplo
  };

  function finito(x) { return typeof x === 'number' && isFinite(x); }

  // Lucro do mês pela margem de contribuição: vendas × MC% − fixas
  function resultado(vendas, mcPct, fixas) {
    mcPct = mcPct === undefined ? CASO.mcPct : mcPct; fixas = fixas === undefined ? CASO.fixas : fixas;
    var mc = Math.round(C(vendas) * mcPct);
    return { vendas: vendas, mc: R(mc), lucro: R(mc - C(fixas)) };
  }

  // Cenários do orçamento (slide 7). Campos vazios/inválidos chegam como NaN/null.
  function cenarios(pess, base, otim, meta) {
    var v = { pess: pess, base: base, otim: otim, meta: meta }, out = { vazio: [], abaixoPE: [], ordemTrocada: false };
    Object.keys(v).forEach(function (k) {
      if (!finito(v[k]) || v[k] < 0) { out[k] = null; out.vazio.push(k); return; }
      out[k] = resultado(v[k]);
      if (v[k] < CASO.pe) out.abaixoPE.push(k);
    });
    if (out.pess && out.otim && pess > otim) out.ordemTrocada = true;
    if (out.pess && out.base && pess > base) out.ordemTrocada = true;
    if (out.base && out.otim && base > otim) out.ordemTrocada = true;
    if (out.base && out.meta) { out.faltaVendas = meta - base; out.faltaLucro = R(C(out.meta.lucro) - C(out.base.lucro)); }
    return out;
  }

  // Juros simples × compostos (sem pagar nada no meio)
  function juros(P, i, n) {
    var mont = Math.round(C(P) * Math.pow(1 + i, n));
    return { simples: R(Math.round(C(P) * i * n)), montanteSimples: R(Math.round(C(P) * (1 + i * n))),
      montante: R(mont), compostos: R(mont - C(P)), taxaAno: Math.pow(1 + i, 12) - 1 };
  }

  // Tabela Price: parcela igual (centavos); taxa 0 -> valor ÷ n
  function price(P, i, n) {
    var parc = i === 0 ? Math.round(C(P) / n) : Math.round(C(P) * i / (1 - Math.pow(1 + i, -n)));
    var total = parc * n;
    return { parcela: R(parc), total: R(total), juros: i === 0 ? 0 : R(total - C(P)) };
  }

  // Datas: 'AAAA-MM-DD' -> dias UTC
  function diaUTC(iso) { var p = iso.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000; }
  function somaMeses(iso, k) { var p = iso.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1 + k, +p[2])); return d.toISOString().slice(0, 10); }

  // Resolve por bisseção a taxa r em que Σ fluxo_j / (1 + r)^(t_j) = alvo (fluxo positivo, função decrescente em r)
  function bissecao(vp, alvo) {
    var lo = 0, hi = 1, k = 0;
    if (vp(0) <= alvo) return 0;
    while (vp(hi) > alvo && hi < 1e9) hi *= 2;
    for (k = 0; k < 300; k++) { var m = (lo + hi) / 2; if (vp(m) > alvo) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }

  // CET (Res. CMN 4.881/2020, art. 4º): Σ FCj / (1 + CET)^((dj − d0)/365) = FC0; CET anual com 2 casas.
  // Liberação em CASO.liberacao; parcelas no mesmo dia dos meses seguintes. Custos (tarifa + IOF) descontados na liberação.
  function cet(valor, taxaMes, n, custos, dataLib) {
    dataLib = dataLib || CASO.liberacao;
    var p = price(valor, taxaMes, n), fc0 = C(valor) - C(custos || 0), d0 = diaUTC(dataLib), dias = [];
    for (var k = 1; k <= n; k++) dias.push(diaUTC(somaMeses(dataLib, k)) - d0);
    var out = { parcela: p.parcela, total: p.total, juros: p.juros, liberado: R(fc0), dias: dias, cetAno: null, cetPct: null, taxaAno: Math.pow(1 + taxaMes, 12) - 1 };
    if (fc0 <= 0) { out.aviso = 'custos'; return out; }
    var parc = C(p.parcela);
    var r = bissecao(function (t) { return dias.reduce(function (s, d) { return s + parc / Math.pow(1 + t, d / 365); }, 0); }, fc0);
    out.cetAno = r; out.cetPct = Math.round(r * 10000) / 100;
    return out;
  }

  // Juros embutidos no "sem juros": taxa mensal que faz n parcelas valerem o preço à vista hoje
  function embutidos(parcela, n, aVista) {
    if (parcela * n <= aVista) return { mes: 0, ano: 0, aMais: R(C(parcela * n) - C(aVista)) };
    var t = bissecao(function (x) { var s = 0; for (var k = 1; k <= n; k++) s += parcela / Math.pow(1 + x, k); return s; }, aVista);
    return { mes: t, ano: Math.pow(1 + t, 12) - 1, aMais: R(C(parcela * n) - C(aVista)) };
  }

  // Reserva: depósito no fim de cada mês, rendimento mensal sobre o saldo (arredondado a centavos a cada mês)
  function reserva(deposito, taxaMes, meta, limite) {
    limite = limite || 600;
    if (!(meta > 0)) return { mes: 0, saldo: 0, saldoAnterior: 0, depositos: 0, rendimentos: 0, nunca: false, jaChegou: true };
    var s = 0, ant = 0, m = 0, alvo = C(meta);
    while (s < alvo && m < limite) { ant = s; s = Math.round(s * (1 + taxaMes)) + C(deposito); m++; if (s <= 0 && deposito <= 0) break; }
    if (s < alvo) return { mes: null, saldo: R(s), nunca: true };
    var dep = C(deposito) * m;
    return { mes: m, saldo: R(s), saldoAnterior: R(ant), depositos: R(dep), rendimentos: R(s - dep), nunca: false, jaChegou: false };
  }
  function saldoReserva(deposito, taxaMes, meses) { var s = 0; for (var k = 0; k < meses; k++) s = Math.round(s * (1 + taxaMes)) + C(deposito); return R(s); }

  // Expositor de bebidas (exemplo fictício): vendas a mais por mês e forma de pagar
  var FORMAS = {
    emprestimo: { nome: 'Empréstimo: 12 × R$ 602,77', parcela: null, meses: 12 },
    loja: { nome: 'Loja: 10 × R$ 600', parcela: 600, meses: 10, total: 6000 },
    avista: { nome: 'À vista: R$ 5.400 depois de juntar', parcela: 0, meses: 0, total: 5400 }
  };
  function expositor(vendasMais, forma) {
    var f = FORMAS[forma] || FORMAS.emprestimo, mcExtra = Math.round(C(vendasMais) * CASO.mcPct), sem = mcExtra - C(CASO.energiaExtra);
    var parc, meses, total, juntar = null;
    if (forma === 'loja') { parc = C(600); meses = 10; total = C(6000); }
    else if (forma === 'avista') { parc = 0; meses = 0; total = C(CASO.aVista); juntar = reserva(600, 0.006, CASO.aVista); }
    else { parc = C(price(CASO.precoExpositor, 0.03, 12).parcela); meses = 12; total = parc * 12; }
    return {
      forma: forma in FORMAS ? forma : 'emprestimo', nome: f.nome, mcExtra: R(mcExtra), sobraSemParcela: R(sem),
      parcela: R(parc), meses: meses, sobraComParcela: R(sem - parc), total: R(total),
      retorno: sem > 0 ? Math.round(total / sem * 10) / 10 : null, sePaga: sem > 0,
      juntar: juntar, embutidos: forma === 'loja' ? embutidos(600, 10, CASO.aVista) : null
    };
  }

  // Split payment (Reforma Tributária, IBS/CBS) · slide 16 · HIPÓTESE DE ENSINO (não é alíquota real).
  // Hoje (hipótese do caso, como o DAS): o imposto da venda é pago no dia 20 do mês seguinte. Com vendas
  // espalhadas pelo mês, a venda "média" é no dia 15: o imposto sai, em média, 35 dias depois da venda.
  // Com o split, o imposto sai na liquidação do pagamento (no recebimento). Folga = 35 − prazo de recebimento.
  // Capital de giro a mais (média) = imposto do mês × folga ÷ 30 (negativo = alívio: hoje paga antes de receber).
  var SPLIT = { diasVencimento: 35, faltaAula02: 3250, limiteVendas: 1e9, maxAliq: 0.5, maxPrazo: 180 };
  function split(vendas, aliq, prazo) {
    if (!finito(vendas) || vendas < 0 || vendas > SPLIT.limiteVendas) return { erro: 'vendas' };
    if (!finito(aliq) || aliq < 0 || aliq > SPLIT.maxAliq) return { erro: 'aliq' };
    if (!finito(prazo) || prazo < 0 || prazo > SPLIT.maxPrazo || Math.round(prazo) !== prazo) return { erro: 'prazo' };
    var imp = Math.round(C(vendas) * aliq), folga = SPLIT.diasVencimento - prazo, cg = Math.round(imp * folga / 30);
    return { vendas: vendas, imposto: R(imp), liquido: R(C(vendas) - imp), folga: folga, cgMais: R(cg),
      faltaComSplit: R(C(SPLIT.faltaAula02) + cg), nada: imp === 0 || folga === 0 };
  }

  // Previsto × realizado (slide 22)
  function desvio(orcado, realizado) {
    var a = resultado(orcado), b = resultado(realizado);
    return { orcado: a, realizado: b, vendas: realizado - orcado, mc: R(C(b.mc) - C(a.mc)), lucro: R(C(b.lucro) - C(a.lucro)) };
  }

  var api = { CASO: CASO, C: C, R: R, resultado: resultado, cenarios: cenarios, juros: juros, price: price, cet: cet,
    embutidos: embutidos, reserva: reserva, saldoReserva: saldoReserva, expositor: expositor, desvio: desvio,
    somaMeses: somaMeses, diaUTC: diaUTC, FORMAS: FORMAS, SPLIT: SPLIT, split: split };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.A5 = api;
})(typeof window !== 'undefined' ? window : this);
