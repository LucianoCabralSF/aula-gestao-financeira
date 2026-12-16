// Teste estático da Aula 05: cálculos (números do gabarito), estrutura da página, versão liberada,
// segurança/privacidade e a planilha .xlsx do caderno (zip íntegro, fórmulas, valores, sem dado pessoal).
// Uso: node testes/teste-aula05.mjs   (sai com código 1 se algo falhar)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const A = require('../aula-05-calculos.js');
const K = require('../aula-05-caderno.js');
const idx = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const redir = readFileSync(new URL('../aula-05.html', import.meta.url), 'utf8');
// a Aula 5 no index.html: o trecho do DECK e o JavaScript da Aula 5
const html = idx.slice(idx.indexOf('AULA 5 · PLANEJAMENTO'), idx.indexOf("id:'a5-fim'")) + idx.slice(idx.indexOf('// =============== AULA 5 · ATIVIDADES'), idx.indexOf('// =============== SIMULAÇÕES DOS SLIDES'));
let ok = 0, falhas = 0;
function t(nome, atual, esperado) {
  const bom = JSON.stringify(atual) === JSON.stringify(esperado);
  if (bom) ok++; else { falhas++; console.log('FALHOU:', nome, 'atual=', JSON.stringify(atual), 'esperado=', JSON.stringify(esperado)); }
}
const r2 = (x) => Math.round(x * 100) / 100;

// ===== 1. Orçamento e cenários (gabarito 4.1)
const cen = A.cenarios(12000, 15000, 18000, 16000);
t('pessimista 12.000 → 690', cen.pess.lucro, 690);
t('base 15.000 → 1.725 (MC 5.175)', [cen.base.mc, cen.base.lucro], [5175, 1725]);
t('otimista 18.000 → 2.760', cen.otim.lucro, 2760);
t('meta 16.000 → 2.070; falta 1.000 de vendas e 345 de lucro', [cen.meta.lucro, cen.faltaVendas, cen.faltaLucro], [2070, 1000, 345]);
t('realizado 14.200 → 1.449', A.resultado(14200).lucro, 1449);
t('desvio −276 (800 × 0,345)', [A.desvio(15000, 14200).lucro, A.desvio(15000, 14200).vendas], [-276, -800]);
t('cada 1.000 a mais → 345', r2(A.resultado(16000).lucro - A.resultado(15000).lucro), 345);
t('PE: vendas 10.000 → lucro 0', A.resultado(10000).lucro, 0);
t('abaixo do PE (8.000) → prejuízo 690', A.cenarios(8000, 15000, 18000, 16000).abaixoPE, ['pess']);
t('ordem trocada', A.cenarios(20000, 15000, 18000, 16000).ordemTrocada, true);
t('campo vazio', A.cenarios(NaN, 15000, 18000, 16000).vazio, ['pess']);

// ===== 2. Juros, Price e CET (gabarito 4.2 e 4.3)
const j = A.juros(6000, 0.03, 12);
t('juros simples 2.160 (montante 8.160)', [j.simples, j.montanteSimples], [2160, 8160]);
t('compostos: montante 8.554,57; juros 2.554,57', [j.montante, j.compostos], [8554.57, 2554.57]);
t('3% a.m. = 42,58% a.a.', r2(j.taxaAno * 100), 42.58);
const pr = A.price(6000, 0.03, 12);
t('Price: 602,77 · 7.233,24 · 1.233,24', [pr.parcela, pr.total, pr.juros], [602.77, 7233.24, 1233.24]);
const ce = A.cet(6000, 0.03, 12, 300);
t('CET 58,29% a.a.; cai 5.700', [ce.cetPct, ce.liberado], [58.29, 5700]);
t('dias das parcelas (01/02/2027 → 01/02/2028)', ce.dias, [28, 59, 89, 120, 150, 181, 212, 242, 273, 303, 334, 365]);
t('CET > taxa anual dos juros', ce.cetAno > j.taxaAno, true);
t('taxa 0: parcela = valor ÷ n; juros 0; CET só dos custos (> 0)', [A.cet(6000, 0, 12, 300).parcela, A.cet(6000, 0, 12, 300).juros, A.cet(6000, 0, 12, 300).cetPct > 0], [500, 0, true]);
t('taxa 0 e sem custos: CET 0', A.cet(6000, 0, 12, 0).cetPct, 0);
t('custos >= valor: aviso', A.cet(6000, 0.03, 12, 6000).aviso, 'custos');
t('1 parcela: 6.180 e CET calculado', [A.cet(6000, 0.03, 1, 300).parcela, A.cet(6000, 0.03, 1, 300).dias], [6180, [28]]);
t('60 parcelas: 216,80', A.cet(6000, 0.03, 60, 300).parcela, 216.8);

