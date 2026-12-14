// Servidor local de TESTE: serve o site e roda o backend.js do Apps Script num
// "Apps Script de mentira" (planilha em memória, gravada em testes/banco-local.json).
// Não toca na planilha real. Uso:  node testes/servidor-local.mjs [porta]
// O site usa este servidor quando aberto com ?api=local (ver AULA.api no index.html).
//
// Rotas extras só para teste:
//   POST /__falha  {"modo":"ok"|"cair"|"perder"}   cair = responde 503 sem processar;
//                                                   perder = processa e derruba a resposta
//   GET  /__banco                                    devolve a planilha inteira (JSON)
//   POST /__reset                                    apaga o banco local e recria o CONFIG de teste
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORTA = +(process.argv[2] || 8790);
const ARQ = path.join(RAIZ, 'testes', 'banco-local.json');
const FONTE = () => fs.readFileSync(path.join(RAIZ, 'apps-script', 'backend.js'), 'utf8');
export const SENHA_TESTE = 'Teste-Prof-123';
export const TURMA_TESTE = 'LOTUS7';

let banco = carregar();
let modoFalha = 'ok';
const cache = new Map();

function configInicial() {
  return { CONFIG: [['chave', 'valor', 'descricao'],
    ['turma', 'GES2', 'Código da turma'],
    ['codigo_turma', TURMA_TESTE, 'Código que o professor mostra para o primeiro acesso'],
    ['senha_professor', SENHA_TESTE, 'Senha do professor'],
    ['liberadas', '-', 'Atividades liberadas'],
    ['completo', 'NÃO', 'Site completo']] };
}
function carregar() { try { return JSON.parse(fs.readFileSync(ARQ, 'utf8')); } catch { return configInicial(); } }
function salvar() { fs.writeFileSync(ARQ, JSON.stringify(banco)); }

// ---------- Apps Script de mentira ----------
function criarSheet(nome) {
  const g = () => banco[nome] || (banco[nome] = []);
  const sheet = {
    getName: () => nome,
    getLastRow: () => { const r = g(); let n = r.length; while (n && r[n - 1].every(v => v === '' || v == null)) n--; return n; },
    getLastColumn: () => g().reduce((m, r) => Math.max(m, r.length), 0),
    setFrozenRows() { return sheet; }, setFrozenColumns() { return sheet; },
    getRange(r, c, nr = 1, nc = 1) {
      const rg = {
        getValues() { const out = []; for (let i = 0; i < nr; i++) { const lin = g()[r - 1 + i] || []; const o = []; for (let j = 0; j < nc; j++) o.push(lin[c - 1 + j] ?? ''); out.push(o); } return out; },
        setValues(v) {
          if (v.length !== nr || v.some(l => l.length !== nc)) throw new Error('setValues: tamanho não confere');
          for (let i = 0; i < nr; i++) { const rows = g(); while (rows.length < r + i) rows.push([]); const lin = rows[r - 1 + i];
            for (let j = 0; j < nc; j++) { let x = v[i][j]; if (typeof x === 'string' && x.startsWith("'")) x = x.slice(1); while (lin.length < c + j) lin.push(''); lin[c - 1 + j] = x; } }
          return rg;
        },
        setNumberFormat() { return rg; }, setFontWeight() { return rg; }, setBackground() { return rg; }, setFontColor() { return rg; }, setWrap() { return rg; }
      };
      return rg;
    }
  };
  return sheet;
}
const SS = {
  getName: () => 'Instituto Lótus — GES2 — Banco de Dados (LOCAL DE TESTE)',
  getSheetByName: n => (banco[n] ? criarSheet(n) : null),
  insertSheet: n => { banco[n] = []; return criarSheet(n); }
};
const toSigned = buf => Array.from(buf, b => (b > 127 ? b - 256 : b));
const Utilities = {
  DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
  computeDigest: (alg, s) => toSigned(crypto.createHash(alg).update(String(s), 'utf8').digest()),
  base64EncodeWebSafe: bytes => Buffer.from(bytes.map(b => (b < 0 ? b + 256 : b))).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'),
  getUuid: () => crypto.randomUUID(),
  formatDate: (d) => { const z = new Date(d.getTime() - 4 * 3600e3); const p = n => String(n).padStart(2, '0');
    return `${p(z.getUTCDate())}/${p(z.getUTCMonth() + 1)}/${z.getUTCFullYear()} ${p(z.getUTCHours())}:${p(z.getUTCMinutes())}:${p(z.getUTCSeconds())}`; },
  sleep: () => {}
};
const lockFake = { tryLock: () => true, waitLock: () => {}, releaseLock: () => {} };
const CacheService = { getScriptCache: () => ({
  get: k => { const e = cache.get(k); if (!e) return null; if (e.ate < Date.now()) { cache.delete(k); return null; } return e.v; },
  put: (k, v, s = 600) => cache.set(k, { v: String(v), ate: Date.now() + s * 1000 }),
  remove: k => cache.delete(k) }) };
const ContentService = { MimeType: { JSON: 'json' }, createTextOutput: t => ({ _t: t, setMimeType() { return this; } }) };

function rodar(fn, e) {
  // um contexto novo por pedido, como no Apps Script (variáveis globais zeradas a cada execução)
  const ctx = vm.createContext({ SpreadsheetApp: { getActiveSpreadsheet: () => SS }, Utilities, CacheService, ContentService,
    LockService: { getScriptLock: () => lockFake, getDocumentLock: () => lockFake }, Logger: { log: console.log }, Date, Math, JSON });
  vm.runInContext(FONTE(), ctx);
  const out = ctx[fn](e);
  salvar();
  return out._t;
}

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.pdf': 'application/pdf', '.css': 'text/css' };
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  const cors = { 'Access-Control-Allow-Origin': '*' };
  let corpo = '';
  req.on('data', c => (corpo += c));
  req.on('end', () => {
    try {
      if (u.pathname === '/__falha') { modoFalha = JSON.parse(corpo || '{}').modo || 'ok'; res.writeHead(200, cors); return res.end('{"ok":true}'); }
      if (u.pathname === '/__banco') { res.writeHead(200, { ...cors, 'Content-Type': 'application/json' }); return res.end(JSON.stringify(banco)); }
      if (u.pathname === '/__reset') { banco = configInicial(); cache.clear(); salvar(); res.writeHead(200, cors); return res.end('{"ok":true}'); }
      if (u.pathname === '/__config') { const b = JSON.parse(corpo || '{}'); const lin = banco.CONFIG.find(l => l[0] === b.chave); if (lin) lin[1] = b.valor; salvar(); res.writeHead(200, cors); return res.end('{"ok":true}'); }
      if (u.pathname === '/api') {
        if (modoFalha === 'cair') { res.writeHead(503, cors); return res.end('fora do ar'); }
        const e = req.method === 'POST' ? { postData: { contents: corpo } } : { parameter: Object.fromEntries(u.searchParams) };
        const txt = rodar(req.method === 'POST' ? 'doPost' : 'doGet', e);
        if (modoFalha === 'perder') { req.socket.destroy(); return; }
        res.writeHead(200, { ...cors, 'Content-Type': 'application/json; charset=utf-8' });
        return res.end(txt);
      }
      let f = path.join(RAIZ, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname));
      if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('404'); }
      res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(f).pipe(res);
    } catch (err) { console.error(err); res.writeHead(500, cors); res.end(JSON.stringify({ ok: false, erro: String(err) })); }
  });
}).listen(PORTA, () => console.log('Servidor local de teste em http://localhost:' + PORTA));
