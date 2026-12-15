// Teste dos cálculos e da estrutura da Aula 03 (Custos e preços). Uso: node testes/teste-aula03.mjs
// Os números esperados são os de docs/gabarito-aulas-03-05.md (seções 2.1 a 2.7).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const A = require('../aula-03-calculos.js');
let ok = 0, falhas = 0;
function t(nome, atual, esperado) {
  const bom = JSON.stringify(atual) === JSON.stringify(esperado);
  if (bom) ok++; else { falhas++; console.log('FALHOU:', nome, 'atual=', JSON.stringify(atual), 'esperado=', JSON.stringify(esperado)); }
}
const r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000, r4 = x => Math.round(x * 10000) / 10000;

// 2.1 CMV
t('compras de dezembro', A.compras(), 12200);
t('CMV', A.cmv(8000, A.compras(), 9115), 11085);
t('estoque parado', 9115 - 8000, 1115);
t('CMV da avaliação (2.000 + 5.000 − 2.500)', A.cmv(2000, 5000, 2500), 4500);

// 2.2 classificação
const cl = A.classificacao();
t('variáveis', cl.totalVariaveis, 13100);
t('fixas', cl.totalFixas, 3450);
t('tipos', cl.variaveis.map(x => x.tipo).concat(cl.fixas.map(x => x.tipo)), ['custo variável', 'custo variável', 'despesa variável', 'despesa variável', 'despesa fixa', 'despesa fixa', 'despesa fixa', 'despesa fixa']);

// 2.3 MC
const mc = A.margemContribuicao(20000, cl.totalVariaveis);
t('MC', mc.mc, 6900); t('MC%', mc.pct, 34.5);
t('variáveis %', cl.totalVariaveis / 20000 * 100, 65.5);
t('DAS % das vendas', 965 / 20000 * 100, 4.825);
t('distrator só mercadoria', 20000 - 11085, 8915); t('distrator compra', 20000 - 12200, 7800);

// 2.5 markup × margem
let m = A.markup(6, 50);
t('markup 50: preço', m.preco, 9); t('markup 50: margem', r2(m.margemPct), 33.33); t('markup 50: imposto', r2(m.imposto), 0.45);
t('markup 50: MC', r2(m.mc), 2.55); t('markup 50: fixas', r2(m.fixas), 2.07); t('markup 50: lucro', r2(m.lucro), 0.48); t('markup 50: lucro%', r2(m.lucroPct), 5.33);
m = A.markup(6, 30);
t('markup 30: preço', m.preco, 7.8); t('markup 30: margem', r2(m.margemPct), 23.08); t('markup 30: MC', r2(m.mc), 1.41); t('markup 30: fixas', r3(m.fixas), 1.794); t('markup 30: lucro', r3(m.lucro), -0.384);
m = A.markup(6, 0);
t('markup 0: prejuízo = imposto + fixas', r2(m.lucro), -r2(0.30 + 1.38));
t('markup 66,67 (divisor): lucro 1,20', r2(A.markup(6, 200 / 3).lucro), 1.2);
t('markup custo 0', A.markup(0, 50).erro, 'custo'); t('markup vazio', A.markup(NaN, 50).erro, 'custo'); t('markup negativo', A.markup(6, -5).erro, 'markup');