// ===== 3. "Sem juros", cheque especial, reserva (gabarito 4.4, 4.4b e 4.5)
const em = A.embutidos(600, 10, 5400);
t('10 × 600 ou 5.400: 1,96% a.m.; 26,27% a.a.; 600 a mais', [r2(em.mes * 100), r2(em.ano * 100), em.aMais], [1.96, 26.27, 600]);
t('sem juros de verdade (10 × 540 = 5.400): 0%', A.embutidos(540, 10, 5400).mes, 0);
t('cheque especial 6.000 × 1,08⁶ = 9.521,25', A.juros(6000, 0.08, 6).montante, 9521.25);
const res = A.reserva(500, 0.006, 3250);
t('reserva 500 a 0,6%: 7º mês, 3.563,63 (6º: 3.045,36)', [res.mes, res.saldo, res.saldoAnterior], [7, 3563.63, 3045.36]);
t('reserva sem rendimento: 7º mês, 3.500', [A.reserva(500, 0, 3250).mes, A.reserva(500, 0, 3250).saldo], [7, 3500]);
t('reserva a 1%: 7º mês, 3.606,77', A.reserva(500, 0.01, 3250).saldo, 3606.77);
t('reserva depósito 0: nunca', A.reserva(0, 0.006, 3250).nunca, true);
t('reserva meta 0: já chegou', A.reserva(500, 0.006, 0).jaChegou, true);
t('juntar 600 a 0,6% para 5.400: 9 meses (8º: 4.902,02; 9º: 5.531,43)', [A.reserva(600, 0.006, 5400).mes, A.saldoReserva(600, 0.006, 8), A.saldoReserva(600, 0.006, 9)], [9, 4902.02, 5531.43]);

// ===== 4. Expositor (gabarito 4.6)
const ex = (v, f) => A.expositor(v, f);
t('pessimista: MC 345, sobra 195, empréstimo −407,77, loja −405', [ex(1000, 'emprestimo').mcExtra, ex(1000, 'emprestimo').sobraSemParcela, ex(1000, 'emprestimo').sobraComParcela, ex(1000, 'loja').sobraComParcela], [345, 195, -407.77, -405]);
t('base: MC 690, sobra 540, empréstimo −62,77, loja −60', [ex(2000, 'emprestimo').mcExtra, ex(2000, 'emprestimo').sobraSemParcela, ex(2000, 'emprestimo').sobraComParcela, ex(2000, 'loja').sobraComParcela], [690, 540, -62.77, -60]);
t('otimista: empréstimo +282,23, loja +285', [ex(3000, 'emprestimo').sobraComParcela, ex(3000, 'loja').sobraComParcela], [282.23, 285]);
t('retorno à vista 27,7 / 10,0 / 6,1 meses', [ex(1000, 'avista').retorno, ex(2000, 'avista').retorno, ex(3000, 'avista').retorno], [27.7, 10, 6.1]);
t('retorno pelo preço cheio (loja, 6.000): 11,1 meses', ex(2000, 'loja').retorno, 11.1);
t('retorno com o empréstimo (7.233,24 ÷ 540): 13,4 meses', ex(2000, 'emprestimo').retorno, 13.4);
t('à vista: juntar 9 meses', ex(2000, 'avista').juntar.mes, 9);
t('sobra <= 0: não se paga', [ex(400, 'loja').sePaga, ex(400, 'loja').retorno], [false, null]);

