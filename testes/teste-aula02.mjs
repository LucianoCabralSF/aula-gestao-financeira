// Teste dos cálculos e da estrutura da Aula 02. Uso: node testes/teste-aula02.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const A = require('../aula-02-calculos.js');
let ok = 0, falhas = 0;
function t(nome, atual, esperado) {
  const bom = JSON.stringify(atual) === JSON.stringify(esperado);
  if (bom) ok++; else { falhas++; console.log('FALHOU:', nome, 'atual=', JSON.stringify(atual), 'esperado=', JSON.stringify(esperado)); }
}

// 1 normalidade (bate com a Aula 01)
const base = A.fluxo(A.SALDO_31_12, A.AGENDA_JAN);
t('menor saldo base', [base.menorSaldo, base.diaMenor], [685, 25]);
t('saldo 30/01 base', base.saldoFinal, 5685);
t('sem falta no base', base.primeiraFalta, null);
t('saldo dia 20 base', base.linhas.find(l => l.dia === 20).saldo, 2685);

// 2 atraso: Mercadinho paga no dia 26
const atraso = A.AGENDA_JAN.map(e => e.dia === 7 ? { ...e, dia: 26 } : e);
const fa = A.fluxo(A.SALDO_31_12, atraso);
t('primeira falta atraso', fa.primeiraFalta, { dia: 20, saldo: -315 });
t('saldo dia 25 atraso', fa.linhas.find(l => l.dia === 25).saldo, -2315);

// 3 taxa de cartão e data de liquidação (datas reais)
t('crédito 1000 em 10/01', A.liquidacao(1000, 'Credito', '2027-01-10'), { bruto: 1000, taxa: 35, liquido: 965, dataVenda: '2027-01-10', dataRecebimento: '2027-02-09', taxaPct: 3.5, prazo: 30 });
t('débito 200 líquido', A.liquidacao(200, 'Debito', '2027-01-10').liquido, 197);
t('débito cai no dia seguinte', A.liquidacao(200, 'Debito', '2027-01-10').dataRecebimento, '2027-01-11');
t('pix 100', A.liquidacao(100, 'Pix', '2027-01-10').liquido, 100);
t('pix cai no mesmo dia', A.liquidacao(100, 'Pix', '2027-01-10').dataRecebimento, '2027-01-10');
t('taxa informada', A.liquidacao(1000, 'Credito', '2027-01-10', 5).liquido, 950);
// fim de mês e ano bissexto
t('31/01 + 30 dias (ano comum) = março', A.somarDias('2027-01-31', 30), '2027-03-02');
t('31/01 + 30 dias (bissexto 2028) = 01/03', A.somarDias('2028-01-31', 30), '2028-03-01');
t('crédito em 31/01/2027 cai em março', A.liquidacao(500, 'Credito', '2027-01-31').dataRecebimento, '2027-03-02');
t('crédito em 31/01/2028 cai em 01/03', A.liquidacao(500, 'Credito', '2028-01-31').dataRecebimento, '2028-03-01');
t('28/02/2027 + 1 = 01/03', A.somarDias('2027-02-28', 1), '2027-03-01');
t('28/02/2028 + 1 = 29/02 (bissexto)', A.somarDias('2028-02-28', 1), '2028-02-29');
t('29/02/2028 + 1 = 01/03', A.somarDias('2028-02-29', 1), '2028-03-01');
t('virada de ano 31/12 + 1', A.somarDias('2026-12-31', 1), '2027-01-01');
t('30/12/2026 + 30 = 29/01/2027', A.somarDias('2026-12-30', 30), '2027-01-29');
t('29/02/2027 é inválida', A.eData('2027-02-29'), false);
t('29/02/2028 é válida', A.eData('2028-02-29'), true);
t('31/04 é inválida', A.eData('2027-04-31'), false);
t('formato br', A.formatarData('2027-03-02'), '02/03/2027');
let erro = false; try { A.somarDias('2027-02-30', 1); } catch (e) { erro = true; }
t('somarDias recusa data inexistente', erro, true);

