// Recalcula todas as contas escritas na Aula 3 (slides e comentários das atividades).
// Procura trechos como "8.000 + 12.200 − 9.115 = 11.085" e confere cada "=".
// Uso: node testes/contas-aula03.mjs
import { readFileSync } from 'node:fs';
const idx = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const txt = (idx.slice(idx.indexOf("id:'a3-capa'"), idx.indexOf("id:'a3-fim'")) +
  idx.slice(idx.indexOf('// =============== AULA 3 · ATIVIDADES'), idx.indexOf('// =============== AULA 3 · SIMULAÇÕES')))
  .replace(/<\/(li|p|td|span)>/g, ' ¶ ').replace(/<[^>]+>/g, ' ').replace(/\\n/g, ' \n ').replace(/R\$\s?/g, '').replace(/&nbsp;/g, ' ')
  .replace(/(\d%) de (?=\d)/g, '$1 × ')                              // "5% de 9,00" = 0,05 × 9,00
  .replace(/([+−×÷]\s*)(?:[A-Za-zÀ-ú-]+\s+){1,2}(?=\d)/g, '$1');         // "+ frete 900" = + 900
const NUM = String.raw`\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?`;
const TOK = new RegExp(String.raw`^\s*(?:(${NUM})(%?)|([+−×÷=()-]))`);
const val = (s) => parseFloat(s.replace(/\./g, '').replace(',', '.'));
function cadeias(t) {
  const out = []; let i = 0;
  while (i < t.length) {
    const m = new RegExp(NUM).exec(t.slice(i)); if (!m) break;
    let j = i + m.index; if (t[j - 1] === '(') j--;
    const antes = t.slice(Math.max(0, j - 6), j).trimEnd(); if (/[+−×÷]$/.test(antes)) { i = i + m.index + m[0].length; continue; }   // continuação de conta anterior
    let k = j, toks = [];
    for (;;) { const r = TOK.exec(t.slice(k)); if (!r) break; toks.push(r[1] !== undefined ? { n: val(r[1]), pct: !!r[2], s: r[1] + r[2] } : { op: r[3] }); k += r[0].length; }
    if (toks.some((x) => x.op === '=') && toks.filter((x) => x.n !== undefined).length >= 2) out.push(toks);
    i = Math.max(k, i + m.index + m[0].length);
  }
  return out;
}
function avaliar(toks) {
  const multip = toks.some((x) => x.op === '×' || x.op === '÷');
  let js = toks.map((x) => x.n !== undefined ? String(multip && x.pct ? x.n / 100 : x.n) : ({ '−': '-', '×': '*', '÷': '/' }[x.op] || x.op)).join(' ');
  return Function('return ' + js)();
}
let ok = 0, falhas = 0;
for (const c of cadeias(txt)) {
  const partes = []; let cur = [];
  c.forEach((x) => { if (x.op === '=') { partes.push(cur); cur = []; } else cur.push(x); }); partes.push(cur);
  if (partes.some((p) => !p.length || p[0].op && p[0].op !== '(' && p[0].op !== '-' && p[0].op !== '−')) continue;
  const texto = c.map((x) => x.s || x.op).join(' ');
  let v; try { v = partes.map(avaliar); } catch { continue; }
  for (let i = 1; i < v.length; i++) {
    const dir = partes[i].map((x) => x.s || '').join(''), dec = ((dir.match(/,(\d+)/) || [, ''])[1]).length;
    const tol = Math.max(0.5 * Math.pow(10, -dec), 1e-9) + 1e-9;
    const pctFim = partes[i].length === 1 && partes[i][0].pct && !partes[i - 1].some((x) => x.pct);
    const a = v[i - 1] * (pctFim ? 100 : 1);
    if (Math.abs(a - v[i]) <= tol || (pctFim && Math.abs(v[i - 1] - v[i]) <= tol)) ok++; else { falhas++; console.log('CONFERIR:', texto, '→', a, '≠', v[i]); }
  }
}
// contas armadas do quadro: cada "=" tem de bater com o que foi somado e subtraído acima dele
const deck = idx.slice(idx.indexOf("id:'a3-capa'"), idx.indexOf("id:'a3-fim'"));
for (const q of deck.match(/<ol class="conta">[\s\S]*?<\/ol>/g) || []) {
  let acc = null;
  for (const m of q.matchAll(/<li class="rev arm[^"]*">[\s\S]*?<b class="op">([^<]*)<\/b><b class="v">([^<]*)<\/b>/g)) {
    const op = m[1], v = val(m[2].replace(/R\$\s?|%/g, ''));
    if (op === '') acc = v; else if (op === '+') acc += v; else if (op === '−') acc -= v;
    else if (op === '=') { if (Math.abs(acc - v) < 0.005) ok++; else { falhas++; console.log('CONFERIR conta armada:', acc, '≠', m[2]); } acc = v; }
  }
}
console.log(ok + ' contas certas, ' + falhas + ' para conferir');