// ===== 4b. Split payment (gabarito 4.7) · hipótese de ensino: 10% retido; imposto hoje no dia 20 do mês seguinte (35 dias)
const sp = A.split(15000, 0.10, 0);
t('split: 15.000 a 10%, na hora → imposto 1.500, entra 13.500', [sp.imposto, sp.liquido, sp.folga], [1500, 13500, 35]);
t('split: capital de giro a mais 1.750 (1.500 × 35 ÷ 30); falta 3.250 → 5.000', [sp.cgMais, sp.faltaComSplit], [1750, 5000]);
t('split: prazo 30 dias → +250 (folga 5)', [A.split(15000, 0.10, 30).cgMais, A.split(15000, 0.10, 30).faltaComSplit], [250, 3500]);
t('split: prazo 35 → nada muda na média', [A.split(15000, 0.10, 35).cgMais, A.split(15000, 0.10, 35).nada], [0, true]);
t('split: prazo 60 → alívio −1.250 (paga 25 dias antes de receber)', [A.split(15000, 0.10, 60).cgMais, A.split(15000, 0.10, 60).folga], [-1250, -25]);
t('split: alíquota 0 → nada', [A.split(15000, 0, 0).imposto, A.split(15000, 0, 0).cgMais, A.split(15000, 0, 0).nada], [0, 0, true]);
t('split: vendas 0 → nada', [A.split(0, 0.1, 0).imposto, A.split(0, 0.1, 0).liquido, A.split(0, 0.1, 0).nada], [0, 0, true]);
t('split: centavos (12.345,67 a 26,5%, 7 dias)', [A.split(12345.67, 0.265, 7).imposto, A.split(12345.67, 0.265, 7).liquido, A.split(12345.67, 0.265, 7).cgMais], [3271.6, 9074.07, 3053.49]);
t('split: limites (vendas > 1 bi, alíquota > 50%, prazo > 180, prazo quebrado, negativos, NaN)',
  [A.split(2e9, 0.1, 0).erro, A.split(15000, 0.51, 0).erro, A.split(15000, 0.1, 181).erro, A.split(15000, 0.1, 2.5).erro, A.split(-1, 0.1, 0).erro, A.split(15000, -0.1, 0).erro, A.split(NaN, 0.1, 0).erro, A.split(15000, 0.1, NaN).erro],
  ['vendas', 'aliq', 'prazo', 'prazo', 'vendas', 'aliq', 'vendas', 'prazo']);
t('split: R$ 1 bilhão a 50%, 180 dias (sem estouro)', [A.split(1e9, 0.5, 180).imposto, A.split(1e9, 0.5, 180).cgMais], [5e8, -2416666666.67]);

