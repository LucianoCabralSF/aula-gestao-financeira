# Teste no navegador (Playwright + Chrome) da Aula 05. Uso:  py testes/e2e-aula05.py [pasta-para-prints]
# Sobe um servidor próprio na porta 8805 (raiz do repositório). A rota /aulas-liberadas.json pode ser simulada
# SÓ neste servidor de teste (o arquivo do repositório não é alterado):
#   real = arquivo do repo · a05 = {"liberadas":["a05"]} · erro = HTTP 500 · lento = responde a05 depois de 3 s
# Cobre: cliques por slide (professor), nada entra revelado, fonte mínima >= 20 px e nada fora do palco em 1280x720,
# sem corte em 1024x600 e 1024x768, simuladores com os números do gabarito e casos extremos, quizzes (erro e acerto),
# decisão, plano, flashcards, split payment, versão liberada (21 slides, tudo aberto, sem transição, sem QR/dinâmicas/intervalo),
# ?prof, falha e demora do JSON, celular 375 px sem rolagem lateral, reduced-motion, tema, caderno (PDF e .xlsx,
# conferido com openpyxl e, se houver Excel no Windows, recalculado no Excel) e nenhum erro de JS.
import sys, os, json, time, threading, subprocess, tempfile, zipfile, shutil
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORTA = 8805
U = f'http://localhost:{PORTA}/aula-05.html'
SHOT = sys.argv[1] if len(sys.argv) > 1 else None
TMP = tempfile.mkdtemp(prefix='e2e-aula05-')
MODO = {'v': 'real'}

