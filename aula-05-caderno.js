/* Aula 05 · "Meu caderno" (exportação do material do curso).
   1) montarHTML(dados): página para imprimir ou salvar em PDF com o que está salvo NESTE aparelho nas Aulas 02–05
      (somente leitura do localStorage; nada vem do servidor e nada é enviado).
   2) gerarXlsx(): bytes de "caderno-ges2.xlsx" gerado aqui mesmo (zip sem compressão + XML do Office Open XML),
      com os números do caso Comércio Nova Olinda (FICTÍCIOS) e FÓRMULAS que funcionam fora do site
      (Excel, LibreOffice, Google Planilhas). Sem biblioteca externa e sem nenhum dado pessoal.
   Os valores guardados junto das fórmulas (cache) são calculados aqui; o teste confere cada um no Excel. */
(function (raiz) {
  'use strict';

  // ================= utilidades =================
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function brl(v) { return (v < 0 ? '−R$ ' : 'R$ ') + Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  var r2 = function (x) { return Math.round(x * 100) / 100; };

  // ================= ZIP (método "stored", sem compressão) =================
  var CRC = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function utf8(s) { return new TextEncoder().encode(s); }
  function zip(arquivos) {
    var partes = [], central = [], off = 0, dosData = ((2026 - 1980) << 9) | (12 << 5) | 18, dosHora = 0;
    function cab(tam) { return new DataView(new ArrayBuffer(tam)); }
    arquivos.forEach(function (a) {
      var nome = utf8(a.nome), dados = utf8(a.texto), crc = crc32(dados);
      var h = cab(30); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, dosHora, true); h.setUint16(12, dosData, true); h.setUint32(14, crc, true); h.setUint32(18, dados.length, true);
      h.setUint32(22, dados.length, true); h.setUint16(26, nome.length, true); h.setUint16(28, 0, true);
      partes.push(new Uint8Array(h.buffer), nome, dados);
      var c = cab(46); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint16(10, 0, true); c.setUint16(12, dosHora, true); c.setUint16(14, dosData, true); c.setUint32(16, crc, true);
      c.setUint32(20, dados.length, true); c.setUint32(24, dados.length, true); c.setUint16(28, nome.length, true);
      c.setUint16(30, 0, true); c.setUint16(32, 0, true); c.setUint16(34, 0, true); c.setUint16(36, 0, true); c.setUint32(38, 0, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), nome);
      off += 30 + nome.length + dados.length;
    });
    var tamC = central.reduce(function (s, p) { return s + p.length; }, 0);
    var e = cab(22); e.setUint32(0, 0x06054b50, true); e.setUint16(8, arquivos.length, true); e.setUint16(10, arquivos.length, true);
    e.setUint32(12, tamC, true); e.setUint32(16, off, true);
    var todas = partes.concat(central, [new Uint8Array(e.buffer)]), tot = todas.reduce(function (s, p) { return s + p.length; }, 0), out = new Uint8Array(tot), pos = 0;
    todas.forEach(function (p) { out.set(p, pos); pos += p.length; });
    return out;
  }

  // ================= planilha: modelo de células =================
  // Estilos (índice em cellXfs): 0 normal · 1 cabeçalho · 2 título · 3 nota · 4 entrada R$ · 5 fórmula R$ · 6 entrada % ·
  // 7 fórmula % · 8 entrada data · 9 fórmula data · 10 entrada inteiro · 11 fórmula 0,00 · 12 entrada texto · 13 negrito · 14 inteiro
  var S = { normal: 0, cab: 1, tit: 2, nota: 3, inR: 4, R: 5, inP: 6, P: 7, inD: 8, D: 9, inI: 10, N2: 11, inT: 12, b: 13, I: 14 };
  function col(n) { var s = ''; n++; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
  function aba(nome, larguras) {
    var celulas = {};
    return {
      nome: nome, larguras: larguras, celulas: celulas,
      // put('B6', valor, estilo); valor: número, texto, null (célula vazia com estilo) ou {f:'fórmula', v:valor em cache}
      put: function (ref, valor, estilo) { celulas[ref] = { v: valor, s: estilo || 0 }; return valor && typeof valor === 'object' ? valor.v : valor; },
      linha: function (r, valores, estilos) { var self = this; valores.forEach(function (v, k) { if (v !== undefined) self.put(col(k) + r, v, Array.isArray(estilos) ? estilos[k] : estilos); }); }
    };
  }
  function F(f, v) { return { f: f, v: v }; }
  function serial(iso) { var p = iso.split('-'); return (Date.UTC(+p[0], +p[1] - 1, +p[2]) - Date.UTC(1899, 11, 30)) / 86400000; }
  function edate(iso, k) { var p = iso.split('-'); var d = new Date(Date.UTC(+p[0], +p[1] - 1 + k, +p[2])); return d.toISOString().slice(0, 10); }
  function taxaPor(vp, alvo) { var lo = 0, hi = 1, k; while (vp(hi) > alvo && hi < 1e9) hi *= 2; for (k = 0; k < 300; k++) { var m = (lo + hi) / 2; if (vp(m) > alvo) lo = m; else hi = m; } return (lo + hi) / 2; }

  function montarAbas() {
    var abas = [], a;

    // ---------- Leia-me ----------
    a = aba('Leia-me', [110]);
    a.put('A1', 'Caderno GES2 · Gestão Financeira para Pequenos Negócios', S.tit);
    [
      'Planilha de estudo com os números do caso Comércio Nova Olinda (empresa fictícia, valores de ensino).',
      'Células amarelas são entradas: troque pelos números do seu negócio. As outras têm fórmulas e se atualizam sozinhas.',
      'Abas: Fluxo de caixa · Custos · Preço · DRE e PE · Indicadores · Orçamento · Juros e CET · Reserva · Expositor · Split payment · Plano de ação.',
      'Juros, tarifa, IOF, rendimentos, cheque especial e preço do expositor são exemplos fictícios. Taxas reais: confira no contrato.',
      'Os tributos do Simples Nacional ficam no DAS. O valor do pró-labore e o INSS são definidos com o contador.',
      'Funciona no Excel, no LibreOffice e no Google Planilhas. Metodologia do curso: Diagnosticar, Simular, Decidir, Monitorar.'
    ].forEach(function (t, k) { a.put('A' + (3 + k), t, S.normal); });
    abas.push(a);

    // ---------- Fluxo de caixa (Aula 02) ----------
    a = aba('Fluxo de caixa', [9, 38, 14, 14, 16]);
    a.put('A1', 'Fluxo de caixa diário de janeiro (Aula 02)', S.tit);
    a.linha(3, ['Dia', 'Movimento', 'Entra (R$)', 'Sai (R$)', 'Saldo (R$)'], S.cab);
    a.linha(4, ['31/12', 'Saldo inicial (caixa de dezembro)', null, null, 5500], [S.normal, S.normal, S.inR, S.inR, S.inR]);
    var mov = [[5, 'Boleto Distribuidora Rio Negro', 0, 3200], [7, 'Mercadinho São José paga', 3000, 0], [10, 'Aluguel do ponto', 0, 1200], [12, 'Energia e água', 0, 450],
      [20, 'DAS do Simples (valor fictício)', 0, 965], [25, 'Atacado Madeira', 0, 2000], [30, 'Maquininha: crédito parcelado', 5000, 0]];
    var saldo = 5500, menor = 5500;
    mov.forEach(function (m, k) {
      var r = 5 + k; saldo = saldo + m[2] - m[3]; menor = Math.min(menor, saldo);
      a.linha(r, [m[0], m[1], m[2] || null, m[3] || null, F('E' + (r - 1) + '+C' + r + '-D' + r, saldo)], [S.I, S.normal, S.inR, S.inR, S.R]);
    });
    a.linha(13, ['', 'Menor saldo do mês', undefined, undefined, F('MIN(E4:E11)', menor)], [0, S.b, 0, 0, S.R]);
    a.linha(14, ['', 'Saldo no fim do mês', undefined, undefined, F('E11', saldo)], [0, S.b, 0, 0, S.R]);
    a.put('A16', 'Saldo anterior + entra − sai, na ordem das datas. O menor saldo mostra se o dinheiro falta antes de entrar. Saldo de caixa não é lucro.', S.nota);
    abas.push(a);

    // ---------- Custos (Aula 03) ----------
    a = aba('Custos', [44, 16, 14]);
    a.put('A1', 'Custos de dezembro e margem de contribuição (Aula 03)', S.tit);
    a.linha(3, ['Estoque em 01/12 (contagem)', 8000], [S.normal, S.inR]);
    a.linha(4, ['Compras de mercadorias em dezembro', 12200], [S.normal, S.inR]);
    a.linha(5, ['Estoque em 31/12 (contagem)', 9115], [S.normal, S.inR]);
    var cmv = 8000 + 12200 - 9115;
    a.linha(6, ['CMV (custo das mercadorias vendidas)', F('B3+B4-B5', cmv)], [S.b, S.R]);
    a.linha(8, ['Item', 'Valor (R$)', 'Tipo'], S.cab);
    var itens = [['CMV', F('B6', cmv), 'variável'], ['Frete do barco', 900, 'variável'], ['Embalagens (sacolas)', 150, 'variável'], ['DAS do Simples (valor fictício)', 965, 'variável'],
      ['Aluguel', 1200, 'fixa'], ['Energia e água', 450, 'fixa'], ['Internet e maquininha', 300, 'fixa'], ['Pró-labore', 1500, 'fixa']];
    var cv = 0, df = 0;
    itens.forEach(function (it, k) {
      var r = 9 + k, val = typeof it[1] === 'object' ? it[1].v : it[1];
      if (it[2] === 'variável') cv += val; else df += val;
      a.linha(r, it, [S.normal, k === 0 ? S.R : S.inR, S.inT]);
    });
    a.linha(18, ['Vendas do mês', 20000], [S.normal, S.inR]);
    a.linha(19, ['Custos e despesas variáveis', F('SUMIF(C9:C16,"variável",B9:B16)', cv)], [S.normal, S.R]);
    a.linha(20, ['Despesas fixas', F('SUMIF(C9:C16,"fixa",B9:B16)', df)], [S.normal, S.R]);
    a.linha(21, ['Margem de contribuição (R$)', F('B18-B19', 20000 - cv)], [S.b, S.R]);
    a.linha(22, ['Margem de contribuição (%)', F('B21/B18', (20000 - cv) / 20000)], [S.b, S.P]);
    a.put('A24', 'Na coluna Tipo, escreva "variável" (acompanha as vendas) ou "fixa" (fica igual vendendo muito ou pouco). Entra o CMV, não a compra.', S.nota);
    abas.push(a);
    var mcPct = (20000 - cv) / 20000;

    // ---------- Preço (Aula 03) ----------
    a = aba('Preço', [44, 16]);
    a.put('A1', 'Formação de preço pelo markup divisor (Aula 03)', S.tit);
    a.linha(3, ['Custo do produto com frete (R$)', 6], [S.normal, S.inR]);
    a.linha(4, ['Imposto sobre a venda (%)', 0.05], [S.normal, S.inP]);
    a.linha(5, ['Despesas fixas do mês (R$)', F("'Custos'!B20", df)], [S.normal, S.R]);
    a.linha(6, ['Vendas de um mês comum (R$)', 15000], [S.normal, S.inR]);
    var fixP = df / 15000, div = 1 - (0.05 + fixP + 0.12), preco = 6 / div;
    a.linha(7, ['Despesas fixas (% das vendas)', F('B5/B6', fixP)], [S.normal, S.P]);
    a.linha(8, ['Lucro desejado (%)', 0.12], [S.normal, S.inP]);
    a.linha(9, ['Divisor', F('1-(B4+B7+B8)', div)], [S.normal, S.N2]);
    a.linha(10, ['Preço de venda (R$)', F('B3/B9', preco)], [S.b, S.R]);
    a.linha(11, ['Multiplicador sobre o custo', F('B10/B3', preco / 6)], [S.normal, S.N2]);
    a.linha(12, ['Markup sobre o custo (%)', F('B10/B3-1', preco / 6 - 1)], [S.normal, S.P]);
    a.linha(13, ['Margem de contribuição por unidade (R$)', F('B10-B3-B10*B4', preco - 6 - preco * 0.05)], [S.normal, S.R]);
    a.linha(14, ['Lucro por unidade (R$)', F('B13-B10*B7', preco - 6 - preco * 0.05 - preco * fixP)], [S.normal, S.R]);
    a.put('A16', 'Markup é sobre o custo; margem é sobre o preço. Se o divisor ficar zero ou negativo, os percentuais passaram de 100%: reveja.', S.nota);
    abas.push(a);

    // ---------- DRE e PE (Aula 04) ----------
    a = aba('DRE e PE', [44, 16, 14]);
    a.put('A1', 'DRE gerencial de dezembro e ponto de equilíbrio (Aula 04)', S.tit);
    a.linha(3, ['Linha', 'R$', '% das vendas'], S.cab);
    var lucro = 20000 - cv - df;
    a.linha(4, ['Vendas', F("'Custos'!B18", 20000), F('B4/$B$4', 1)], [S.normal, S.R, S.P]);
    a.linha(5, ['(−) Custos e despesas variáveis', F("'Custos'!B19", cv), F('B5/$B$4', cv / 20000)], [S.normal, S.R, S.P]);
    a.linha(6, ['(=) Margem de contribuição', F('B4-B5', 20000 - cv), F('B6/$B$4', mcPct)], [S.b, S.R, S.P]);
    a.linha(7, ['(−) Despesas fixas', F("'Custos'!B20", df), F('B7/$B$4', df / 20000)], [S.normal, S.R, S.P]);
    a.linha(8, ['(=) Lucro do mês', F('B6-B7', lucro), F('B8/$B$4', lucro / 20000)], [S.b, S.R, S.P]);
    var pe = df / mcPct;
    a.linha(10, ['Ponto de equilíbrio (vendas por mês, R$)', F('B7/C6', pe)], [S.b, S.R]);
    a.linha(11, ['Margem de segurança', F('(B4-B10)/B4', (20000 - pe) / 20000)], [S.normal, S.P]);
    a.linha(12, ['Lucro desejado (R$)', 2070], [S.normal, S.inR]);
    a.linha(13, ['Vendas para ter esse lucro (R$)', F('(B7+B12)/C6', (df + 2070) / mcPct)], [S.normal, S.R]);
    a.put('A15', 'Ponto de equilíbrio = despesas fixas ÷ margem de contribuição %. Sem depreciação e sem juros (simplificação do caso).', S.nota);
    abas.push(a);

    // ---------- Indicadores (Aula 04) ----------
    a = aba('Indicadores', [40, 16, 52]);
    a.put('A1', 'Balanço simplificado e indicadores em 31/12 (Aula 04)', S.tit);
    var bal = [['Caixa', 5500], ['A receber', 8000], ['Estoque', 9115]];
    bal.forEach(function (b, k) { a.linha(3 + k, b, [S.normal, S.inR]); });
    var ac = 22615, at = ac + 9000, pas = 5200 + 965, pl = at - pas;
    a.linha(6, ['Ativo circulante', F('SUM(B3:B5)', ac)], [S.b, S.R]);
    a.linha(7, ['Equipamentos (sem depreciação)', 9000], [S.normal, S.inR]);
    a.linha(8, ['Ativo total', F('B6+B7', at)], [S.b, S.R]);
    a.linha(9, ['Fornecedores a pagar', 5200], [S.normal, S.inR]);
    a.linha(10, ['DAS a pagar', 965], [S.normal, S.inR]);
    a.linha(11, ['Passivo (todo de curto prazo)', F('B9+B10', pas)], [S.b, S.R]);
    a.linha(12, ['Patrimônio líquido', F('B8-B11', pl)], [S.b, S.R]);
    a.linha(13, ['Patrimônio líquido no início do mês (01/12)', 22000], [S.normal, S.inR]);
    a.linha(14, ['Lucro do mês', F("'DRE e PE'!B8", lucro)], [S.normal, S.R]);
    a.linha(15, ['Vendas do mês', F("'DRE e PE'!B4", 20000)], [S.normal, S.R]);
    a.linha(17, ['Indicador', 'Resultado', 'Como ler'], S.cab);
    a.linha(18, ['Liquidez corrente', F('B6/B11', ac / pas), 'Bens e direitos de curto prazo ÷ dívidas de curto prazo'], [S.normal, S.N2, S.normal]);
    a.linha(19, ['Liquidez seca', F('(B6-B5)/B11', (ac - 9115) / pas), 'A mesma conta, sem contar o estoque'], [S.normal, S.N2, S.normal]);
    a.linha(20, ['Liquidez imediata', F('B3/B11', 5500 / pas), 'Só o caixa de hoje ÷ dívidas de curto prazo'], [S.normal, S.N2, S.normal]);
    a.linha(21, ['Endividamento', F('B11/B8', pas / at), 'Parte do que a loja tem que é devida a terceiros'], [S.normal, S.P, S.normal]);
    a.linha(22, ['Lucratividade', F('B14/B15', lucro / 20000), 'Lucro ÷ vendas'], [S.normal, S.P, S.normal]);
    a.linha(23, ['Rentabilidade do mês', F('B14/B13', lucro / 22000), 'Lucro ÷ patrimônio líquido do início'], [S.normal, S.P, S.normal]);
    a.put('A25', 'Nenhum indicador sozinho decide. Compare com outros meses do mesmo negócio.', S.nota);
    abas.push(a);

    // ---------- Orçamento (Aula 05) ----------
    a = aba('Orçamento', [40, 16, 22, 16]);
    a.put('A1', 'Orçamento de fevereiro e cenários (Aula 05)', S.tit);
    a.linha(3, ['Margem de contribuição (%)', F("'DRE e PE'!C6", mcPct)], [S.normal, S.P]);
    a.linha(4, ['Despesas fixas do mês (R$)', F("'DRE e PE'!B7", df)], [S.normal, S.R]);
    a.linha(6, ['Cenário', 'Vendas (R$)', 'Margem de contribuição (R$)', 'Lucro (R$)'], S.cab);
    var cen = [['Pessimista', 12000], ['Base (orçado)', 15000], ['Meta', 16000], ['Otimista', 18000], ['Realizado (fictício)', 14200]], luc = {};
    cen.forEach(function (c, k) {
      var r = 7 + k, mc = c[1] * mcPct; luc[r] = mc - df;
      a.linha(r, [c[0], c[1], F('B' + r + '*$B$3', mc), F('C' + r + '-$B$4', mc - df)], [S.normal, S.inR, S.R, S.R]);
    });
    a.linha(13, ['Desvio do lucro: realizado − orçado', F('D11-D8', luc[11] - luc[8])], [S.b, S.R]);
    a.linha(14, ['Falta vender para a meta (R$)', F('B9-B8', 1000)], [S.normal, S.R]);
    a.linha(15, ['Ponto de equilíbrio (R$)', F('B4/B3', df / mcPct)], [S.normal, S.R]);
    a.put('A17', 'Orçamento é competência (o resultado do mês). O fluxo de caixa mostra a data em que o dinheiro entra e sai.', S.nota);
    abas.push(a);

    // ---------- Juros e CET (Aula 05) ----------
    a = aba('Juros e CET', [40, 16, 16, 4, 34, 14]);
    a.put('A1', 'Juros, parcela e CET (Aula 05) · exemplo fictício', S.tit);
    var P = 6000, i = 0.03, n = 12, tarifa = 200, iof = 100, lib = '2027-02-01';
    a.linha(3, ['Valor do crédito (R$)', P], [S.normal, S.inR]);
    a.linha(4, ['Taxa de juros ao mês', i], [S.normal, S.inP]);
    a.linha(5, ['Número de parcelas (até 60)', n], [S.normal, S.inI]);
    a.linha(6, ['Tarifa (R$, exemplo fictício)', tarifa], [S.normal, S.inR]);
    a.linha(7, ['IOF (R$, exemplo fictício)', iof], [S.normal, S.inR]);
    a.linha(8, ['Data em que o dinheiro cai na conta', serial(lib)], [S.normal, S.inD]);
    var mont = P * Math.pow(1 + i, n), parc = r2(P * i / (1 - Math.pow(1 + i, -n))), libv = P - tarifa - iof;
    a.linha(10, ['Juros simples (R$)', F('B3*B4*B5', P * i * n)], [S.normal, S.R]);
    a.linha(11, ['Deve no fim, com juros compostos (R$)', F('B3*(1+B4)^B5', mont)], [S.normal, S.R]);
    a.linha(12, ['Juros compostos (R$)', F('B11-B3', mont - P)], [S.normal, S.R]);
    a.linha(13, ['Taxa ao ano equivalente', F('(1+B4)^12-1', Math.pow(1 + i, 12) - 1)], [S.normal, S.P]);
    a.linha(14, ['Parcela (tabela Price, R$)', F('ROUND(IF(B4=0,B3/B5,B3*B4/(1-(1+B4)^-B5)),2)', parc)], [S.b, S.R]);
    a.linha(15, ['Total pago (R$)', F('B14*B5', parc * n)], [S.normal, S.R]);
    a.linha(16, ['Juros pagos no parcelado (R$)', F('B15-B3', parc * n - P)], [S.normal, S.R]);
    a.linha(17, ['Valor que cai na conta (R$)', F('B3-B6-B7', libv)], [S.normal, S.R]);
    var d0 = serial(lib), datas = [], fluxos = [];
    for (var k = 0; k <= 60; k++) { datas.push(serial(edate(lib, k))); fluxos.push(k === 0 ? -libv : (k <= n ? parc : 0)); }
    var cetAno = taxaPor(function (t) { var s = 0; for (var j = 1; j <= 60; j++) s += fluxos[j] / Math.pow(1 + t, (datas[j] - d0) / 365); return s; }, libv);
    a.linha(18, ['CET ao ano', F('XIRR(C22:C82,B22:B82)', cetAno)], [S.b, S.P]);
    a.put('A19', 'CET pela fórmula da Resolução CMN 4.881/2020 (dias corridos ÷ 365). O banco tem de informar o CET antes de você assinar.', S.nota);
    a.linha(21, ['Parcela nº', 'Data', 'Fluxo (R$)'], S.cab);
    for (k = 0; k <= 60; k++) {
      var r = 22 + k;
      a.linha(r, [k, k === 0 ? F('B8', datas[0]) : F('EDATE($B$8,A' + r + ')', datas[k]), k === 0 ? F('-B17', -libv) : F('IF(A' + r + '<=$B$5,$B$14,0)', fluxos[k])], [S.I, S.D, S.R]);
    }
    // "sem juros" da loja e cheque especial (colunas E e F)
    var emb = taxaPor(function (t) { var s = 0; for (var j = 1; j <= 10; j++) s += 600 / Math.pow(1 + t, j); return s; }, 5400);
    a.linha(3, [undefined, undefined, undefined, undefined, 'Loja: parcelado "sem juros" × à vista', ''], [0, 0, 0, 0, S.cab, S.cab]);
    a.linha(4, [undefined, undefined, undefined, undefined, 'Valor da parcela (R$)', 600], [0, 0, 0, 0, S.normal, S.inR]);
    a.linha(5, [undefined, undefined, undefined, undefined, 'Número de parcelas', 10], [0, 0, 0, 0, S.normal, S.inI]);
    a.linha(6, [undefined, undefined, undefined, undefined, 'Preço à vista (R$)', 5400], [0, 0, 0, 0, S.normal, S.inR]);
    a.linha(7, [undefined, undefined, undefined, undefined, 'Total parcelado (R$)', F('F4*F5', 6000)], [0, 0, 0, 0, S.normal, S.R]);
    a.linha(8, [undefined, undefined, undefined, undefined, 'Paga a mais (R$)', F('F7-F6', 600)], [0, 0, 0, 0, S.normal, S.R]);
    a.linha(9, [undefined, undefined, undefined, undefined, 'Juros embutidos ao mês', F('RATE(F5,-F4,F6)', emb)], [0, 0, 0, 0, S.b, S.P]);
    a.linha(10, [undefined, undefined, undefined, undefined, 'Juros embutidos ao ano', F('(1+F9)^12-1', Math.pow(1 + emb, 12) - 1)], [0, 0, 0, 0, S.normal, S.P]);
    a.linha(12, [undefined, undefined, undefined, undefined, 'Cheque especial (exemplo fictício)', ''], [0, 0, 0, 0, S.cab, S.cab]);
    a.linha(13, [undefined, undefined, undefined, undefined, 'Juros ao mês', 0.08], [0, 0, 0, 0, S.normal, S.inP]);
    a.linha(14, [undefined, undefined, undefined, undefined, 'Meses sem pagar', 6], [0, 0, 0, 0, S.normal, S.inI]);
    a.linha(15, [undefined, undefined, undefined, undefined, 'Deve no fim (R$)', F('B3*(1+F13)^F14', P * Math.pow(1.08, 6))], [0, 0, 0, 0, S.b, S.R]);
    abas.push(a);

    // ---------- Reserva (Aula 05) ----------
    a = aba('Reserva', [44, 16]);
    a.put('A1', 'Reserva de capital de giro (Aula 05)', S.tit);
    var meta = 3250, dep = 500, tx = 0.006, saldos = [], s = 0;
    a.linha(3, ['Meta da reserva (R$)', meta], [S.normal, S.inR]);
    a.linha(4, ['Depósito no fim de cada mês (R$)', dep], [S.normal, S.inR]);
    a.linha(5, ['Rendimento ao mês (exemplo, antes de impostos)', tx], [S.normal, S.inP]);
    for (k = 1; k <= 120; k++) { s = (k === 1 ? 0 : Math.round(s * (1 + tx) * 100) / 100) + dep; saldos.push(r2(s)); }
    var mes = saldos.filter(function (x) { return x < meta; }).length + 1;
    a.linha(6, ['Mês em que chega na meta', F('IF(B3<=0,0,IF(COUNTIF(B10:B129,">="&B3)=0,"mais de 120 meses",COUNTIF(B10:B129,"<"&B3)+1))', mes)], [S.b, S.I]);
    a.linha(7, ['Saldo nesse mês (R$)', F('IF(ISNUMBER(B6),IF(B6=0,0,INDEX(B10:B129,B6)),0)', saldos[mes - 1])], [S.b, S.R]);
    a.linha(9, ['Mês', 'Saldo (R$)'], S.cab);
    for (k = 1; k <= 120; k++) { r = 9 + k; a.linha(r, [k, k === 1 ? F('$B$4', dep) : F('ROUND(B' + (r - 1) + '*(1+$B$5),2)+$B$4', saldos[k - 1])], [S.I, S.R]); }
    abas.push(a);

    // ---------- Expositor (Aula 05) ----------
    a = aba('Expositor', [16, 16, 14, 18, 18, 16, 20]);
    a.put('A1', 'Expositor de bebidas em três cenários (Aula 05) · exemplo fictício', S.tit);
    a.linha(3, ['Preço à vista (R$)', undefined, undefined, 5400], [S.normal, 0, 0, S.inR]);
    a.linha(4, ['Energia a mais por mês (R$)', undefined, undefined, 150], [S.normal, 0, 0, S.inR]);
    a.linha(5, ['Margem de contribuição (%)', undefined, undefined, F("'Orçamento'!B3", mcPct)], [S.normal, 0, 0, S.P]);
    a.linha(6, ['Parcela do empréstimo (R$)', undefined, undefined, F("'Juros e CET'!B14", parc)], [S.normal, 0, 0, S.R]);
    a.linha(7, ['Parcela da loja (R$)', undefined, undefined, F("'Juros e CET'!F4", 600)], [S.normal, 0, 0, S.R]);
    a.linha(9, ['Cenário', 'Vendas a mais por mês', 'MC extra', 'Sobra por mês sem parcela', 'Com o empréstimo', 'Com a loja', 'Meses para o retorno (à vista)'], S.cab);
    [['Pessimista', 1000], ['Base', 2000], ['Otimista', 3000]].forEach(function (c, k) {
      var r = 10 + k, mc = c[1] * mcPct, sob = mc - 150;
      a.linha(r, [c[0], c[1], F('B' + r + '*$D$5', mc), F('C' + r + '-$D$4', sob), F('D' + r + '-$D$6', sob - parc), F('D' + r + '-$D$7', sob - 600),
        F('IF(D' + r + '>0,$D$3/D' + r + ',"não se paga")', sob > 0 ? 5400 / sob : 'não se paga')], [S.normal, S.inR, S.R, S.R, S.R, S.R, S.N2]);
    });
    a.put('A14', 'Sobra negativa = o caixa piora todo mês enquanto paga. Pedir o expositor em comodato à distribuidora também é uma opção: depende do fornecedor.', S.nota);
    abas.push(a);

    // ---------- Split payment (Aula 05) · hipótese de ensino ----------
    a = aba('Split payment', [70, 16]);
    a.put('A1', 'Split payment no caixa (Aula 05) · hipótese de ensino', S.tit);
    var spV = 15000, spA = 0.1, spP = 0, spD = 35, spImp = r2(spV * spA), spCg = r2(spImp * (spD - spP) / 30);
    a.linha(3, ['Vendas do mês (R$)', spV], [S.normal, S.inR]);
    a.linha(4, ['Imposto retido na venda (hipótese de ensino, não é a alíquota real)', spA], [S.normal, S.inP]);
    a.linha(5, ['Prazo para receber (dias)', spP], [S.normal, S.inI]);
    a.linha(6, ['Dias da venda até o imposto de hoje (venda média no dia 15; imposto no dia 20 do mês seguinte)', spD], [S.normal, S.inI]);
    a.linha(7, ['Falta de capital de giro da Aula 02 (R$)', 3250], [S.normal, S.inR]);
    a.linha(9, ['Imposto do mês (R$)', F('ROUND(B3*B4,2)', spImp)], [S.b, S.R]);
    a.linha(10, ['Cai na conta no mês com o split (R$)', F('B3-B9', spV - spImp)], [S.b, S.R]);
    a.linha(11, ['Folga de hoje (dias)', F('B6-B5', spD - spP)], [S.b, S.I]);
    a.linha(12, ['Capital de giro a mais (R$; negativo = alívio)', F('ROUND(B9*B11/30,2)', spCg)], [S.b, S.R]);
    a.linha(13, ['Necessidade de capital de giro com o split (R$)', F('B7+B12', 3250 + spCg)], [S.b, S.R]);
    a.put('A15', 'O imposto total não muda: muda a data. O valor retido de verdade vai depender da alíquota, dos créditos das compras e do procedimento escolhido. Confira com o contador. Fontes: LC 214/2025, arts. 31 a 35; Res. CGIBS 6/2026, art. 33.', S.nota);
    abas.push(a);

    // ---------- Plano de ação (modelo em branco: nenhum dado pessoal) ----------
    a = aba('Plano de ação', [30, 40, 18, 18]);
    a.put('A1', 'Meu plano de ação (modelo)', S.tit);
    ['Meta: o quê', 'Quanto', 'Até quando', 'Como medir'].forEach(function (t, k) { a.linha(3 + k, [t, null], [S.b, S.inT]); });
    a.linha(8, ['Ação', 'O quê', 'Quando', 'Quanto custa (R$)'], S.cab);
    [1, 2, 3].forEach(function (k) { a.linha(8 + k, [k, null, null, null], [S.I, S.inT, S.inT, S.inR]); });
    a.linha(13, ['Indicador para acompanhar', null], [S.b, S.inT]);
    a.linha(14, ['Dia da revisão', null], [S.b, S.inT]);
    a.put('A16', 'Exemplo de meta bem escrita: juntar R$ 3.250 de reserva até julho de 2027, guardando R$ 500 todo dia 5 e conferindo o saldo toda segunda.', S.nota);
    abas.push(a);
    return abas;
  }

  // ================= XML =================
  function refRC(ref) { var m = /^([A-Z]+)(\d+)$/.exec(ref), c = 0; for (var k = 0; k < m[1].length; k++) c = c * 26 + (m[1].charCodeAt(k) - 64); return { r: +m[2], c: c }; }
  function xmlAba(a) {
    var linhas = {};
    Object.keys(a.celulas).forEach(function (ref) { var p = refRC(ref); (linhas[p.r] = linhas[p.r] || []).push({ ref: ref, c: p.c, cel: a.celulas[ref] }); });
    var corpo = Object.keys(linhas).map(Number).sort(function (x, y) { return x - y; }).map(function (r) {
      return '<row r="' + r + '">' + linhas[r].sort(function (x, y) { return x.c - y.c; }).map(function (o) {
        var v = o.cel.v, s = o.cel.s ? ' s="' + o.cel.s + '"' : '';
        if (v === null || v === undefined || v === '') return '<c r="' + o.ref + '"' + s + '/>';
        if (typeof v === 'number') return '<c r="' + o.ref + '"' + s + '><v>' + v + '</v></c>';
        if (typeof v === 'object') {
          if (typeof v.v === 'string') return '<c r="' + o.ref + '"' + s + ' t="str"><f>' + esc(v.f) + '</f><v>' + esc(v.v) + '</v></c>';
          return '<c r="' + o.ref + '"' + s + '><f>' + esc(v.f) + '</f><v>' + v.v + '</v></c>';
        }
        return '<c r="' + o.ref + '"' + s + ' t="inlineStr"><is><t xml:space="preserve">' + esc(v) + '</t></is></c>';
      }).join('') + '</row>';
    }).join('');
    var cols = '<cols>' + a.larguras.map(function (w, k) { return '<col min="' + (k + 1) + '" max="' + (k + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<sheetViews><sheetView workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/>' + cols + '<sheetData>' + corpo + '</sheetData></worksheet>';
  }
  var ESTILOS = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<numFmts count="4"><numFmt numFmtId="164" formatCode="&quot;R$&quot; #,##0.00;[Red]\\-&quot;R$&quot; #,##0.00"/><numFmt numFmtId="165" formatCode="0.00%"/><numFmt numFmtId="166" formatCode="dd/mm/yyyy"/><numFmt numFmtId="167" formatCode="0.00"/></numFmts>' +
    '<fonts count="5"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font>' +
    '<font><b/><sz val="14"/><color rgb="FF4A609D"/><name val="Calibri"/><family val="2"/></font><font><i/><sz val="10"/><color rgb="FF5E6472"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><name val="Calibri"/><family val="2"/></font></fonts>' +
    '<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FF4A609D"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFAF6D9"/><bgColor indexed="64"/></patternFill></fill></fills>' +
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFC9CFDC"/></left><right style="thin"><color rgb="FFC9CFDC"/></right><top style="thin"><color rgb="FFC9CFDC"/></top><bottom style="thin"><color rgb="FFC9CFDC"/></bottom><diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="15">' +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +                                              // 0 normal
    '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>' +   // 1 cabeçalho
    '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +                                 // 2 título
    '<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +                                 // 3 nota
    '<xf numFmtId="164" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1"/>' + // 4 entrada R$
    '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>' +       // 5 R$
    '<xf numFmtId="165" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1"/>' + // 6 entrada %
    '<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>' +       // 7 %
    '<xf numFmtId="166" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1"/>' + // 8 entrada data
    '<xf numFmtId="166" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>' +       // 9 data
    '<xf numFmtId="1" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1"/>' +   // 10 entrada inteiro
    '<xf numFmtId="167" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>' +       // 11 0,00
    '<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1"/>' +                 // 12 entrada texto
    '<xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +                                 // 13 negrito
    '<xf numFmtId="1" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +                         // 14 inteiro
    '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

  function gerarXlsx() {
    var abas = montarAbas(), n = abas.length, arq = [];
    arq.push({ nome: '[Content_Types].xml', texto: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      abas.map(function (_, k) { return '<Override PartName="/xl/worksheets/sheet' + (k + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' });
    arq.push({ nome: '_rels/.rels', texto: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' });
    arq.push({ nome: 'xl/workbook.xml', texto: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<bookViews><workbookView activeTab="0"/></bookViews><sheets>' + abas.map(function (a, k) { return '<sheet name="' + esc(a.nome) + '" sheetId="' + (k + 1) + '" r:id="rId' + (k + 1) + '"/>'; }).join('') +
      '</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>' });
    arq.push({ nome: 'xl/_rels/workbook.xml.rels', texto: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      abas.map(function (_, k) { return '<Relationship Id="rId' + (k + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (k + 1) + '.xml"/>'; }).join('') +
      '<Relationship Id="rId' + (n + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' });
    arq.push({ nome: 'xl/styles.xml', texto: ESTILOS });
    abas.forEach(function (a, k) { arq.push({ nome: 'xl/worksheets/sheet' + (k + 1) + '.xml', texto: xmlAba(a) }); });
    return zip(arq);
  }

  // ================= página "Meu caderno" (imprimir ou salvar PDF) =================
  // Aula 02: estrutura real de aula-02.html (st.q1/q2/q3 = {n: alternativa}; st.dec = {acao, ind}).
  var A02 = {
    quizzes: [['q1', 'Atividade 1 · caixa × competência e datas', [0, 0, 1]], ['q2', 'Atividade 2 · ciclo financeiro e NCG', [0, 0, 0]], ['q3', 'Atividade 4 · avaliação final', [0, 0, 0]]],
    acao: { ant: 'Antecipar a maquininha (custo R$ 150, hipótese)', nego: 'Pedir ao Rio Negro para vencer no dia 26', nada: 'Esperar e ver o que acontece' },
    ind: { menor: 'Menor saldo previsto dos próximos 15 dias', vendas: 'Total vendido no mês', atraso: 'Dias de atraso dos clientes que compram a prazo' }
  };
  var NOMES = { a3q1: 'Atividade 1', a3q2: 'Atividade 2', a3aval: 'Avaliação final', a4q1: 'Atividade 1', a4q2: 'Atividade 2', a4aval: 'Avaliação final', a4dec: 'Decisão do Mercadinho' };
  var IGNORAR = /^(slide|slideId|tema|sim|sims|v|versao)$/;

  function aula02(st) {
    var linhas = [];
    A02.quizzes.forEach(function (q) {
      var r = st[q[0]]; if (!r || typeof r !== 'object') return;
      var resp = q[2].filter(function (_, n) { return r[n] !== undefined; }).length, cert = q[2].filter(function (c, n) { return r[n] === c; }).length;
      if (resp) linhas.push('<li>' + esc(q[1]) + ': <b>' + cert + ' de ' + q[2].length + '</b> certas' + (resp < q[2].length ? ' (' + resp + (resp === 1 ? ' respondida)' : ' respondidas)') : '') + '</li>');
    });
    if (st.dec && (st.dec.acao || st.dec.ind)) linhas.push('<li>Decisão (Mercadinho atrasou): ' + esc(A02.acao[st.dec.acao] || '—') + ' · indicador: ' + esc(A02.ind[st.dec.ind] || '—') + '</li>');
    return linhas;
  }
  // Aulas 03 e 04: a estrutura é das outras aulas; lê de forma genérica (respostas e textos), sem inventar acertos.
  function generica(st) {
    var linhas = [];
    Object.keys(st).forEach(function (k) {
      if (IGNORAR.test(k)) return;
      var v = st[k], nome = NOMES[k] || k;
      if (typeof v === 'string' || typeof v === 'number') { if (String(v).trim()) linhas.push('<li>' + esc(nome) + ': ' + esc(String(v).slice(0, 300)) + '</li>'); return; }
      if (!v || typeof v !== 'object') return;
      var r = v.r && typeof v.r === 'object' ? v.r : v, chaves = Object.keys(r);
      var numericas = chaves.filter(function (c) { return /^\d+$/.test(c); });
      if (numericas.length) {
        var certas = numericas.filter(function (c) { return r[c] && typeof r[c] === 'object' && (r[c].certa === true || r[c].ok === true); }).length;
        linhas.push('<li>' + esc(nome) + ': ' + numericas.length + ' ' + (numericas.length === 1 ? 'questão respondida' : 'questões respondidas') + (certas ? ' (' + certas + ' certas)' : '') + '</li>');
        return;
      }
      var textos = chaves.filter(function (c) { return typeof r[c] === 'string' && r[c].trim(); }).map(function (c) { return c + ': ' + r[c].slice(0, 200); });
      if (textos.length) linhas.push('<li>' + esc(nome) + ' · ' + esc(textos.join(' · ')) + '</li>');
    });
    return linhas;
  }
  function blocoAula(titulo, st, leitor) {
    var corpo;
    if (!st) corpo = '<p class="cad-vazio">Nada salvo neste aparelho para esta aula.</p>';
    else { var l = leitor(st); corpo = l.length ? '<ul>' + l.join('') + '</ul>' : '<p class="cad-vazio">Aula aberta neste aparelho, mas sem atividades respondidas.</p>'; }
    return '<section class="cad-sec"><h2>' + esc(titulo) + '</h2>' + corpo + '</section>';
  }

  // dados = {logado, data, a02, a03, a04 (objetos salvos ou null), a05: {quizzes:[{titulo,total,primeira,respondidas}], dec:{escolha,ind,mudaria,fb}, plano:{...}, sims:[[rótulo, texto]]}, flash:[[frente, verso]]}
  function montarHTML(d) {
    var h = '<div class="cad-folha"><header class="cad-top"><img src="logo-lotus.png" alt="Instituto Lótus"><div><h1>Meu caderno · GES2</h1>' +
      '<p>Gestão Financeira para Pequenos Negócios · ' + (Array.isArray(d.atividades) ? 'Aulas 1 a 5 · gerado em ' + esc(d.data) : 'Aulas 02 a 05 · gerado em ' + esc(d.data) + ' com o que está salvo neste aparelho') + '</p></div></header>' +
      '<p class="cad-nome">Nome: ______________________________________________ &nbsp; Turma: ____________</p>';
    if (Array.isArray(d.atividades)) {
      // site único (desde 16/12/2026): notas das atividades vêm do registro do aluno no servidor
      if (!d.logado) h += '<p class="cad-aviso">Você não entrou com o seu ID neste aparelho: aparecem só os simuladores que você usou nesta aba.</p>';
      var porAula = {};
      d.atividades.forEach(function (x) { (porAula[x.aula] = porAula[x.aula] || []).push(x); });
      var aulas = Object.keys(porAula).map(Number).sort(function (x, y) { return x - y; });
      h += '<section class="cad-sec"><h2>Minhas atividades no curso</h2>' + (aulas.length ? '<ul>' + aulas.map(function (n) {
        return '<li><b>Aula ' + n + ':</b> ' + porAula[n].map(function (x) { return esc(x.titulo) + ' (' + esc(x.nota) + ' de ' + esc(x.total) + ')'; }).join(' · ') + '</li>';
      }).join('') + '</ul>' : '<p class="cad-vazio">Nenhuma atividade enviada encontrada.</p>') + '</section>';
    } else {
      if (!d.logado) h += '<p class="cad-aviso">Sem login da Aula 01 neste aparelho: aparece só o que você fez nesta aba, na Aula 05.</p>';
      h += blocoAula('Aula 02 · Fluxo de caixa', d.a02, aula02);
      h += blocoAula('Aula 03 · Custos e preços', d.a03, generica);
      h += blocoAula('Aula 04 · Saúde financeira', d.a04, generica);
    }
    var a = d.a05 || {}, l = [];
    (a.quizzes || []).forEach(function (q) { if (q.respondidas) l.push('<li>' + esc(q.titulo) + ': <b>' + q.primeira + ' de ' + q.total + '</b> certas de primeira' + (q.respondidas < q.total ? ' (' + q.respondidas + (q.respondidas === 1 ? ' respondida)' : ' respondidas)') : '') + '</li>'); });
    if (a.dec && a.dec.escolha) l.push('<li>Decisão do expositor: <b>' + esc(a.dec.escolha) + '</b>' + (a.dec.ind ? ' · indicador: ' + esc(a.dec.ind) : '') + (a.dec.mudaria ? ' · eu mudaria de ideia se ' + esc(a.dec.mudaria) : '') + '</li>');
    (a.sims || []).forEach(function (s) { l.push('<li>' + esc(s[0]) + ': ' + esc(s[1]) + '</li>'); });
    var novo = Array.isArray(d.atividades);
    h += '<section class="cad-sec"><h2>' + (novo ? 'Aula 5 · minha decisão e os meus simuladores' : 'Aula 05 · Planejamento') + '</h2>' + (l.length ? '<ul>' + l.join('') + '</ul>' : '<p class="cad-vazio">' + (novo ? 'Nenhuma decisão ou simulador nesta aba.' : 'Nenhuma atividade respondida ainda.') + '</p>') + '</section>';
    var p = a.plano || {};
    function c(x) { return x && String(x).trim() ? esc(x) : '<span class="cad-linha"></span>'; }
    h += '<section class="cad-sec cad-plano"><h2>Meu plano de ação</h2><table><tr><th>Meta: o quê</th><td>' + c(p.oque) + '</td></tr><tr><th>Quanto</th><td>' + c(p.quanto) + '</td></tr>' +
      '<tr><th>Até quando</th><td>' + c(p.ate) + '</td></tr><tr><th>Como medir</th><td>' + c(p.medir) + '</td></tr></table>' +
      '<table><tr><th>Ação</th><th>O quê</th><th>Quando</th><th>Quanto custa</th></tr>' + [1, 2, 3].map(function (k) { return '<tr><td>' + k + '</td><td>' + c(p['a' + k]) + '</td><td>' + c(p['q' + k]) + '</td><td>' + c(p['c' + k]) + '</td></tr>'; }).join('') + '</table>' +
      '<table><tr><th>Indicador para acompanhar</th><td>' + c(p.ind) + '</td></tr><tr><th>Dia da revisão</th><td>' + c(p.rev) + '</td></tr></table></section>';
    h += '<section class="cad-sec"><h2>Resumo do curso</h2><table class="cad-flash">' + (d.flash || []).map(function (f) { return '<tr><th>' + esc(f[0]) + '</th><td>' + esc(f[1]) + '</td></tr>'; }).join('') + '</table></section>';
    h += '<p class="cad-rod">Comércio Nova Olinda é uma empresa fictícia; os números do caso são de ensino. Este caderno foi montado neste aparelho' + (Array.isArray(d.atividades) ? ', com as suas respostas guardadas no curso. ' : ' e nada foi enviado pela internet. ') +
      'Planilha com as fórmulas do curso: botão "Baixar a planilha do caderno" ' + (Array.isArray(d.atividades) ? 'no slide "Meu caderno" da Aula 5' : 'no último slide da Aula 05') + '.</p></div>';
    return h;
  }

  var api = { gerarXlsx: gerarXlsx, montarHTML: montarHTML, montarAbas: montarAbas, crc32: crc32, esc: esc, brl: brl, NOME_ARQUIVO: 'caderno-ges2.xlsx' };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Caderno = api;
})(typeof window !== 'undefined' ? window : this);