// ===== 5. Estrutura: desde 16/12/2026 a Aula 05 vive dentro do index.html (site único); aula-05.html só redireciona
const deck = [...idx.matchAll(/\{b:'(?:Aula 5|A5·\d)',t:'(\w+)',id:'([\w-]+)'(.*)/g)].map((m) => ({ t: m[1], id: m[2], soProf: /soProf:1/.test(m[3]) || m[1] === 'din' }));
const bloco = (id) => { const i = idx.indexOf("id:'" + id + "'"), j = idx.indexOf('\n{b:', i); return idx.slice(i, j < 0 ? idx.indexOf('\n];', i) : j); };
t('36 slides da Aula 5 na versão do professor', deck.length, 36);
t('atividades com QR na ordem', deck.filter((s) => s.t === 'atv').map((s) => s.id), ['a5cred', 'a5giro', 'a5dec', 'a5plano', 'a5aval']);
t('só do professor: acesso, dinâmica 1, intervalo, dinâmica 2', deck.filter((s) => s.soProf).map((s) => s.id), ['a5-acesso', 'a5-din1', 'a5-intervalo', 'a5-din2']);
t('versão de estudo: 27 slides', deck.filter((s) => !s.soProf && s.t !== 'atv').length, 27);
t('seções das atividades existem', ['a5cred', 'a5giro', 'a5dec', 'a5plano', 'a5aval'].every((id) => idx.includes('<section class="atv" id="' + id + '">')), true);
t('aula-05.html redireciona para #a5', /location\.replace\('index\.html'\+location\.search\+'#'\+alvo\)/.test(redir) && /'a5'/.test(redir), true);
t('scripts da Aula 5 (cálculos e caderno) carregados', idx.includes('<script src="aula-05-calculos.js"></script>') && idx.includes('<script src="aula-05-caderno.js"></script>'), true);
t('cronômetros só em slides do professor', deck.filter((s) => /data-tm="go"/.test(bloco(s.id))).map((s) => s.id), ['a5-din1', 'a5-din2']);
t('feedback em todas as alternativas dos quizzes', [...html.slice(html.indexOf("quizAtv('a5cred'"), html.indexOf('var E5_ESC')).matchAll(/\['([^']+)','([^']*)'\]/g)].every((m) => m[2].length > 10), true);
t('alternativa certa varia de posição', (html.slice(html.indexOf("quizAtv('a5cred'"), html.indexOf('var E5_ESC')).match(/,c:(\d),o:\[/g) || []).map((s) => s[3]).join(''), '12021021201');
t('imagens com alt', [...idx.matchAll(/<img [^>]*>/g)].every((m) => /alt="/.test(m[0])), true);
t('selo "exemplo fictício" nos slides de crédito, reserva e expositor', ['a5-juros', 'a5-cet', 'a5-credsim', 'a5-din1', 'a5-reserva', 'a5-expo'].every((id) => bloco(id).includes('exemplo fictício')), true);
t('split: slide cita LC 214/2025, Res. CGIBS 6/2026, o DAS do Simples e o contador; data da situação', ['LC 214/2025', 'Res. CGIBS 6/2026', 'DAS', 'contador', '15/12/2026'].every((x) => bloco('a5-split').includes(x)), true);
t('split: simulador rotulado como hipótese (não é alíquota real) e manda conferir com o contador', bloco('a5-splitsim').includes('hipótese') && bloco('a5-splitsim').includes('não a alíquota real') && bloco('a5-splitsim').includes('contador'), true);
t('split: nenhuma data inventada de obrigatoriedade', /obrigat[óo]ri[oa] (a partir|desde|em) |a partir de (janeiro|julho|\d)/i.test(bloco('a5-split') + bloco('a5-splitsim')), false);
t('flashcards: 13 cartões, com split payment', (bloco('a5-flash').match(/\['/g) || []).length === 13 && bloco('a5-flash').includes('<b>split payment</b>'), true);
t('sem alíquota de IOF ou de IR', /IOF (de )?\d+([,.]\d+)?\s?%|\d+([,.]\d+)?\s?% de IOF|imposto de renda de \d/i.test(html), false);
t('CET cita a Res. CMN 4.881/2020; poupança cita a Lei 8.177/1991', html.includes('4.881/2020') && html.includes('Lei 8.177/1991'), true);
t('frase do contador sobre pró-labore e INSS', html.includes('o valor do pró-labore e o INSS são definidos com o contador'), true);
t('gancho do pró-labore de janeiro: −815', html.includes('−R$ 815'), true);
t('cheque especial da dinâmica 1 igual ao gabarito (9.521,25)', bloco('a5-cred-cor').includes('9.521,25'), true);
t('encerramento do curso no fim (caderno + fim)', deck.slice(-2).map((s) => s.id), ['a5-caderno', 'a5-fim']);
t('plano de ação não vai ao telão (sem painel parcial)', /PAINEL\.a5plano/.test(idx), false);
t('sem e-mail, CPF ou telefone na Aula 5 e no caderno', /[\w.]+@[\w-]+\.\w+|\d{3}\.\d{3}\.\d{3}-\d{2}|\(\d{2}\)\s?\d{4,5}-\d{4}/.test(html + readFileSync(new URL('../aula-05-caderno.js', import.meta.url), 'utf8')), false);
// gancho do pró-labore: agenda de janeiro da Aula 02 com −1.500 no dia 5
{ let s = 5500; const ag = [[5, -3200 - 1500], [7, 3000], [10, -1200], [12, -450], [20, -965], [25, -2000]]; let menor = Infinity, dia = 0;
  ag.forEach(([d, v]) => { s += v; if (s < menor) { menor = s; dia = d; } }); t('pró-labore de janeiro no dia 5: dia 25 fica em −815', [menor, dia], [-815, 25]); }

// ===== 6. Planilha do caderno (.xlsx feita à mão)
const bytes = K.gerarXlsx();
const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
let eocd = bytes.length - 22; t('zip: fim do diretório central', dv.getUint32(eocd, true), 0x06054b50);
const n = dv.getUint16(eocd + 10, true), cdOff = dv.getUint32(eocd + 16, true), dec = new TextDecoder();
const arquivos = {}; let p = cdOff, crcOk = true;
for (let k = 0; k < n; k++) {
  const crc = dv.getUint32(p + 16, true), tam = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), off = dv.getUint32(p + 42, true);
  const nome = dec.decode(bytes.subarray(p + 46, p + 46 + nl)), lnl = dv.getUint16(off + 26, true), dados = bytes.subarray(off + 30 + lnl, off + 30 + lnl + tam);
  if (K.crc32(dados) !== crc) crcOk = false; arquivos[nome] = dec.decode(dados); p += 46 + nl;
}
t('zip: CRC de todos os arquivos confere', crcOk, true);
t('xlsx: partes obrigatórias', ['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/styles.xml'].every((f) => f in arquivos), true);
t('xlsx: 12 abas', Object.keys(arquivos).filter((f) => /^xl\/worksheets\/sheet\d+\.xml$/.test(f)).length, 12);
t('xlsx: recalcula ao abrir', /fullCalcOnLoad="1"/.test(arquivos['xl/workbook.xml']), true);
const tudo = Object.values(arquivos).join('');
const formulas = (tudo.match(/<f>/g) || []).length;
t('xlsx: pelo menos 300 fórmulas', formulas >= 300, true);
const abas = K.montarAbas(), cel = (nome, ref) => abas.find((a) => a.nome === nome).celulas[ref].v;
const fv = (nome, ref) => { const c = cel(nome, ref); return typeof c === 'object' ? c.v : c; };
t('xlsx: fórmulas-chave do curso', [cel('Custos', 'B6').f, cel('DRE e PE', 'B10').f, cel('Juros e CET', 'B14').f, cel('Juros e CET', 'B18').f, cel('Juros e CET', 'F9').f],
  ['B3+B4-B5', 'B7/C6', 'ROUND(IF(B4=0,B3/B5,B3*B4/(1-(1+B4)^-B5)),2)', 'XIRR(C22:C82,B22:B82)', 'RATE(F5,-F4,F6)']);
t('xlsx: valores (CMV, MC, PE, lucro, menor saldo)', [fv('Custos', 'B6'), fv('Custos', 'B21'), fv('DRE e PE', 'B10'), fv('DRE e PE', 'B8'), fv('Fluxo de caixa', 'E13')], [11085, 6900, 10000, 3450, 685]);
t('xlsx: orçamento 690/1.725/2.070/2.760/1.449 e desvio −276', [7, 8, 9, 10, 11].map((r) => r2(fv('Orçamento', 'D' + r))).concat(r2(fv('Orçamento', 'B13'))), [690, 1725, 2070, 2760, 1449, -276]);
t('xlsx: parcela 602,77, CET 58,29%, sem juros 1,96%, reserva 7º mês 3.563,63', [fv('Juros e CET', 'B14'), r2(fv('Juros e CET', 'B18') * 100), r2(fv('Juros e CET', 'F9') * 100), fv('Reserva', 'B6'), fv('Reserva', 'B7')], [602.77, 58.29, 1.96, 7, 3563.63]);
t('xlsx: indicadores 3,67 / 0,89 / 19,50% / 15,68%', [r2(fv('Indicadores', 'B18')), r2(fv('Indicadores', 'B20')), r2(fv('Indicadores', 'B21') * 100), r2(fv('Indicadores', 'B23') * 100)], [3.67, 0.89, 19.5, 15.68]);
t('xlsx: expositor −407,77 / −62,77 / +282,23', [10, 11, 12].map((r) => r2(fv('Expositor', 'E' + r))), [-407.77, -62.77, 282.23]);
t('xlsx: split payment 1.500 / 13.500 / 35 / 1.750 / 5.000 e fórmulas', [9, 10, 11, 12, 13].map((r) => fv('Split payment', 'B' + r)).concat(cel('Split payment', 'B12').f), [1500, 13500, 35, 1750, 5000, 'ROUND(B9*B11/30,2)']);
t('xlsx: plano de ação em branco (sem dado pessoal)', /Aluno|teste05|@/.test(tudo), false);
t('xlsx: cabeçalho e textos em UTF-8 (acentos)', tudo.includes('Orçamento') && tudo.includes('Plano de ação'), true);

// ===== 7. Página do caderno (HTML)
const h = K.montarHTML({ logado: true, data: '18/12/2026', a02: { q1: { 0: 0, 1: 0, 2: 2 }, dec: { acao: 'nego', ind: 'atraso' } }, a03: null, a04: { a4q1: { 0: 1 }, tema: 'dark' },
  a05: { quizzes: [{ titulo: 'Atividade 1', total: 3, primeira: 2, respondidas: 3 }], dec: { escolha: 'Juntar e comprar à vista', ind: '', mudaria: '<script>x</script>' }, plano: { oque: 'Meta <b>' }, sims: [] }, flash: [['DSDM', 'Diagnosticar…']] });
t('caderno: Aula 02 com acertos reais (2 de 3)', h.includes('2 de 3</b> certas'), true);
t('caderno: Aula 03 ausente tratada', h.includes('Nada salvo neste aparelho'), true);
t('caderno: Aula 04 genérica', h.includes('Atividade 1: 1 questão respondida'), true);
t('caderno: texto do aluno escapado (sem HTML injetado)', !h.includes('<script>x') && h.includes('&lt;script&gt;') && h.includes('Meta &lt;b&gt;'), true);
const hn = K.montarHTML({ logado: true, data: '18/12/2026', atividades: [{ aula: 1, titulo: 'Diagnóstico <i>', nota: 12, total: 16 }, { aula: 5, titulo: 'Meu plano de ação', nota: 1, total: 1 }], a05: { dec: {}, plano: {}, sims: [] }, flash: [] });
t('caderno (site único): notas das atividades por aula, escapadas', hn.includes('<b>Aula 1:</b> Diagnóstico &lt;i&gt; (12 de 16)') && hn.includes('<b>Aula 5:</b> Meu plano de ação (1 de 1)') && hn.includes('Aulas 1 a 5'), true);
t('caderno (site único) sem login avisa', K.montarHTML({ logado: false, data: 'x', atividades: [], a05: {}, flash: [] }).includes('Você não entrou com o seu ID'), true);
t('caderno sem login avisa', K.montarHTML({ logado: false, data: 'x', a05: {}, flash: [] }).includes('Sem login da Aula 01'), true);

console.log(`\n${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
