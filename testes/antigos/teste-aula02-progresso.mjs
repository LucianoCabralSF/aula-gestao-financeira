// Teste do isolamento do progresso por aluno na Aula 02, SEM navegador: executa o script da página
// com um DOM de mentira e um localStorage/sessionStorage em memória, com dois alunos FICTÍCIOS no mesmo "navegador".
// Verifica: chaves separadas por aluno, nada gravado nas chaves da Aula 01, aluno anônimo separado,
// e que a Aula 01 mantém o progresso anterior (chaves "ges2-gfpn-*" intactas). Não substitui o ensaio no navegador real.
// Uso: node testes/teste-aula02-progresso.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const A2 = require('../aula-02-calculos.js');
const html = readFileSync(new URL('../aula-02.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const codigo = scripts[scripts.length - 1];
const NSLIDES = (html.match(/<section class="slide"/g) || []).length;
let ok = 0, falhas = 0;
function t(nome, atual, esperado) {
  if (JSON.stringify(atual) === JSON.stringify(esperado)) ok++;
  else { falhas++; console.log('FALHOU:', nome, 'atual=', JSON.stringify(atual), 'esperado=', JSON.stringify(esperado)); }
}

function memoria(ini = {}) {
  const d = { ...ini };
  return { d, getItem: k => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); }, removeItem: k => { delete d[k]; } };
}
// elemento de mentira: qualquer propriedade/método existe e devolve outro elemento de mentira
function stub(valores = {}) {
  const alvo = function () {};
  const el = new Proxy(alvo, {
    get(_, p) {
      if (p === Symbol.toPrimitive) return () => '';
      if (p in valores) return valores[p];
      if (p === 'classList') return { toggle() {}, add() {}, remove() {} };
      if (p === 'style') return { setProperty() {}, cssText: '' };
      if (p === 'dataset') return {};
      if (p === 'firstElementChild') return stub();
      if (p === 'clientWidth') return 1280;
      if (p === 'clientHeight') return 720;
      if (p === 'value') return '';
      if (p === 'checked') return false;
      if (p === 'tagName') return 'DIV';
      if (p === 'querySelectorAll') return () => [];
      return stub();
    },
    set(_, p, v) { valores[p] = v; return true; },
    apply() { return stub(); }
  });
  return el;
}
function abre(local, sessao) {
  const textos = {};
  const documento = {
    getElementById: id => (textos[id] = textos[id] || stub({ value: '', textContent: '' })),
    querySelectorAll: sel => (sel === '.slide' ? Array.from({ length: NSLIDES }, () => stub()) : []),
    querySelector: () => null,
    addEventListener() {},
    documentElement: stub()
  };
  const janela = { innerWidth: 1280, addEventListener() {} };
  const ctx = {
    document: documento, window: janela, localStorage: local, sessionStorage: sessao, A2,
    location: { href: 'http://localhost:8790/aula-02.html', origin: 'http://localhost:8790', pathname: '/aula-02.html' },
    QRCode: undefined, console
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(codigo, ctx);
  return { quem: textos.quem && textos.quem.textContent };
}

const sessao = (id, nome) => JSON.stringify({ token: 'tok-fake', expira: Date.now() + 3600e3, aluno: { id, nome, negocio: 'Ficticio' } });
// progresso preexistente da Aula 01 de cada aluno (chaves da Aula 01)
const local = memoria({
  'ges2-gfpn-r-a1diag-G2-AAAA': '{"em":1,"d":{"x":"aluno A aula 1"}}',
  'ges2-gfpn-r-a1diag-G2-BBBB': '{"em":1,"d":{"x":"aluno B aula 1"}}'
});
const antes = { ...local.d };

// aluno A no mesmo navegador
let ses = memoria({ 'ges2-gfpn-ses': sessao('G2-AAAA', 'Aluno Fictício A') });
let r = abre(local, ses);
t('A: nome exibido', /Aluno Fictício A/.test(r.quem), true);
const chavesA = Object.keys(local.d).filter(k => k.startsWith('ges2-a02-'));
t('A: grava só na chave própria', chavesA, ['ges2-a02-progresso-G2-AAAA']);

// aluno B no mesmo navegador (sessão trocada)
ses = memoria({ 'ges2-gfpn-ses': sessao('G2-BBBB', 'Aluno Fictício B') });
r = abre(local, ses);
t('B: nome exibido', /Aluno Fictício B/.test(r.quem), true);
t('B: chaves separadas', Object.keys(local.d).filter(k => k.startsWith('ges2-a02-')).sort(), ['ges2-a02-progresso-G2-AAAA', 'ges2-a02-progresso-G2-BBBB']);

// progresso de A não aparece para B e vice-versa
local.d['ges2-a02-progresso-G2-AAAA'] = JSON.stringify({ slide: 7, q1: { 0: 0 } });
local.d['ges2-a02-progresso-G2-BBBB'] = JSON.stringify({ slide: 2 });
abre(local, memoria({ 'ges2-gfpn-ses': sessao('G2-AAAA', 'Aluno Fictício A') }));
t('A volta ao slide 8 (índice 7) sem tocar em B', [JSON.parse(local.d['ges2-a02-progresso-G2-AAAA']).slide, JSON.parse(local.d['ges2-a02-progresso-G2-BBBB']).slide], [7, 2]);
abre(local, memoria({ 'ges2-gfpn-ses': sessao('G2-BBBB', 'Aluno Fictício B') }));
t('B continua no slide 3 (índice 2); respostas de A não vazam', [JSON.parse(local.d['ges2-a02-progresso-G2-BBBB']).slide, JSON.parse(local.d['ges2-a02-progresso-G2-BBBB']).q1], [2, undefined]);

// sem sessão: nada é gravado; a chave anônima compartilhada de versões anteriores é removida
local.d['ges2-a02-progresso-anonimo'] = JSON.stringify({ q1: { 0: 1 } });
const snapA = local.d['ges2-a02-progresso-G2-AAAA'];
r = abre(local, memoria());
t('sem sessão: avisa que não salva', /não é salvo/.test(r.quem), true);
t('sem sessão: chave anônima legada removida', 'ges2-a02-progresso-anonimo' in local.d, false);
// dois usuários sem sessão no mesmo perfil: nada compartilhado
const antesAnon = JSON.stringify(local.d);
abre(local, memoria());
abre(local, memoria());
t('dois usuários sem sessão: nenhuma chave nova/alterada', JSON.stringify(local.d), antesAnon);
t('sem sessão não toca no progresso de A', local.d['ges2-a02-progresso-G2-AAAA'], snapA);

// sessão expirada ou id malformado é tratada como anônimo
r = abre(local, memoria({ 'ges2-gfpn-ses': JSON.stringify({ expira: 1, aluno: { id: 'G2-AAAA', nome: 'X' } }) }));
t('sessão expirada = sem login', /Sem login/.test(r.quem), true);
t('sessão expirada não grava nada novo', Object.keys(local.d).filter(k => k.startsWith('ges2-a02-')).sort(), ['ges2-a02-progresso-G2-AAAA', 'ges2-a02-progresso-G2-BBBB']);
r = abre(local, memoria({ 'ges2-gfpn-ses': JSON.stringify({ expira: Date.now() + 1e6, aluno: { id: '../x"<', nome: 'X' } }) }));
t('id malformado = sem login', /Sem login/.test(r.quem), true);
t('id malformado não grava nenhuma chave nova', Object.keys(local.d).filter(k => k.startsWith('ges2-a02-')).sort(), ['ges2-a02-progresso-G2-AAAA', 'ges2-a02-progresso-G2-BBBB']);

// Aula 01 mantém o progresso anterior: nenhuma chave "ges2-gfpn-" foi criada, alterada ou apagada
const depois = Object.fromEntries(Object.entries(local.d).filter(([k]) => k.startsWith('ges2-gfpn-')));
t('chaves da Aula 01 intactas', depois, antes);
// a Aula 02 não grava o token nem a sessão
t('sem token gravado pela Aula 02', Object.entries(local.d).some(([k, v]) => k.startsWith('ges2-a02-') && /tok-fake/.test(v)), false);

t('a aula tem mais de 40 slides (versão rica)', NSLIDES > 40, true);
console.log(falhas ? `FALHAS: ${falhas} (ok: ${ok})` : `OK: ${ok} verificações passaram`);
process.exit(falhas ? 1 : 0);
