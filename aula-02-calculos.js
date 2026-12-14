/* Aula 02 · Fluxo de caixa: funções de cálculo (usadas pela página e pelo teste).
   Todos os valores são FICTÍCIOS. Taxas, prazos de liquidação, estoque e desembolso diário são HIPÓTESES de ensino.
   Valores em centavos inteiros evitam erro de arredondamento. */
(function (raiz) {
  'use strict';
  var C = function (reais) { return Math.round(reais * 100); };     // reais -> centavos
  var R = function (cent) { return cent / 100; };                   // centavos -> reais

  // Hipóteses de ensino (não são dados reais nem tarifas oficiais)
  var HIP = {
    taxaDebito: 1.5, prazoDebito: 1,        // % e dias corridos até o dinheiro cair
    taxaCredito: 3.5, prazoCredito: 30,
    taxaPix: 0, prazoPix: 0,                // Pix: taxa depende do banco/PSP; aqui, zero por hipótese
    antecipacao: 3.0,                       // % cobrado para antecipar um recebível (hipótese)
    PME: 30, PMR: 20, PMP: 15,              // prazos médios (dias), hipóteses
    desembolsoDiario: 250                   // R$ por dia gastos na operação, hipótese
  };

  // Agenda de janeiro do Comércio Nova Olinda (Aula 01): saldo de 31/12 = 5.500
  var SALDO_31_12 = 5500;
  var AGENDA_JAN = [
    { dia: 5, nome: 'Boleto Distribuidora Rio Negro', valor: -3200 },
    { dia: 7, nome: 'Mercadinho São José paga', valor: 3000 },
    { dia: 10, nome: 'Aluguel do ponto', valor: -1200 },
    { dia: 12, nome: 'Energia e água', valor: -450 },
    { dia: 20, nome: 'DAS do Simples (valor fictício)', valor: -965 },
    { dia: 25, nome: 'Atacado Madeira', valor: -2000 },
    { dia: 30, nome: 'Maquininha: crédito parcelado', valor: 5000 }
  ];

  // Fluxo diário: retorna linhas com saldo após cada evento, menor saldo e primeira falta.
  function fluxo(saldoInicial, eventos) {
    var ev = eventos.map(function (e, i) { return { dia: e.dia, nome: e.nome, valor: e.valor, i: i }; })
      .sort(function (a, b) { return a.dia - b.dia || b.valor - a.valor || a.i - b.i; });
    var s = C(saldoInicial), menor = s, diaMenor = 0, falta = null, linhas = [];
    ev.forEach(function (e) {
      s += C(e.valor);
      if (s < menor) { menor = s; diaMenor = e.dia; }
      if (s < 0 && (falta === null || s < falta.saldo)) { if (falta === null) falta = { dia: e.dia, saldo: s }; }
      linhas.push({ dia: e.dia, nome: e.nome, valor: e.valor, saldo: R(s) });
    });
    return { linhas: linhas, saldoFinal: R(s), menorSaldo: R(menor), diaMenor: diaMenor,
             primeiraFalta: falta ? { dia: falta.dia, saldo: R(falta.saldo) } : null };
  }

  // Datas reais (calendário gregoriano, com ano bissexto). Formato ISO "AAAA-MM-DD".
  function eData(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
    if (!m) return false;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
  }
  function somarDias(iso, dias) {
    if (!eData(iso)) throw new Error('data inválida: ' + iso);
    var m = iso.split('-'), d = new Date(Date.UTC(+m[0], +m[1] - 1, +m[2] + Math.round(dias)));
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }
  function formatarData(iso) { var m = iso.split('-'); return m[2] + '/' + m[1] + '/' + m[0]; }

  // Venda no cartão/Pix: quanto cai e quando (data da venda + prazo em dias corridos, no calendário real)
  function liquidacao(valor, tipo, dataVendaISO, taxaPct, prazoDias) {
    var t = HIP['taxa' + tipo], p = HIP['prazo' + tipo];
    if (taxaPct !== undefined && taxaPct !== null) t = taxaPct;
    if (prazoDias !== undefined && prazoDias !== null) p = prazoDias;
    var taxa = Math.round(C(valor) * t / 100);
    return { bruto: valor, taxa: R(taxa), liquido: R(C(valor) - taxa), dataVenda: dataVendaISO,
             dataRecebimento: somarDias(dataVendaISO, p), taxaPct: t, prazo: p };
  }

  // Antecipação de recebível: recebe antes, mas paga custo
  function antecipar(valor, taxaPct) {
    var t = (taxaPct === undefined) ? HIP.antecipacao : taxaPct;
    var custo = Math.round(C(valor) * t / 100);
    return { custo: R(custo), liquido: R(C(valor) - custo) };
  }

  // Ciclos e necessidade de capital de giro (método dos prazos)
  function ciclo(pme, pmr, pmp) {
    return { operacional: pme + pmr, financeiro: pme + pmr - pmp };
  }
  function ncg(desembolsoDiario, cicloFinanceiro) {
    return R(Math.round(C(desembolsoDiario) * cicloFinanceiro));
  }

  // Projeção mensal simples: saldo = anterior + entradas − saídas (NÃO é lucro)
  function mensal(saldoInicial, meses) {
    var s = C(saldoInicial);
    return meses.map(function (m) {
      s += C(m.entradas) - C(m.saidas);
      return { mes: m.mes, entradas: m.entradas, saidas: m.saidas, saldo: R(s) };
    });
  }

  var API = { C: C, R: R, HIP: HIP, SALDO_31_12: SALDO_31_12, AGENDA_JAN: AGENDA_JAN,
              eData: eData, somarDias: somarDias, formatarData: formatarData,
              fluxo: fluxo, liquidacao: liquidacao, antecipar: antecipar, ciclo: ciclo, ncg: ncg, mensal: mensal };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else raiz.A2 = API;
})(typeof window !== 'undefined' ? window : globalThis);