// 4 decisões: antecipar recebível e renegociar prazo
t('antecipar 5000', A.antecipar(5000), { custo: 150, liquido: 4850 });
const ant = A.fluxo(A.SALDO_31_12, atraso.map(e => e.dia === 30 ? { ...e, dia: 19, valor: 4850 } : e));
t('antecipar resolve a falta', ant.primeiraFalta, null);
const nego = A.fluxo(A.SALDO_31_12, atraso.map(e => e.dia === 5 ? { ...e, dia: 26 } : e));
t('adiar Rio Negro para dia 26: sem falta', nego.primeiraFalta, null);
t('adiar Rio Negro para dia 26: menor saldo', nego.menorSaldo, 685);
const n21 = A.fluxo(A.SALDO_31_12, atraso.map(e => e.dia === 5 ? { ...e, dia: 21 } : e));
t('adiar só para dia 21 apenas muda a falta', n21.primeiraFalta, { dia: 21, saldo: -315 });

// 5 ciclo financeiro e NCG (hipóteses)
const H = A.HIP, c = A.ciclo(H.PME, H.PMR, H.PMP);
t('ciclo', c, { operacional: 50, financeiro: 35 });
t('NCG', A.ncg(H.desembolsoDiario, c.financeiro), 8750);
t('NCG com PMR 10', A.ncg(H.desembolsoDiario, A.ciclo(H.PME, 10, H.PMP).financeiro), 6250);
t('falta de capital de giro próprio', A.R(A.C(8750) - A.C(5500)), 3250);

// 6 projeção mensal (saldo, não lucro)
const m = A.mensal(5500, [{ mes: 'Jan', entradas: 8000, saidas: 7815 }, { mes: 'Fev', entradas: 14000, saidas: 12500 }, { mes: 'Mar', entradas: 15000, saidas: 12800 }]);
t('mensal', m.map(x => x.saldo), [5685, 7185, 9385]);

// 6b a virada da oferta de 02/01 (lote de R$ 2.500, hipótese): falta já no dia 5
const lote = A.fluxo(A.SALDO_31_12, A.AGENDA_JAN.concat([{ dia: 2, nome: 'Lote', valor: -2500 }]));
t('lote: primeira falta', lote.primeiraFalta, { dia: 5, saldo: -200 });
t('lote: menor saldo', [lote.menorSaldo, lote.diaMenor], [-1815, 25]);
// 6c painel das duas segundas (Mercadinho atrasa para o dia 26)
const s11 = fa.linhas.filter(l => l.dia <= 10).pop().saldo;
t('segunda 11/01: saldo', s11, 1100);
t('segunda 11/01: saídas previstas 11 a 25', -A.AGENDA_JAN.filter(e => e.dia >= 11 && e.dia <= 25 && e.valor < 0).reduce((a, e) => a + e.valor, 0), 3415);
t('segunda 04/01: saídas previstas 04 a 18', -A.AGENDA_JAN.filter(e => e.dia >= 4 && e.dia <= 18 && e.valor < 0).reduce((a, e) => a + e.valor, 0), 4850);
t('segunda 04/01: menor saldo', base.linhas.filter(l => l.dia <= 18).reduce((m, l) => Math.min(m, l.saldo), 1e9), 2300);