class H(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.split('?')[0] == '/aulas-liberadas.json' and MODO['v'] != 'real':
            if MODO['v'] == 'erro':
                self.send_response(500); self.end_headers(); return
            if MODO['v'] == 'lento': time.sleep(3)
            b = json.dumps({'liberadas': ['a05']}).encode()
            self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers()
            try: self.wfile.write(b)
            except Exception: pass
            return
        return super().do_GET()

srv = ThreadingHTTPServer(('127.0.0.1', PORTA), partial(H, directory=RAIZ))
threading.Thread(target=srv.serve_forever, daemon=True).start()

erros, falhas, log = [], [], []
def ok(c, t): (log if c else falhas).append(('ok  ' if c else 'FALHA ') + t)
def escuta(pg, rot):
    pg.on('pageerror', lambda e: erros.append(rot + ' pageerror: ' + str(e)))
    pg.on('console', lambda m: erros.append(rot + ' console: ' + m.text) if m.type == 'error' and 'fonts.g' not in m.text and 'favicon' not in m.text and 'Failed to load resource' not in m.text else None)
    pg.on('response', lambda r: erros.append(rot + ' http ' + str(r.status) + ': ' + r.url) if r.status >= 400 and 'favicon' not in r.url and 'aulas-liberadas' not in r.url else None)

EXP = [0, 0, 4, 6, 3, 6, 3, 4, 5, 3, 0, 0, 1, 3, 5, 4, 4, 3, 0, 0, 0, 4, 0, 0, 4]   # cliques por slide (professor)
SOPROF = [2, 11, 13, 20]
CERTA = {'a5q1': [1, 2, 0], 'a5q2': [2, 1, 0, 2], 'a5aval': [1, 2, 0, 1]}
MEDE = r"""() => {
  const sl = document.querySelector('.slide.on'), st = sl.firstElementChild, deck = document.getElementById('deck');
  const s = parseFloat(getComputedStyle(deck).getPropertyValue('--s')) || 1;
  const R = st.getBoundingClientRect(); let minF = 999, minEl = '', fora = [];
  st.querySelectorAll('*').forEach(el => {
    if (el.closest('.marca') || el.closest('[hidden]')) return;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') return;
    const temTxt = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || /INPUT|SELECT|BUTTON/.test(el.tagName);
    if (temTxt) { const f = parseFloat(cs.fontSize) * s; if (f < minF) { minF = f; minEl = el.tagName + ' ' + (el.textContent || el.value || '').trim().slice(0, 40); } }
    if (r.left < R.left - 1 || r.right > R.right + 1 || r.top < R.top - 1 || r.bottom > R.bottom + 1) fora.push(el.tagName + '.' + el.className + ' ' + (el.textContent || '').trim().slice(0, 30));
  });
  return { id: sl.id, minF: Math.round(minF * 10) / 10, minEl, fora: fora.slice(0, 4), revs: sl.querySelectorAll('.rev').length, vis: sl.querySelectorAll('.rev.vis').length };
}"""
pos = lambda pg: pg.text_content('#pos').strip()
txt = lambda pg, sel: (pg.text_content(sel) or '').strip()

def abre(pg, url, espera=None):
    pg.goto(url); pg.wait_for_function("() => !document.body.classList.contains('carregando')", timeout=6000); pg.wait_for_timeout(espera or 250)

def interage(pg, sid):
    """Com o slide todo revelado: usa as atividades antes de medir (estado mais cheio)."""
    if pg.query_selector('.slide.on [data-quiz]'):
        qid = pg.get_attribute('.slide.on [data-quiz]', 'data-quiz')
        for q, c in enumerate(CERTA[qid]):
            pg.click(f'.slide.on .quiz > .row button:nth-child({q+1})')
            pg.click(f'.slide.on .qq[data-n="{q}"] .opt[data-k="{(c+1)%3}"]')
            e = pg.get_attribute(f'.slide.on .qq[data-n="{q}"] .opt[data-k="{(c+1)%3}"]', 'class')
            ok('errada' in e and txt(pg, f'.slide.on .qq[data-n="{q}"] .fb').startswith('✘'), f'{qid} q{q+1}: erro marcado com dica')
            pg.click(f'.slide.on .qq[data-n="{q}"] .opt[data-k="{c}"]')
            ok('certa' in pg.get_attribute(f'.slide.on .qq[data-n="{q}"] .opt[data-k="{c}"]', 'class') and txt(pg, f'.slide.on .qq[data-n="{q}"] .fb').startswith('✔'), f'{qid} q{q+1}: acerto com feedback')
            m = pg.evaluate(MEDE); ok(m['minF'] >= 19.9 and not m['fora'], f'{sid} questão {q+1} respondida: fonte {m["minF"]}px ({m["minEl"]}), fora {m["fora"]}')
        ok(txt(pg, '.slide.on .placar') == f'Certas de primeira: 0 de {len(CERTA[qid])}', f'{qid}: placar conta só o de primeira ({txt(pg, ".slide.on .placar")})')
    if sid == 'a5-s18':
        pg.click('#decide .opt[data-v="emp"]'); pg.click('#decide .opt[data-v="sobra"]'); pg.fill('#dMud', 'as vendas de bebidas não subirem em março')
        ok('13 meses' in txt(pg, '#dFb') and '−R$ 62,77' in txt(pg, '#dFb'), 'decisão: feedback do empréstimo')
    if sid == 'a5-s21':
        for k, v in {'pOque': 'Juntar reserva de capital de giro', 'pQuanto': 'R$ 3.250', 'pAte': 'julho de 2027', 'pMedir': 'saldo toda segunda',
                     'pA1': 'Guardar R$ 500 todo dia 5', 'pQ1': 'todo dia 5', 'pC1': 'R$ 0', 'pA2': 'Cobrar o Mercadinho em dia', 'pQ2': 'dia 7', 'pC2': 'R$ 0',
                     'pA3': 'Pedir expositor em comodato', 'pQ3': 'fevereiro', 'pC3': 'R$ 0', 'pInd': 'menor saldo previsto dos próximos 15 dias', 'pRev': 'toda segunda'}.items():
            pg.fill('#' + k, v)
    if sid == 'a5-s24':
        pg.click('#fCard'); ok(not pg.is_hidden('#fVerso'), 'flashcard vira no clique')

def percorre(pg, rot, esperado, interagir=True, medir_fonte=True):
    cliques = []
    for k in range(len(esperado)):
        info0 = pg.evaluate(MEDE); sid = info0['id']; n = 0
        if esperado is EXP: ok(info0['vis'] == 0, f'{rot} {sid}: entra com tudo escondido')
        while True:
            antes = pos(pg)
            info = pg.evaluate(MEDE)
            if info['revs'] == info['vis']:
                if interagir: interage(pg, sid)
                pg.wait_for_timeout(650)
                m = pg.evaluate(MEDE)
                ok((m['minF'] >= 19.9 or not medir_fonte) and not m['fora'], f'{rot} {sid} tudo revelado: fonte {m["minF"]}px ({m["minEl"]}), fora {m["fora"]}')
                if SHOT: pg.screenshot(path=os.path.join(SHOT, f'{rot}-{sid}.png'))
            if pg.is_disabled('#prox'): break
            pg.click('#prox'); pg.wait_for_timeout(90)
            if pos(pg) != antes:
                ok(info['revs'] == info['vis'], f'{rot} {sid}: só passou depois de revelar tudo'); break
            n += 1
            if n > 40: ok(False, f'{rot} {sid}: laço'); break
        cliques.append(n)
    return cliques

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    # ================= 1. Professor/aula 1280x720 =================
    c = b.new_context(viewport={'width': 1280, 'height': 720}, accept_downloads=True); pg = c.new_page(); escuta(pg, '1280')
    abre(pg, U)
    ok(pg.get_attribute('body', 'data-versao') == 'aula' and pos(pg) == '1 / 25', f'JSON do repo (lista vazia): versão da aula com 25 slides ({pos(pg)})')
    cl = percorre(pg, '1280', EXP)
    ok(cl == EXP, f'cliques por slide {cl}')
    ok(pg.is_disabled('#prox') and pos(pg) == '25 / 25', 'último slide: Próximo desliga depois de revelar tudo')
    pg.click('#ant'); pg.wait_for_timeout(500); m = pg.evaluate(MEDE); ok(pos(pg) == '24 / 25', 'Anterior volta')
    for _ in range(3): pg.click('#ant'); pg.wait_for_timeout(60)
    m = pg.evaluate(MEDE); ok(m['id'] == 'a5-s21', 'Anterior chega ao 21')
    for _ in range(4): pg.click('#ant'); pg.wait_for_timeout(60)
    m = pg.evaluate(MEDE); ok(m['id'] == 'a5-s17' and m['vis'] == m['revs'] == 4, f'Anterior: slide 17 volta todo revelado ({m["vis"]}/{m["revs"]})')
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(150); ok(pg.evaluate(MEDE)['id'] == 'a5-s18', 'seta direita passa')
    ok(pg.evaluate(MEDE)['vis'] == 0, 'slide 18 entra escondido pela seta')
    # ---- simuladores (números do gabarito) ----
    def vai(sid): abre(pg, U + '?t=' + str(time.time()) + '#' + sid); ok(pg.evaluate(MEDE)['id'] == sid, f'abre direto em #{sid}')
    vai('a5-s7')
    ok([txt(pg, '#rP'), txt(pg, '#rB'), txt(pg, '#rO')] == ['R$ 690,00', 'R$ 1.725,00', 'R$ 2.760,00'], 'cenários: 690 / 1.725 / 2.760')
    ok('R$ 2.070,00' in txt(pg, '#rM') and 'R$ 1.000,00' in txt(pg, '#rM') and 'R$ 345,00' in txt(pg, '#rM'), 'cenários: meta 2.070, falta 1.000 (+345)')
    pg.fill('#sP', '8000'); ok(txt(pg, '#rP') == '−R$ 690,00' and 'prejuízo' in txt(pg, '#rN') and 'pessimista' in txt(pg, '#rN'), 'cenários: abaixo do PE mostra prejuízo')
    pg.fill('#sP', '20000'); ok('ordem' in txt(pg, '#rN'), 'cenários: ordem trocada avisa')
    pg.fill('#sP', ''); ok(txt(pg, '#rP') == '—' and 'Preencha' in txt(pg, '#rN'), 'cenários: campo vazio')
    pg.fill('#sP', '12.000'); ok(txt(pg, '#rP') == 'R$ 690,00', 'cenários: aceita 12.000 com ponto')
    vai('a5-s8'); t8 = txt(pg, '.slide.on'); ok(all(x in t8 for x in ['2.160', '8.554,57', '2.554,57', '42,58%']), 'juros simples 2.160, compostos 8.554,57, 42,58% a.a.')
    vai('a5-s9'); t9 = txt(pg, '.slide.on'); ok(all(x in t9 for x in ['602,77', '7.233,24', '1.233,24', '5.700', '58,29%']), 'slide 9: parcela, total, juros, liberado, CET')
    vai('a5-s10')
    ok(txt(pg, '#cParc') == '12 × R$ 602,77' and txt(pg, '#cTot') == 'R$ 7.233,24' and 'R$ 1.233,24' in txt(pg, '#cTotT') and txt(pg, '#cCet') == '58,29%', f'crédito: 602,77 · 7.233,24 · 1.233,24 · CET 58,29% ({txt(pg, "#cCet")})')
    ok('42,58%' in txt(pg, '#cCetT') and 'R$ 5.700,00' in txt(pg, '#cCetT'), 'crédito: taxa 42,58% e cai 5.700')
    pg.fill('#cT', '0'); ok(txt(pg, '#cParc') == '12 × R$ 500,00' and 'Juros zero' in txt(pg, '#cMsg'), f'crédito taxa 0: parcela 500 e CET só dos custos ({txt(pg, "#cCet")})')
    pg.fill('#cT', '3'); pg.fill('#cC', '6000'); ok('não sobra' in txt(pg, '#cMsg') and txt(pg, '#cCet') == '—', 'crédito: custos >= valor avisa')
    pg.fill('#cC', '300'); pg.fill('#cN', '1'); ok('Uma parcela' in txt(pg, '#cMsg') and txt(pg, '#cParc') == '1 × R$ 6.180,00', f'crédito 1 parcela ({txt(pg, "#cCet")})')
    pg.fill('#cN', '60'); ok(txt(pg, '#cParc') == '60 × R$ 216,80' and pg.is_hidden('#cMsg'), 'crédito 60 parcelas: 216,80')
    pg.fill('#cN', '61'); ok('1 a 60' in txt(pg, '#cMsg'), 'crédito 61 parcelas: aviso')
    vai('a5-s14')
    ok(txt(pg, '#rMes') == '7º mês' and txt(pg, '#rSal') == 'R$ 3.563,63' and '3.045,36' in txt(pg, '#rSalT'), 'reserva: 7º mês, 3.563,63 (6º: 3.045,36)')
    pg.fill('#rTx', '0'); ok(txt(pg, '#rSal') == 'R$ 3.500,00' and txt(pg, '#rMes') == '7º mês', 'reserva sem rendimento: 3.500')
    pg.fill('#rTx', '1'); ok(txt(pg, '#rSal') == 'R$ 3.606,77', 'reserva 1%: 3.606,77')
    pg.fill('#rDep', '0'); ok(txt(pg, '#rMes') == 'Nunca chega', 'reserva depósito 0: nunca chega')
    pg.fill('#rDep', '500'); pg.fill('#rMeta', '0'); ok(txt(pg, '#rMes') == 'Já chegou', 'reserva meta 0')
    vai('a5-s16')
    ok(txt(pg, '#spLiq') == 'R$ 13.500,00' and 'R$ 15.000,00' in txt(pg, '#spLiqT') and 'R$ 1.500,00' in txt(pg, '#spLiqT'), 'split: entra 13.500 (hoje 15.000; 1.500 saem na hora)')
    ok(txt(pg, '#spCg') == 'R$ 1.750,00' and '35 dias' in txt(pg, '#spCgT') and 'bad' in pg.get_attribute('#spCgC', 'class'), 'split: capital de giro a mais 1.750 (35 dias)')
    ok(txt(pg, '#spBol') == 'R$ 0,00' and 'R$ 1.500,00' in txt(pg, '#spBolT'), 'split: some o boleto de 1.500 do dia 20')
    ok('R$ 5.000,00' in txt(pg, '#spN') and 'muda só a data' in txt(pg, '#spN') and 'bad' in pg.get_attribute('#spN', 'class'), 'split: falta 3.250 → 5.000')
    pg.fill('#spP', '30'); ok(txt(pg, '#spCg') == 'R$ 250,00' and 'R$ 3.500,00' in txt(pg, '#spN'), 'split: prazo 30 → +250 (3.500)')
    pg.fill('#spP', '35'); ok(txt(pg, '#spCg') == 'R$ 0,00' and 'nada muda' in txt(pg, '#spN'), 'split: prazo 35 → nada muda na média')
    pg.fill('#spP', '60'); ok(txt(pg, '#spCg') == '−R$ 1.250,00' and 'ok' in pg.get_attribute('#spCgC', 'class') and 'alívio' in txt(pg, '#spCgT') and 'melhora' in txt(pg, '#spN') and 'R$ 1.250,00' in txt(pg, '#spN'), 'split: prazo 60 → alívio de 1.250')
    pg.fill('#spP', '2,5'); ok(txt(pg, '#spCg') == '—' and '180 dias' in txt(pg, '#spN'), 'split: prazo quebrado avisa')
    pg.fill('#spP', '181'); ok(txt(pg, '#spLiq') == '—' and '180 dias' in txt(pg, '#spN'), 'split: prazo 181 avisa')
    pg.fill('#spP', '0'); pg.fill('#spA', '0'); ok(txt(pg, '#spLiq') == 'R$ 15.000,00' and txt(pg, '#spCg') == 'R$ 0,00' and 'nada muda no caixa' in txt(pg, '#spN') and 'sem imposto' in txt(pg, '#spBolT'), 'split: alíquota 0 → nada muda')
    pg.fill('#spA', '60'); ok(txt(pg, '#spLiq') == '—' and '50%' in txt(pg, '#spN'), 'split: alíquota 60% avisa')
    pg.fill('#spA', '10'); pg.fill('#spV', '0'); ok(txt(pg, '#spLiq') == 'R$ 0,00' and 'Sem vendas' in txt(pg, '#spN'), 'split: vendas 0 → nada a reter')
    pg.fill('#spV', 'abc'); ok(txt(pg, '#spLiq') == '—' and 'vendas' in txt(pg, '#spN'), 'split: vendas inválidas avisam')
    pg.fill('#spV', '2000000000'); ok(txt(pg, '#spLiq') == '—' and '1 bilhão' in txt(pg, '#spN'), 'split: vendas absurdas avisam')
    pg.fill('#spV', '1.000.000.000'); pg.fill('#spA', '50'); pg.fill('#spP', '180'); ok(txt(pg, '#spLiq') == 'R$ 500.000.000,00' and txt(pg, '#spCg') == '−R$ 2.416.666.666,67', f'split: limite máximo calcula ({txt(pg, "#spCg")})')
    pg.fill('#spV', '15.000'); pg.fill('#spA', '10'); pg.fill('#spP', '0'); ok(txt(pg, '#spCg') == 'R$ 1.750,00', 'split: aceita 15.000 com ponto e volta ao padrão')
    m = pg.evaluate(MEDE); ok(m['minF'] >= 19.9 and not m['fora'], f'split: slide cabe e fonte {m["minF"]}px, fora {m["fora"]}')
    vai('a5-s15'); t15 = txt(pg, '.slide.on'); ok(all(x in t15 for x in ['IBS', 'CBS', 'duas etapas', 'DAS', 'março de 2027', 'contador', 'LC 214/2025']), 'split: slide 15 com o que é certo e o que está em definição')
    vai('a5-s17')
    ok(txt(pg, '#eMc') == 'R$ 690,00' and txt(pg, '#eSob') == '−R$ 62,77' and txt(pg, '#eRet') == '13,4 meses', 'expositor base/empréstimo: 690, −62,77, 13,4 meses')
    pg.click('[data-ev="1000"]'); ok(txt(pg, '#eSob') == '−R$ 407,77', 'expositor pessimista com empréstimo: −407,77')
    pg.click('[data-ev="3000"]'); ok(txt(pg, '#eSob') == 'R$ 282,23', 'expositor otimista: +282,23')
    pg.click('[data-ev="2000"]'); pg.select_option('#eF', 'loja'); ok(txt(pg, '#eSob') == '−R$ 60,00' and '1,96%' in txt(pg, '#eSobT') and txt(pg, '#eRet') == '11,1 meses', '"10x sem juros": −60, juros embutidos 1,96% a.m., 11,1 meses')
    pg.select_option('#eF', 'avista'); ok(txt(pg, '#eSob') == 'R$ 540,00' and '9 meses' in txt(pg, '#eSobT') and txt(pg, '#eRet') == '10,0 meses', 'à vista: 540, juntar 9 meses, retorno 10,0')
    pg.fill('#eV', '400'); ok(txt(pg, '#eRet') == 'Não se paga', 'expositor: sobra <= 0 não se paga')
    vai('a5-s22'); t20 = txt(pg, '.slide.on'); ok(all(x in t20 for x in ['1.725', '1.449', '−276', '14.200']), 'previsto × realizado: 1.725 / 1.449 / −276')
    # placar de primeira
    vai('a5-s19'); pg.click('.slide.on .qq[data-n="0"] .opt[data-k="2"]'); ok(txt(pg, '.slide.on .placar') == 'Certas de primeira: 1 de 4', 'placar: acerto de primeira conta')
    pg.click('.slide.on .quiz > .row button:nth-child(4)'); ok('split payment' in txt(pg, '.slide.on .qq[data-n="3"] h3').lower(), 'atividade 2: questão 4 é a do split payment')
    # tema
    pg.click('#tema'); ok(pg.get_attribute('html', 'data-theme') == 'dark', 'tema escuro');
    if SHOT: pg.screenshot(path=os.path.join(SHOT, 'tema-escuro-s19.png'))
    pg.click('#tema')
    # QR do slide 2 sem ?prof
    abre(pg, U + '?prof#a5-s2'); pg.wait_for_timeout(600)
    ok(pg.get_attribute('body', 'data-versao') == 'prof' and txt(pg, '#modo') == 'Professor', '?prof: versão do professor')
    ok(txt(pg, '#url').endswith('/aula-05.html') and 'prof' not in txt(pg, '#url'), f'QR aponta para a página sem ?prof ({txt(pg, "#url")})')
    ok(pg.query_selector('#qr canvas, #qr img') is not None, 'QR desenhado')
    c.close()

    # ================= 2. Versão liberada (cópia do JSON com a05 só neste servidor) =================
    MODO['v'] = 'a05'
    c = b.new_context(viewport={'width': 1280, 'height': 720}); pg = c.new_page(); escuta(pg, 'lib')
    abre(pg, U)
    ok(pg.get_attribute('body', 'data-versao') == 'liberada' and pos(pg) == '1 / 21' and txt(pg, '#modo') == 'Versão de estudo', f'liberada: 21 slides e "Versão de estudo" ({pos(pg)})')
    ids = pg.evaluate("() => [...document.querySelectorAll('.slide')].map(s => s.id)")
    ok(not any(f'a5-s{n}' in ids for n in SOPROF) and pg.query_selector('#qr') is None and pg.query_selector('.crono') is None and pg.query_selector('[data-soprof]') is None, 'liberada: sem QR, sem acesso, sem dinâmicas, sem intervalo')
    ok(len(pg.query_selector_all('[data-quiz]')) == 3 and pg.query_selector('#fCard') and pg.query_selector('#bCadXlsx') and pg.query_selector('#cV') and pg.query_selector('#spV') and 'a5-s15' in ids, 'liberada: quizzes, flashcards, simuladores (com o split) e caderno ficam')
    ok(pg.evaluate("() => getComputedStyle(document.querySelector('.slide')).transitionDuration") in ('0s', '0s, 0s'), 'liberada: sem transição')
    cl = percorre(pg, 'lib', [0] * 21)
    ok(cl == [0] * 21, f'liberada: cada slide abre completo (cliques {cl})')
    pg.click('#ant'); pg.wait_for_timeout(100); ok(pos(pg) == '20 / 21', 'liberada: Anterior')
    abre(pg, U + '?h=11#a5-s11'); ok(pg.evaluate(MEDE)['id'] == 'a5-s12', 'liberada: link para slide só do professor cai no seguinte')
    abre(pg, U + '?prof'); ok(pg.get_attribute('body', 'data-versao') == 'prof' and pos(pg) == '1 / 25', '?prof com a05 liberada: versão do professor (25)')
    c.close()
    MODO['v'] = 'erro'
    c = b.new_context(viewport={'width': 1280, 'height': 720}); pg = c.new_page(); escuta(pg, 'erro')
    abre(pg, U); ok(pg.get_attribute('body', 'data-versao') == 'aula' and pos(pg) == '1 / 25', 'JSON com erro: versão da aula')
    MODO['v'] = 'lento'
    t0 = time.time(); abre(pg, U); dt = time.time() - t0
    ok(pg.get_attribute('body', 'data-versao') == 'aula' and pos(pg) == '1 / 25' and dt < 2.8, f'JSON lento (3 s): versão da aula em {dt:.1f} s')
    c.close(); MODO['v'] = 'real'

    # ================= 3. Telas menores: nada cortado =================
    for (w, h) in [(1024, 600), (1024, 768), (1366, 768)]:
        c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); escuta(pg, f'{w}x{h}')
        abre(pg, U); percorre(pg, f'{w}x{h}', EXP, interagir=False, medir_fonte=(w >= 1280))
        log.append(f'{w}x{h}: menor fonte efetiva medida (só registro) = ' + str(pg.evaluate("() => (parseFloat(getComputedStyle(document.getElementById('deck')).getPropertyValue('--min'))*parseFloat(getComputedStyle(document.getElementById('deck')).getPropertyValue('--s'))).toFixed(1)")) + ' px')
        c.close()
    # reduced motion
    c = b.new_context(viewport={'width': 1280, 'height': 720}, reduced_motion='reduce'); pg = c.new_page(); abre(pg, U)
    ok(pg.evaluate("() => getComputedStyle(document.querySelector('.rev')).transitionDuration") == '0s', 'reduced-motion: sem transição'); c.close()

    # ================= 4. Celular 375 px =================
    for modo, total in [('real', 25), ('a05', 21)]:
        MODO['v'] = modo
        c = b.new_context(viewport={'width': 375, 'height': 812}, is_mobile=True, has_touch=True); pg = c.new_page(); escuta(pg, '375-' + modo)
        abre(pg, U); larg = []; guard = 0
        while guard < 200:
            guard += 1
            larg.append(pg.evaluate("() => Math.max(document.documentElement.scrollWidth, document.querySelector('.slide.on').scrollWidth, document.querySelector('.slide.on .stage').scrollWidth)"))
            d = pg.evaluate("() => [...document.querySelectorAll('.slide.on .rev:not(.vis)')].filter(e => getComputedStyle(e).display !== 'none').length")
            if d: ok(False, f'375 {modo}: .rev escondido ocupa espaço em {pg.evaluate(MEDE)["id"]}')
            if pg.is_disabled('#prox'): break
            pg.tap('#prox'); pg.wait_for_timeout(90)
        ok(max(larg) <= 375, f'375 {modo}: sem rolagem lateral (máx {max(larg)} px)')
        ok(pos(pg) == f'{total} / {total}', f'375 {modo}: percorreu até o fim ({pos(pg)})')
        if SHOT: pg.screenshot(path=os.path.join(SHOT, f'375-{modo}-fim.png'), full_page=True)
        c.close()
    MODO['v'] = 'real'

    # ================= 5. Caderno: PDF e .xlsx (com login simulado da Aula 01) =================
    c = b.new_context(viewport={'width': 1280, 'height': 720}, accept_downloads=True); pg = c.new_page(); escuta(pg, 'caderno')
    pg.add_init_script("""(() => { window.__prints = 0; window.print = () => { window.__prints++ };
      if (!localStorage.getItem('ges2-gfpn-ses')) {
        localStorage.setItem('ges2-gfpn-ses', JSON.stringify({ aluno: { id: 'teste05', nome: 'Aluno Teste' }, expira: Date.now() + 36e5 }));
        localStorage.setItem('ges2-a02-progresso-teste05', JSON.stringify({ slide: 15, q1: { 0: 0, 1: 0, 2: 2 }, q2: { 0: 0 }, dec: { acao: 'nego', ind: 'atraso' } }));
        localStorage.setItem('ges2-a04-progresso-teste05', JSON.stringify({ a4q1: { r: { 0: 1, 1: 0 } }, a4dec: { escolha: 'cobrar antes' } }));
      } })()""")
    abre(pg, U + '#a5-s21')
    pg.fill('#pOque', 'Juntar reserva de capital de giro'); pg.fill('#pA1', 'Guardar R$ 500 todo dia 5'); pg.fill('#pInd', 'menor saldo previsto')
    abre(pg, U + '?r=1#a5-s21'); ok(pg.input_value('#pOque') == 'Juntar reserva de capital de giro', 'plano salvo no aparelho (com login) e reaberto')
    abre(pg, U + '?r=2#a5-s12'); pg.click('.slide.on .qq[data-n="0"] .opt[data-k="1"]')
    abre(pg, U + '?r=3#a5-s18'); pg.click('#prox'); pg.click('#prox'); pg.wait_for_timeout(600); pg.click('#decide .opt[data-v="loja"]'); pg.click('#decide .opt[data-v="geladas"]')
    abre(pg, U + '?r=4#a5-s25'); pg.click('#bCadPdf'); pg.wait_for_timeout(600)
    ok(not pg.is_hidden('#caderno') and pg.evaluate('window.__prints') == 1, 'caderno: abre a prévia e chama a impressão')
    tc = txt(pg, '#cadConteudo')
    ok('Juntar reserva de capital de giro' in tc and 'Guardar R$ 500 todo dia 5' in tc, 'caderno: plano de ação')
    ok('Atividade 1 · caixa × competência e datas: 2 de 3' in tc and 'Pedir ao Rio Negro' in tc, 'caderno: Aula 02 lida do aparelho (2 de 3, decisão)')
    ok('Aula 03' in tc and 'Nada salvo neste aparelho' in tc, 'caderno: Aula 03 ausente tratada')
    ok('Atividade 1: 2 questões respondidas' in tc and 'cobrar antes' in tc, 'caderno: Aula 04 lida de forma genérica')
    ok('Atividade 1 · juros e crédito: 1 de 3' in tc and 'Comprar agora com a loja' in tc and 'Meus cenários de fevereiro' in tc and 'CET 58,29%' in tc and 'Meu split payment (hipótese de ensino)' in tc and 'capital de giro a mais R$ 1.750,00' in tc, 'caderno: Aula 05 (quiz, decisão, simulações com o split)')
    ok('Previsto × realizado' in tc and 'teste05' not in tc and 'Aluno Teste' not in tc, 'caderno: resumo do curso e nenhum nome/id do aluno')
    pg.emulate_media(media='print'); pdf = os.path.join(TMP, 'caderno.pdf'); pg.pdf(path=pdf, format='A4'); pg.emulate_media(media='screen')
    try:
        import fitz
        d = fitz.open(pdf); tpdf = ''.join(pg_.get_text() for pg_ in d)
        ok(1 <= len(d) <= 3 and 'MEU CADERNO' in tpdf.upper() and 'Próximo' not in tpdf and 'Juntar reserva' in tpdf, f'PDF do caderno: {len(d)} página(s), só o caderno')
        if SHOT:
            for k, pg_ in enumerate(d): pg_.get_pixmap(dpi=70).save(os.path.join(SHOT, f'caderno-pdf-p{k+1}.png'))
        d.close()
    except ImportError: ok(False, 'PyMuPDF ausente')
    pg.keyboard.press('Escape'); ok(pg.is_hidden('#caderno'), 'caderno: Esc fecha')
    with pg.expect_download() as dl: pg.click('#bCadXlsx')
    ok(dl.value.suggested_filename == 'caderno-ges2.xlsx', 'planilha: nome caderno-ges2.xlsx')
    xl = os.path.join(TMP, 'caderno-ges2.xlsx'); dl.value.save_as(xl)
    # sem login: aviso
    c2 = b.new_context(viewport={'width': 1280, 'height': 720}); p2 = c2.new_page(); abre(p2, U + '#a5-s25'); p2.evaluate('window.print=()=>{}'); p2.click('#bCadPdf'); p2.wait_for_timeout(300)
    ok('Sem login da Aula 01' in txt(p2, '#cadConteudo'), 'caderno sem login: avisa'); c2.close()
    # caderno no celular
    c2 = b.new_context(viewport={'width': 375, 'height': 812}, is_mobile=True); p2 = c2.new_page(); abre(p2, U + '#a5-s25'); p2.evaluate('window.print=()=>{}'); p2.click('#bCadPdf'); p2.wait_for_timeout(300)
    ok(p2.evaluate("() => document.getElementById('caderno').scrollWidth") <= 375, 'caderno no celular: sem rolagem lateral'); c2.close()
    c.close(); b.close()

