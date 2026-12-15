// Teste dos cálculos e da estrutura da Aula 04 (Saúde financeira). Uso: node testes/teste-aula04.mjs
// Os números esperados vêm de docs/gabarito-aulas-03-05.md, seção 3 (valores fictícios).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const A = require('../aula-04-calculos.js');
let ok = 0, falhas = 0;
function t(nome, atual, esperado) {
  const bom = JSON.stringify(atual) === JSON.stringify(esperado);
  if (bom) ok++; else { falhas++; console.log('FALHOU:', nome, 'atual=', JSON.stringify(atual), 'esperado=', JSON.stringify(esperado)); }
}

// 1 DRE gerencial de dezembro (gabarito 3.1)
const d = A.dre();
t('vendas', d.vendas, 20000);
t('variáveis', d.variaveis, 13100);
t('MC', d.mc, 6900);
t('MC%', d.mcPct, 34.5);
t('fixas', d.fixas, 3450);
t('lucro', d.lucro, 3450);
t('lucratividade', d.lucroPct, 17.25);
t('lucro sem pró-labore (erro comum)', d.lucroSemProLabore, 4950);

// 2 lucro × caixa (gabarito 3.2)
const p = A.ponteCaixa();
t('ponte: passos', p.passos.map(x => x.valor), [3450, -8000, -1115, 5200, 965]);
t('ponte: caixa subiu 500', p.variacaoCaixa, 500);
t('ponte confere com 5.500 − 5.000', p.confere, true);

// 3 balanço (gabarito 3.3)
const b1 = A.balanco(A.BAL_01_12), b31 = A.balanco(A.BAL_31_12);
t('ativo 01/12', b1.ativo, 22000); t('PL 01/12', b1.pl, 22000);
t('ativo circulante 31/12', b31.ativoCirculante, 22615); t('ativo 31/12', b31.ativo, 31615);
t('passivo 31/12', b31.passivo, 6165); t('PL 31/12', b31.pl, 25450);
t('PL cresceu = lucro', A.R(A.C(b31.pl) - A.C(b1.pl)), d.lucro);

// 4 indicadores (gabarito 3.4)
const ind = A.indicadores(A.BAL_31_12, 3450, 20000, 22000);
t('indicadores 31/12', ind, { lucratividade: 17.25, rentabilidade: 15.68, liqCorrente: 3.67, liqSeca: 2.19, liqImediata: 0.89, endividamento: 19.5 });

// 5 ponto de equilíbrio (gabarito 3.5) e casos extremos do simulador
const pe = A.pontoEquilibrio(20000, 34.5, 3450);
t('PE padrão', [pe.pe, pe.lucro, pe.margemSeg], [10000, 3450, 50]);
t('PE sem pró-labore', A.pontoEquilibrio(20000, 34.5, 1950).pe, 5652.17);
t('vendas para lucrar 2.070', A.R(Math.round(A.C(3450 + 2070) * 100 / 34.5)), 16000);
t('janeiro 9.000: prejuízo 345', A.pontoEquilibrio(9000, 34.5, 3450).lucro, -345);
t('vendas 12.000: lucro 690', A.pontoEquilibrio(12000, 34.5, 3450).lucro, 690);
t('MC 0%: sem PE', A.pontoEquilibrio(20000, 0, 3450).semPE, true);
t('MC negativa: sem PE', A.pontoEquilibrio(20000, -5, 3450).semPE, true);
t('MC > 100%: erro', A.pontoEquilibrio(20000, 120, 3450).erro, 'mc>100');
t('vendas 0: prejuízo = fixas, margem nula', [A.pontoEquilibrio(0, 34.5, 3450).lucro, A.pontoEquilibrio(0, 34.5, 3450).margemSeg], [-3450, null]);
t('fixas 0: PE 0, margem 100%', [A.pontoEquilibrio(20000, 34.5, 0).pe, A.pontoEquilibrio(20000, 34.5, 0).margemSeg], [0, 100]);
t('campo vazio: erro', A.pontoEquilibrio(null, 34.5, 3450).erro, 'vazio');
t('negativo: erro', A.pontoEquilibrio(-1, 34.5, 3450).erro, 'negativo');

