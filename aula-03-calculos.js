/* Aula 03 · Custos e preços: funções de cálculo (usadas pela página e pelo teste).
   Todos os valores são FICTÍCIOS (Comércio Nova Olinda, da Dona Rita). Memória de cálculo em docs/gabarito-aulas-03-05.md.
   As contas são feitas em centavos; frações de centavo (ex.: 23% de R$ 7,80 = 179,4 centavos) só são arredondadas na tela. */
(function (raiz) {
  'use strict';
  var C = function (reais) { return Math.round(reais * 100); };   // reais -> centavos inteiros
  var R = function (cent) { return cent / 100; };                 // centavos -> reais
  var ok = function (x) { return typeof x === 'number' && isFinite(x); };

  // Dados do caso (dezembro). Os da Aula 03 são decisões do plano (docs/plano-aulas-03-05.md, seção 2).
  var CASO = {
    vendas: 20000, estoqueInicio: 8000, estoqueFim: 9115,
    comprasPagas: 7000, comprasPrazo: { rioNegro: 3200, atacadoMadeira: 2000 },
    frete: 900, embalagens: 150, das: 965,
    aluguel: 1200, energia: 450, internet: 300, proLabore: 1500,
    vendasMesComum: 15000                      // hipótese: vendas de um mês comum (sem Natal)
  };
  // Percentuais da formação de preço (sobre o preço de venda)
  var PCT = { imposto: 5, fixas: 23, lucro: 12 };

  function compras() { return R(C(CASO.comprasPagas) + C(CASO.comprasPrazo.rioNegro) + C(CASO.comprasPrazo.atacadoMadeira)); }
  // CMV = estoque do início + compras − estoque do fim
  function cmv(inicio, comprasMes, fim) { return R(C(inicio) + C(comprasMes) - C(fim)); }

  // Classificação de dezembro (gabarito da dinâmica 1 e do slide 9)
  function classificacao() {
    var c = cmv(CASO.estoqueInicio, compras(), CASO.estoqueFim);
    var variaveis = [
      { nome: 'Mercadoria vendida (CMV)', valor: c, tipo: 'custo variável' },
      { nome: 'Frete do barco', valor: CASO.frete, tipo: 'custo variável' },
      { nome: 'Sacolas e embalagens', valor: CASO.embalagens, tipo: 'despesa variável' },
      { nome: 'DAS do Simples', valor: CASO.das, tipo: 'despesa variável' }
    ];
    var fixas = [
      { nome: 'Aluguel do ponto', valor: CASO.aluguel, tipo: 'despesa fixa' },
      { nome: 'Energia e água', valor: CASO.energia, tipo: 'despesa fixa' },
      { nome: 'Internet e maquininha', valor: CASO.internet, tipo: 'despesa fixa' },
      { nome: 'Pró-labore', valor: CASO.proLabore, tipo: 'despesa fixa' }
    ];
    var soma = function (l) { return R(l.reduce(function (s, x) { return s + C(x.valor); }, 0)); };
    return { variaveis: variaveis, fixas: fixas, totalVariaveis: soma(variaveis), totalFixas: soma(fixas) };
  }

  // Margem de contribuição total: vendas − custos e despesas variáveis
  function margemContribuicao(vendas, variaveis) {
    var mc = C(vendas) - C(variaveis);
    return { mc: R(mc), pct: vendas > 0 ? mc / C(vendas) * 100 : null };
  }

  // Simulador do slide 12: "põe X% em cima do custo". Imposto e fixas em % do preço.
  function markup(custo, markupPct, impostoPct, fixasPct) {
    if (!ok(custo) || custo <= 0) return { erro: 'custo' };
    if (!ok(markupPct) || markupPct < 0) return { erro: 'markup' };
    impostoPct = ok(impostoPct) ? impostoPct : PCT.imposto; fixasPct = ok(fixasPct) ? fixasPct : PCT.fixas;
    var c = C(custo), p = Math.round(c * (100 + markupPct) / 100);
    var imp = p * impostoPct / 100, mc = p - c - imp, fx = p * fixasPct / 100, luc = mc - fx;
    return { preco: R(p), margemPct: (p - c) / p * 100, imposto: R(imp), mc: R(mc), fixas: R(fx), lucro: R(luc), lucroPct: luc / p * 100 };
  }

  // Simulador do slide 15: preço pelo markup divisor. preço = custo ÷ (1 − soma dos percentuais)
  function precoDivisor(custo, impostoPct, fixasPct, lucroPct, concorrente) {
    if (!ok(custo) || custo <= 0) return { erro: 'custo' };
    if (!ok(impostoPct) || !ok(fixasPct) || !ok(lucroPct) || impostoPct < 0 || fixasPct < 0) return { erro: 'pct' };
    var soma = impostoPct + fixasPct + lucroPct;
    if (soma >= 100) return { erro: 'soma', soma: soma };
    var c = C(custo), divisor = (100 - soma) / 100, p = Math.round(c * 100 / (100 - soma));
    var imp = p * impostoPct / 100, fx = p * fixasPct / 100, luc = p - c - imp - fx;   // o lucro fecha o centavo
    var r = { soma: soma, divisor: divisor, preco: R(p), multiplicador: Math.round(1e6 / (100 - soma)) / 1e4,
      markupPct: (p - c) / c * 100, partes: { custo: R(c), imposto: R(imp), fixas: R(fx), lucro: R(luc) }, lucroNegativo: lucroPct < 0 };
    if (ok(concorrente) && concorrente > 0) {
      var q = C(concorrente), qi = q * impostoPct / 100, qmc = q - c - qi, qf = q * fixasPct / 100, ql = qmc - qf;
      r.concorrente = { preco: R(q), imposto: R(qi), mc: R(qmc), mcPct: qmc / q * 100, fixas: R(qf), lucro: R(ql), lucroPct: ql / q * 100, abaixoDoCusto: q <= c };
    }
    return r;
  }

  // Simulador do slide 17: quanto vender a mais para a promoção manter a mesma margem total.
  function promocao(preco, custo, impostoPct, descontoPct) {
    if (!ok(preco) || preco <= 0 || !ok(custo) || custo < 0 || !ok(impostoPct) || impostoPct < 0) return { erro: 'dados' };
    if (!ok(descontoPct) || descontoPct < 0 || descontoPct > 100) return { erro: 'desconto' };
    var p = C(preco), c = C(custo), pn = Math.round(p * (100 - descontoPct) / 100);
    var mcAntiga = p - c - p * impostoPct / 100, imp = pn * impostoPct / 100, mcNova = pn - c - imp;
    var r = { precoNovo: R(pn), imposto: R(imp), mcAntiga: R(mcAntiga), mcNova: R(mcNova) };
    if (mcAntiga <= 0) { r.estado = 'semMargem'; return r; }
    if (mcNova < 0) { r.estado = 'negativa'; return r; }
    if (mcNova === 0) { r.estado = 'zero'; return r; }
    r.fator = mcAntiga / mcNova;
    r.aMaisPct = (r.fator - 1) * 100;
    r.de100 = Math.ceil(Math.round(100 * r.fator * 1e6) / 1e6);   // unidades para igualar 100 vendas antigas
    r.estado = descontoPct === 0 ? 'igual' : 'ok';
    return r;
  }

  var A3 = { C: C, R: R, CASO: CASO, PCT: PCT, compras: compras, cmv: cmv, classificacao: classificacao,
    margemContribuicao: margemContribuicao, markup: markup, precoDivisor: precoDivisor, promocao: promocao };
  if (typeof module !== 'undefined' && module.exports) module.exports = A3; else raiz.A3 = A3;
})(this);