# ================= 6. Conferência do .xlsx baixado =================
import openpyxl, datetime
z = zipfile.ZipFile(xl); ok(z.testzip() is None, 'xlsx: zip íntegro (CRC)')
bruto = b''.join(z.read(n) for n in z.namelist()).decode('utf-8')
ok('teste05' not in bruto and 'Aluno Teste' not in bruto and '@' not in bruto, 'xlsx: nenhum dado pessoal')
wb = openpyxl.load_workbook(xl); wv = openpyxl.load_workbook(xl, data_only=True)
ok(wb.sheetnames == ['Leia-me', 'Fluxo de caixa', 'Custos', 'Preço', 'DRE e PE', 'Indicadores', 'Orçamento', 'Juros e CET', 'Reserva', 'Expositor', 'Split payment', 'Plano de ação'], 'xlsx: 12 abas')
nform = sum(1 for ws in wb.worksheets for r in ws.iter_rows() for cc in r if isinstance(cc.value, str) and cc.value.startswith('='))
ok(nform >= 300, f'xlsx: {nform} fórmulas')
ESP = {('Fluxo de caixa', 'E13'): 685, ('Custos', 'B6'): 11085, ('Custos', 'B19'): 13100, ('Custos', 'B20'): 3450, ('Custos', 'B21'): 6900, ('Custos', 'B22'): 0.345,
       ('Preço', 'B10'): 10, ('Preço', 'B14'): 1.2, ('DRE e PE', 'B8'): 3450, ('DRE e PE', 'B10'): 10000, ('DRE e PE', 'B13'): 16000,
       ('Indicadores', 'B18'): 3.67, ('Indicadores', 'B20'): 0.89, ('Indicadores', 'B21'): 0.195, ('Indicadores', 'B23'): 0.1568,
       ('Orçamento', 'D7'): 690, ('Orçamento', 'D8'): 1725, ('Orçamento', 'D10'): 2760, ('Orçamento', 'D9'): 2070, ('Orçamento', 'D11'): 1449, ('Orçamento', 'B13'): -276,
       ('Juros e CET', 'B10'): 2160, ('Juros e CET', 'B11'): 8554.57, ('Juros e CET', 'B14'): 602.77, ('Juros e CET', 'B15'): 7233.24, ('Juros e CET', 'B16'): 1233.24,
       ('Juros e CET', 'B18'): 0.5829, ('Juros e CET', 'F9'): 0.0196, ('Juros e CET', 'F15'): 9521.25, ('Reserva', 'B6'): 7, ('Reserva', 'B7'): 3563.63, ('Reserva', 'B15'): 3045.36,
       ('Expositor', 'E10'): -407.77, ('Expositor', 'E11'): -62.77, ('Expositor', 'F11'): -60, ('Expositor', 'G11'): 10,
       ('Split payment', 'B9'): 1500, ('Split payment', 'B10'): 13500, ('Split payment', 'B11'): 35, ('Split payment', 'B12'): 1750, ('Split payment', 'B13'): 5000}