// 6 simulador "E se…?" (gabarito 3.6); cada ação parte do balanço de 31/12
const linha = a => { const x = A.eSe(a); return [x.caixa, x.liqCorrente, x.liqImediata, x.endividamento]; };
t('E se: nada muda', linha('nada'), [5500, 3.67, 0.89, 19.5]);
t('E se: pagar fornecedores', linha('pagarForn'), [300, 18.05, 0.31, 3.65]);
t('E se: Mercadinho paga hoje', linha('mercadinho'), [8500, 3.67, 1.38, 19.5]);
t('E se: empréstimo 3.000', linha('emprestimo'), [8500, 2.79, 0.93, 26.48]);
t('E se: estoque a prazo 3.000', linha('estoquePrazo'), [5500, 2.79, 0.6, 26.48]);
t('E se: não acumula (nada depois de outra ação)', (A.eSe('emprestimo'), linha('nada')), [5500, 3.67, 0.89, 19.5]);

// 7 personas da dinâmica 2 (gabarito 3.7)
const dg = k => { const x = A.diagnostico(A.PERSONAS[k]); return [x.lucro, x.lucratividade, x.pe, x.liqCorrente, x.liqImediata, x.endividamento, x.pl]; };
t('Açaí', dg('A'), [700, 10, 5600, 0.11, 0.07, 80, 1500]);
t('Costureira', dg('B'), [300, 7.5, 3625, 20, 12.5, 2.5, 7800]);
t('Mercadinho', dg('C'), [-800, -2.67, 33200, 1.08, 0.03, 81.36, 5500]);

// 8 estrutura da página
const html = readFileSync(new URL('../aula-04.html', import.meta.url), 'utf8');
const ids = [...html.matchAll(/<section class="slide" id="([^"]+)"/g)].map(m => m[1]);
t('22 slides na versão da aula', ids.length, 22);
t('ids a4-s1 … a4-s22 em ordem', ids, Array.from({ length: 22 }, (_, k) => 'a4-s' + (k + 1)));
const soprof = [...html.matchAll(/<section class="slide" id="([^"]+)" data-soprof="1"/g)].map(m => m[1]);
t('só na aula: acesso, dinâmica 1, intervalo, dinâmica 2', soprof, ['a4-s2', 'a4-s7', 'a4-s12', 'a4-s17']);
t('18 slides na versão de estudo', ids.length - soprof.length, 18);
t('QR só no slide de acesso', [...html.matchAll(/id="qr/g)].length, 1);
t('quizzes a4q1, a4q2, a4aval', [...html.matchAll(/data-quiz="([^"]+)"/g)].map(m => m[1]), ['a4q1', 'a4q2', 'a4aval']);
t('progresso próprio da Aula 04', /'ges2-a04-progresso-'\+ALUNO\.id/.test(html), true);
t('sessão da Aula 01 só leitura (não grava ges2-gfpn)', /setItem\(['"]ges2-gfpn/.test(html), false);
t('lê aulas-liberadas.json sem cache', /aulas-liberadas\.json\?v='\+Date\.now\(\),\{cache:'no-store'\}/.test(html), true);
t('?prof sem senha (nenhum campo de senha)', /type="password"|senha/i.test(html), false);
t('tem 1280x720', /1280px/.test(html) && /720px/.test(html), true);
t('tem tema escuro', /data-theme="dark"/.test(html), true);
const htmlProjetor = html.replace(/@media \(max-width:700px\)\{[\s\S]*?\r?\n\}\r?\n/, '');
t('layout de celular existe (sem escala)', /@media \(max-width:700px\)[\s\S]*transform:none/.test(html), true);
t('sem fonte menor que 20px (px literais, projetor)', [...htmlProjetor.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g)].filter(x => +x[1] < 20).length, 0);
t('imagens com alt', [...html.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/g)].length, 0);
t('cores da identidade', ['#4A609D', '#D4C236', '#333333'].every(c => html.includes(c)), true);
t('frase do contador sobre pró-labore e INSS', /pró-labore e o INSS são definidos com o contador/.test(html), true);
t('explica por que antes não dava', /Nas Aulas 01 e 02 <b>não dava<\/b>/.test(html), true);
t('sem e-mail ou telefone', /@[a-z0-9-]+\.[a-z]|\(\d{2}\)\s?\d{4,5}-\d{4}/i.test(html.replace(/@media|@keyframes/g, '')), false);

console.log(falhas ? `FALHAS: ${falhas} (ok: ${ok})` : `OK: ${ok} verificações passaram`);
process.exit(falhas ? 1 : 0);