// 2.4 preço pelo divisor
let p = A.precoDivisor(6, 5, 23, 12);
t('divisor', p.divisor, 0.6); t('refrigerante', p.preco, 10); t('multiplicador', p.multiplicador, 1.6667);
t('partes', [p.partes.custo, r2(p.partes.imposto), r2(p.partes.fixas), r2(p.partes.lucro)], [6, 0.5, 2.3, 1.2]);
t('markup implícito', r2(p.markupPct), 66.67);
t('arroz', A.precoDivisor(21, 5, 23, 12).preco, 35); t('panetone', A.precoDivisor(15, 5, 23, 12).preco, 25);
t('distratores arroz', [r2(21 * 1.4), r2(21 * 1.2)], [29.4, 25.2]);
t('fixas 23% = 3.450 ÷ 15.000', 3450 / 15000 * 100, 23);
t('soma 100 → erro', A.precoDivisor(6, 50, 30, 20).erro, 'soma'); t('soma 120 → erro', A.precoDivisor(6, 50, 50, 20).erro, 'soma');
t('custo vazio → erro', A.precoDivisor(NaN, 5, 23, 12).erro, 'custo'); t('custo 0 → erro', A.precoDivisor(0, 5, 23, 12).erro, 'custo');
p = A.precoDivisor(6, 5, 23, -10);
t('lucro negativo: calcula com aviso', [p.preco, p.lucroNegativo], [7.32, true]);
t('lucro negativo: soma das partes = preço', r2(p.partes.custo + p.partes.imposto + p.partes.fixas + p.partes.lucro), 7.32);
// 2.7 dinâmica 2: no preço do concorrente
let q = A.precoDivisor(6, 5, 23, 12, 9.5).concorrente;
t('refri 9,50', [r3(q.imposto), r3(q.mc), r2(q.mcPct), r3(q.fixas), r2(q.lucro), r2(q.lucroPct)], [0.475, 3.025, 31.84, 2.185, 0.84, 8.84]);
q = A.precoDivisor(21, 5, 23, 12, 29.9).concorrente;
t('arroz 29,90', [r3(q.imposto), r3(q.mc), r2(q.mcPct), r3(q.fixas), r3(q.lucro), r2(q.lucroPct)], [1.495, 7.405, 24.77, 6.877, 0.528, 1.77]);
q = A.precoDivisor(15, 5, 23, 12, 27.9).concorrente;
t('panetone 27,90', [r3(q.imposto), r3(q.mc), r2(q.mcPct), r3(q.fixas), r3(q.lucro), r2(q.lucroPct)], [1.395, 11.505, 41.24, 6.417, 5.088, 18.24]);
q = A.precoDivisor(6, 5, 23, 12, 5).concorrente;
t('concorrente abaixo do custo', [q.abaixoDoCusto, q.mc < 0], [true, true]);

// 2.6 promoções
let d = A.promocao(10, 6, 5, 10);
t('10%: preço, MC', [d.precoNovo, r2(d.imposto), r2(d.mcNova), r2(d.mcAntiga)], [9, 0.45, 2.55, 3.5]);
t('10%: fator e % a mais', [r4(d.fator), r2(d.aMaisPct), d.de100, d.estado], [1.3725, 37.25, 138, 'ok']);
d = A.promocao(10, 6, 5, 20); t('20%', [r2(d.mcNova), r4(d.fator), r2(d.aMaisPct)], [1.6, 2.1875, 118.75]);
d = A.promocao(10, 6, 5, 35); t('35%: 20 vezes', [r3(d.mcNova), r4(d.fator), r2(d.aMaisPct)], [0.175, 20, 1900]);
d = A.promocao(10, 6, 5, 40); t('40%: MC negativa', [d.precoNovo, r2(d.mcNova), d.estado], [6, -0.3, 'negativa']);
d = A.promocao(10, 6, 5, 100); t('100%', [d.precoNovo, d.estado], [0, 'negativa']);
d = A.promocao(10, 6, 5, 0); t('0%: nada muda', [d.fator, d.aMaisPct, d.estado], [1, 0, 'igual']);
t('MC zero', A.promocao(10, 6, 0, 40).estado, 'zero');
t('preço cheio sem margem', A.promocao(6, 6, 5, 10).estado, 'semMargem');
t('desconto vazio', A.promocao(10, 6, 5, NaN).erro, 'desconto'); t('desconto > 100', A.promocao(10, 6, 5, 120).erro, 'desconto');
t('preço vazio', A.promocao(NaN, 6, 5, 10).erro, 'dados');
t('avaliação 4: prejuízo 0,30', r2(A.promocao(10, 6, 5, 40).mcNova), -0.3);