for (sh, ref), v in ESP.items():
    got = wv[sh][ref].value; tol = 0.00005 if abs(v) < 1 else 0.005
    if sh == 'Indicadores' and ref in ('B18', 'B20'): tol = 0.005
    ok(isinstance(got, (int, float)) and abs(got - v) <= tol and str(wb[sh][ref].value).startswith('='), f'xlsx {sh}!{ref} = {got} (fórmula {wb[sh][ref].value})')
# Recalcula no Excel (se existir) e compara com os valores guardados no arquivo
excel = r'C:\Program Files\Microsoft Office\root\Office16\EXCEL.EXE'
if os.name == 'nt' and os.path.exists(excel):
    ps = os.path.join(TMP, 'excel.ps1'); sai = os.path.join(TMP, 'excel.json')
    open(ps, 'w', encoding='utf-8').write(r"""param([string]$arq,[string]$saida)
$xl = New-Object -ComObject Excel.Application; $xl.Visible = $false; $xl.DisplayAlerts = $false
try { $wb = $xl.Workbooks.Open($arq, 0, $true); $xl.CalculateFull(); $out = @{}
  foreach ($ws in $wb.Worksheets) { foreach ($c in $ws.UsedRange.Cells) { if ($c.HasFormula) { $out[$ws.Name + '!' + $c.Address($false,$false)] = $c.Value2 } } }
  $out | ConvertTo-Json -Compress | Out-File -Encoding utf8 $saida; $wb.Close($false) }
finally { $xl.Quit(); [System.Runtime.InteropServices.Marshal]::ReleaseComObject($xl) | Out-Null }""")
    r = subprocess.run(['powershell', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps, '-arq', xl, '-saida', sai], capture_output=True, text=True, timeout=180)
    if os.path.exists(sai):
        ex = json.load(open(sai, encoding='utf-8-sig')); dif = []
        for k, v in ex.items():
            sh, ref = k.rsplit('!', 1); cv = wv[sh][ref].value
            if isinstance(cv, datetime.datetime): cv = (cv - datetime.datetime(1899, 12, 30)).days
            if isinstance(v, (int, float)) and isinstance(cv, (int, float)):
                if abs(v - cv) > 0.005: dif.append((k, v, cv))
            elif v != cv: dif.append((k, v, cv))
        ok(len(ex) == nform and not dif, f'Excel recalculou {len(ex)} fórmulas: {len(dif)} diferença(s) {dif[:3]}')
    else: ok(False, 'Excel não devolveu resultado: ' + r.stderr[-300:])
else:
    log.append('not-run: Excel não encontrado (conferência só com openpyxl)')

srv.shutdown(); shutil.rmtree(TMP, ignore_errors=True)
print('\n'.join(log)); print('\n'.join(falhas)); print('ERROS JS:', erros or 'nenhum')
print('RESUMO: %d ok, %d falhas, %d erros de JS' % (len(log), len(falhas), len(erros)))
sys.exit(1 if falhas or erros else 0)