// 6d Oficina Duas Rodas: livro caixa de 01 a 10/02 (gabarito do professor)
const O = A.OFICINA, of = A.fluxo(O.saldoInicial, O.livro);
t('oficina: saldos linha a linha', of.linhas.map(l => l.saldo), [3750, 2770, 1670, 2370, 1870, 1480, 3130, 2680, 3580, 3780, 1380, 2480, 2030]);
t('oficina: entradas', O.livro.filter(e => e.valor > 0).reduce((a, e) => a + e.valor, 0), 6000);
t('oficina: saídas', -O.livro.filter(e => e.valor < 0).reduce((a, e) => a + e.valor, 0), 6270);
t('oficina: menor saldo', [of.menorSaldo, of.diaMenor], [1380, 8]);
t('oficina: sem pousada, cartão e compressor', O.livro.some(e => [750, 600, 1800, -1800].includes(e.valor)), false);
// dilemas (previsão de 11 a 20/02 é hipótese)
const P = (ex, sb) => A.projetarOficina(ex, sb);
t('base', P([]).saldos, [2030, 2930, 3480, 2280, 3110]);
t('dilema 1: paga hoje com desconto', [P([{ dia: 10, valor: -1128 }], true).saldos, P([{ dia: 10, valor: -1128 }], true).cabe], [[902, 1802, 2352, 2352, 3182], false]);
t('dilema 1: paga no dia 13 com desconto', P([{ dia: 13, valor: -1128 }], true).menor, 1802);
t('dilema 2: retirada de 800', [P([{ dia: 10, valor: -800 }]).saldos, P([{ dia: 10, valor: -800 }]).cabe], [[1230, 2130, 2680, 1480, 2310], true]);
t('dilema 2: retirada máxima', P([]).menor - O.minimo, 1030);
t('dilema 2: desconto + retirada', P([{ dia: 10, valor: -1128 }, { dia: 10, valor: -800 }], true).saldos[0], 102);
t('dilema 3: só o serviço', P([{ dia: 10, valor: -900 }]).saldos[0], 1130);
t('dilema 3: serviço + retirada', P([{ dia: 10, valor: -900 }, { dia: 10, valor: -800 }]).saldos[0], 330);
t('dilema 3: com sinal de 50%', P([{ dia: 10, valor: -900 }, { dia: 10, valor: 1000 }]).saldos[0], 2130);
t('dilema 3: ganho no serviço', A.R(A.C(2000) - Math.round(A.C(2000) * 0.03) - A.C(900)), 1040);
t('dilema 4: desconto no 13 + retirada', P([{ dia: 13, valor: -1128 }, { dia: 10, valor: -800 }], true).menor, 1002);
t('dilema 4: sinal + retirada', P([{ dia: 10, valor: -900 }, { dia: 10, valor: 1000 }, { dia: 10, valor: -800 }]).menor, 1330);
t('dilema 4: tudo hoje', P([{ dia: 10, valor: -1128 }, { dia: 10, valor: -800 }, { dia: 10, valor: -900 }], true).menor, -798);

// 7 estrutura da página
const html = readFileSync(new URL('../aula-02.html', import.meta.url), 'utf8');
t('tem 16:9 1280x720', /1280px/.test(html) && /720px/.test(html), true);
t('tem tema escuro', /data-theme="dark"/.test(html), true);
// o bloco @media (max-width:700px) é o layout de celular (18px legível, sem escala); o projetor usa o restante
const htmlProjetor = html.replace(/@media \(max-width:700px\)\{[\s\S]*?\r?\n\}\r?\n/, '');
t('layout de celular existe (sem escala)', /@media \(max-width:700px\)[\s\S]*transform:none/.test(html), true);
t('sem fonte menor que 20px (px literais, projetor)', [...htmlProjetor.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g)].filter(x => +x[1] < 20).length, 0);
t('imagens com alt', [...html.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/g)].length, 0);
t('slides só do professor marcados (QR, dinâmicas, intervalo)', (html.match(/<section class="slide"[^>]*data-soprof/g) || []).length, 5);
t('gabarito impresso da Kátia não está no site', /3\.455|1\.855|2\.145/.test(html), false);
t('sem lucro calculado do caso', /lucro d[oe] (Comércio )?Nova Olinda é/i.test(html), false);

console.log(falhas ? `FALHAS: ${falhas} (ok: ${ok})` : `OK: ${ok} verificações passaram`);
process.exit(falhas ? 1 : 0);
