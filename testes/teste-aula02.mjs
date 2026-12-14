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

// 3 taxa de cartão e data de liquidação
t('crédito 1000 dia 10', A.liquidacao(1000, 'Credito', 10), { bruto: 1000, taxa: 35, liquido: 965, diaRecebimento: 40, taxaPct: 3.5, prazo: 30 });
t('débito 200 dia 10', A.liquidacao(200, 'Debito', 10).liquido, 197);
t('débito cai dia 11', A.liquidacao(200, 'Debito', 10).diaRecebimento, 11);
t('pix 100', A.liquidacao(100, 'Pix', 10).liquido, 100);
t('taxa informada', A.liquidacao(1000, 'Credito', 10, 5).liquido, 950);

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

// 7 estrutura da página
const html = readFileSync(new URL('../aula-02.html', import.meta.url), 'utf8');
t('tem 16:9 1280x720', /1280px/.test(html) && /720px/.test(html), true);
t('tem tema escuro', /data-theme="dark"/.test(html), true);
t('sem fonte menor que 20px (px literais)', [...html.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g)].filter(x => +x[1] < 20).length, 0);
t('imagens com alt', [...html.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/g)].length, 0);
t('sem lucro calculado do caso', /lucro d[oe] (Comércio )?Nova Olinda é/i.test(html), false);

console.log(falhas ? `FALHAS: ${falhas} (ok: ${ok})` : `OK: ${ok} verificações passaram`);
process.exit(falhas ? 1 : 0);