// estrutura da página
const html = readFileSync(new URL('../aula-03.html', import.meta.url), 'utf8');
const secoes = [...html.matchAll(/<section class="slide" id="(a3-s\d+)"([^>]*)>/g)];
t('22 slides na versão da aula', secoes.length, 22);
t('ids a3-s1..a3-s22 em ordem', secoes.map(s => s[1]), Array.from({ length: 22 }, (_, k) => 'a3-s' + (k + 1)));
t('só professor: acesso, dinâmicas e intervalo', secoes.filter(s => /data-soprof/.test(s[2])).map(s => s[1]), ['a3-s2', 'a3-s8', 'a3-s13', 'a3-s16']);
t('18 slides na versão de estudo', secoes.filter(s => !/data-soprof/.test(s[2])).length, 18);
const blocoSlide = id => { const a = html.indexOf('id="' + id + '"'); return html.slice(a, html.indexOf('</section>', a)); };
t('QR só no slide de acesso (só professor)', ['a3-s1', 'a3-s3', 'a3-s22'].every(id => !/id="qr"/.test(blocoSlide(id))) && /id="qr"/.test(blocoSlide('a3-s2')), true);
t('cronômetros só nas dinâmicas', [...html.matchAll(/class="timer" data-min="(\d+)"/g)].map(x => x[1]), ['12', '15']);
t('quizzes', [...html.matchAll(/data-quiz="(\w+)"/g)].map(x => x[1]), ['a3q1', 'a3q2', 'a3aval']);
const QZ = JSON.parse(html.match(/<script type="application\/json" id="dados-quiz">([\s\S]*?)<\/script>/)[1]);
t('questões por quiz', Object.keys(QZ).map(k => QZ[k].length), [3, 3, 4]);
let certaUnica = true, comFb = true; const posCerta = [];
Object.values(QZ).flat().forEach(q => { const c = q.o.filter(o => o.c).length; if (c !== 1) certaUnica = false; if (q.o.some(o => !o.f || o.f.length < 10)) comFb = false; posCerta.push(q.o.findIndex(o => o.c)); });
t('cada questão tem uma só certa', certaUnica, true); t('feedback em toda alternativa', comFb, true);
t('alternativas embaralhadas (a certa muda de lugar)', new Set(posCerta).size, 3);
const certas = Object.values(QZ).flat().map(q => q.o.find(o => o.c).x);
const esperadas = [/9\.115/, /embalagens/, /6\.900/, /50% sobre o custo e margem de 33,3%/, /35,00/, /37%/, /4\.500/, /variável/, /25,00/, /0,30: nenhum volume/];
t('certas batem com o gabarito', certas.map((x, k) => esperadas[k].test(x)), esperadas.map(() => true));
t('10 flashcards', (html.match(/var FL=\[([\s\S]*?)\];/)[1].match(/\['[^']+','[^']+'\]/g) || []).length, 10);
t('tem 1280x720', /1280/.test(html) && /720px/.test(html), true);
t('tem tema escuro', /data-theme="dark"/.test(html), true);
t('lê aulas-liberadas.json sem cache', /aulas-liberadas\.json\?v='\+Date\.now\(\),\{cache:'no-store'\}/.test(html), true);
t('?prof força a versão da aula', /PROF=P\.has\('prof'\)/.test(html), true);
t('espera no máximo 1,5 s', /setTimeout\(function\(\)\{fim\('aula'\)\},1500\)/.test(html), true);
t('progresso com chave própria', /'ges2-a03-progresso-'\+ALUNO\.id/.test(html) && !/setItem\('ges2-gfpn/.test(html), true);
const htmlProjetor = html.replace(/@media \(max-width:700px\)\{[\s\S]*?\r?\n\}\r?\n/, '');
t('layout de celular existe (sem escala)', /@media \(max-width:700px\)[\s\S]*transform:none/.test(html), true);
t('sem fonte menor que 20px (px literais, projetor)', [...htmlProjetor.matchAll(/font(?:-size)?:[^;]*?(\d+(?:\.\d+)?)px/g)].filter(x => +x[1] < 20).length, 0);
t('imagens com alt', [...html.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/g)].length, 0);
t('pró-labore com o contador', /pró-labore e o INSS são definidos com o contador/.test(html), true);
t('lucro do caso não é calculado na Aula 03', /lucro d[oe] (Comércio )?Nova Olinda é|lucrou R\$/i.test(html), false);
t('sem segredo nem e-mail', /\bsenha\b|token=|@[a-z0-9-]+\.(com|br)/i.test(html.replace(/o token nunca é usado/, '')), false);
t('cores da identidade', ['#4A609D', '#D4C236', '#333333'].every(c => html.includes(c)), true);

console.log(falhas ? `FALHAS: ${falhas} (ok: ${ok})` : `OK: ${ok} verificações passaram`);
process.exit(falhas ? 1 : 0);
