/* Aula 04 · Saúde financeira: funções de cálculo (usadas pela página e pelo teste).
   Comércio Nova Olinda, da Dona Rita. Todos os valores são FICTÍCIOS (ver docs/gabarito-aulas-03-05.md, seção 3).
   Valores em centavos inteiros evitam erro de arredondamento. */
(function (raiz) {
  'use strict';
  var C = function (reais) { return Math.round(reais * 100); };     // reais -> centavos
  var R = function (cent) { return cent / 100; };                   // centavos -> reais

  // Dados do caso em dezembro (Aulas 01 a 03). Sem depreciação e sem juros (simplificações declaradas).
  var CASO = {
    vendas: 20000,
    variaveis: { cmv: 11085, frete: 900, embalagens: 150, das: 965 },        // 13.100
    fixas: { aluguel: 1200, energia: 450, internet: 300, proLabore: 1500 },   // 3.450
    caixaIni: 5000, caixaFim: 5500, aReceber: 8000,
    estoqueIni: 8000, estoqueFim: 9115, equipamentos: 9000,
    fornecedores: 5200, dasPagar: 965                                        // Rio Negro 3.200 + Atacado Madeira 2.000; DAS vence 20/01
  };
  function soma(o) { return Object.keys(o).reduce(function (s, k) { return s + C(o[k]); }, 0); }

  // DRE gerencial (competência): vendas − variáveis = MC; MC − fixas = lucro
  function dre(caso) {
    caso = caso || CASO;
    var v = C(caso.vendas), cv = soma(caso.variaveis), df = soma(caso.fixas), mc = v - cv, l = mc - df;
    return { vendas: R(v), variaveis: R(cv), mc: R(mc), mcPct: v ? mc / v * 100 : 0, fixas: R(df),
             lucro: R(l), lucroPct: v ? l / v * 100 : 0, lucroSemProLabore: R(l + C(caso.fixas.proLabore)) };
  }

  // Ponte lucro → caixa: por que o lucro foi 3.450 e o caixa subiu só 500
  function ponteCaixa(caso) {
    caso = caso || CASO;
    var d = dre(caso), passos = [
      { nome: 'Lucro de dezembro', valor: d.lucro },
      { nome: 'Vendas que ainda não entraram', valor: -caso.aReceber },
      { nome: 'Dinheiro que virou estoque', valor: -(caso.estoqueFim - caso.estoqueIni) },
      { nome: 'Compras ainda não pagas', valor: caso.fornecedores },
      { nome: 'DAS ainda não pago', valor: caso.dasPagar }];
    var t = passos.reduce(function (s, p) { return s + C(p.valor); }, 0);
    return { passos: passos, variacaoCaixa: R(t), confere: t === C(caso.caixaFim) - C(caso.caixaIni) };
  }

  // Balanço simplificado (todo o passivo é de curto prazo neste caso)
  function balanco(b) {
    var ac = C(b.caixa) + C(b.aReceber) + C(b.estoque), at = ac + C(b.equipamentos),
        pc = C(b.passivoCurto), pnc = C(b.passivoLongo || 0), pas = pc + pnc;
    return { ativoCirculante: R(ac), ativo: R(at), passivoCurto: R(pc), passivo: R(pas), pl: R(at - pas) };
  }
  var BAL_01_12 = { caixa: 5000, aReceber: 0, estoque: 8000, equipamentos: 9000, passivoCurto: 0 };
  var BAL_31_12 = { caixa: 5500, aReceber: 8000, estoque: 9115, equipamentos: 9000, passivoCurto: 6165 };

  var r2 = function (x) { return Math.round(x * 100) / 100; };
  // Indicadores. Rentabilidade do mês = lucro ÷ PL do início do mês.
  function indicadores(b, lucro, vendas, plInicio) {
    var bb = balanco(b), pc = C(bb.passivoCurto);
    return {
      lucratividade: vendas ? r2(lucro / vendas * 100) : null,
      rentabilidade: plInicio ? r2(lucro / plInicio * 100) : null,
      liqCorrente: pc ? r2(C(bb.ativoCirculante) / pc) : null,
      liqSeca: pc ? r2((C(bb.ativoCirculante) - C(b.estoque)) / pc) : null,
      liqImediata: pc ? r2(C(b.caixa) / pc) : null,
      endividamento: bb.ativo ? r2(bb.passivo / bb.ativo * 100) : null
    };
  }

  // Ponto de equilíbrio. Entradas em reais e MC em % (34,5). Devolve {erro} para entradas inválidas.
  function pontoEquilibrio(vendas, mcPct, fixas) {
    if ([vendas, mcPct, fixas].some(function (x) { return x === null || x === undefined || x === '' || !isFinite(x); }))
      return { erro: 'vazio' };
    if (vendas < 0 || fixas < 0) return { erro: 'negativo' };
    if (mcPct > 100) return { erro: 'mc>100' };
    var v = C(vendas), df = C(fixas), mc = Math.round(v * mcPct / 100), l = mc - df;
    if (mcPct <= 0) return { semPE: true, mc: R(mc), lucro: R(l), pe: null, margemSeg: null };
    var pe = Math.round(df * 100 / mcPct);
    return { semPE: false, mc: R(mc), lucro: R(l), pe: R(pe), margemSeg: v > 0 ? r2((v - pe) / v * 100) : null, faltaParaPE: R(Math.max(0, pe - v)) };
  }

  // Simulador "E se…?": cada ação parte SEMPRE do balanço de 31/12 (não acumula)
  var ACOES = {
    nada: { caixa: 0, aReceber: 0, estoque: 0, passivoCurto: 0 },
    pagarForn: { caixa: -5200, aReceber: 0, estoque: 0, passivoCurto: -5200 },
    mercadinho: { caixa: 3000, aReceber: -3000, estoque: 0, passivoCurto: 0 },
    emprestimo: { caixa: 3000, aReceber: 0, estoque: 0, passivoCurto: 3000 },
    estoquePrazo: { caixa: 0, aReceber: 0, estoque: 3000, passivoCurto: 3000 }
  };
  function eSe(acao) {
    var d = ACOES[acao];
    if (!d) throw new Error('ação desconhecida: ' + acao);
    var b = {};
    Object.keys(BAL_31_12).forEach(function (k) { b[k] = R(C(BAL_31_12[k]) + C(d[k] || 0)); });
    var ind = indicadores(b, 0, 0, 0);
    return { caixa: b.caixa, liqCorrente: ind.liqCorrente, liqImediata: ind.liqImediata, endividamento: ind.endividamento, balanco: balanco(b) };
  }

  // Personas da dinâmica "Médico de empresas" (mês fictício)
  var PERSONAS = {
    A: { nome: 'Açaí da Praça', vendas: 7000, variaveis: 3500, fixas: 2800, caixa: 300, aReceber: 0, estoque: 200, equipamentos: 7000, passivoCurto: 4400, passivoLongo: 1600 },
    B: { nome: 'Ateliê da Costureira', vendas: 4000, variaveis: 800, fixas: 2900, caixa: 2500, aReceber: 500, estoque: 1000, equipamentos: 4000, passivoCurto: 200, passivoLongo: 0 },
    C: { nome: 'Mercadinho São José', vendas: 30000, variaveis: 22500, fixas: 8300, caixa: 500, aReceber: 4000, estoque: 15000, equipamentos: 10000, passivoCurto: 18000, passivoLongo: 6000 }
  };
  function diagnostico(p) {
    var mcPct = (p.vendas - p.variaveis) / p.vendas * 100, lucro = p.vendas - p.variaveis - p.fixas, bb = balanco(p), ind = indicadores(p, lucro, p.vendas, 0);
    return { lucro: lucro, lucratividade: ind.lucratividade, pe: pontoEquilibrio(p.vendas, mcPct, p.fixas).pe,
             liqCorrente: ind.liqCorrente, liqImediata: ind.liqImediata, endividamento: ind.endividamento, pl: bb.pl };
  }

  var API = { C: C, R: R, CASO: CASO, BAL_01_12: BAL_01_12, BAL_31_12: BAL_31_12, ACOES: ACOES, PERSONAS: PERSONAS,
              dre: dre, ponteCaixa: ponteCaixa, balanco: balanco, indicadores: indicadores,
              pontoEquilibrio: pontoEquilibrio, eSe: eSe, diagnostico: diagnostico };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else raiz.A4 = API;
})(typeof window !== 'undefined' ? window : globalThis);
