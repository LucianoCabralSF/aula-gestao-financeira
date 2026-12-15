# Teste no navegador (Playwright + Chrome) da versão liberada aos alunos (versão de estudo) da Aula 02.
# Uso: py testes/e2e-aula02-estudo.py [pasta-para-prints]
# Sobe um servidor próprio na porta 8812 que serve o repositório e, SÓ NO TESTE, troca a resposta de
# aulas-liberadas.json (lista real, com "a02", inválida, 404 ou lenta). O arquivo do repositório não é alterado.
# Cobre: versão da aula intacta com a lista real (todos os slides, revelar por clique, transição), versão de estudo
# (sem os slides só do professor: QR de acesso, dinâmicas e intervalo; tudo aberto, sem transição, um Próximo = um
# slide, "Versão de estudo" na barra; quizzes, simuladores, decisão, enunciado/correção do livro caixa, dilemas e
# flashcards ficam), sem corte e fonte efetiva >= 20 px em 1280x720 e 1024x600 com
# as atividades respondidas, ?prof, falhas do JSON (inválido, 404, lento), celular 375 px sem rolagem lateral,
# progresso por aluno igual nas duas versões e nenhum erro de JS.
import sys, os, time, threading, functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PORTA = 8812
U = f'http://localhost:{PORTA}/aula-02.html'
SHOT = sys.argv[1] if len(sys.argv) > 1 else None
MODO = {'v': 'real'}

class H(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.split('?')[0] == '/aulas-liberadas.json' and MODO['v'] != 'real':
            m = MODO['v']
            if m == '404': self.send_error(404); return
            if m == 'lento': MODO['req'] = time.time(); time.sleep(3)
            corpo = b'isto nao e json' if m == 'quebrado' else b'{ "liberadas": ["a03", "a02"] }'
            try:
                self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(corpo))); self.end_headers(); self.wfile.write(corpo)
            except OSError: pass   # o navegador já desistiu (caso 'lento')
            return
        super().do_GET()

srv = ThreadingHTTPServer(('127.0.0.1', PORTA), functools.partial(H, directory=RAIZ))
threading.Thread(target=srv.serve_forever, daemon=True).start()

erros, falhas, log = [], [], []
def ok(c, t):
    (log if c else falhas).append(('ok  ' if c else 'FALHA ') + t)

import re
_html = open(os.path.join(RAIZ, 'aula-02.html'), encoding='utf-8').read()
TOTAL_AULA = len(re.findall(r'<section class="slide"', _html))
SOPROF_IDS = re.findall(r'<section class="slide" id="([^"]+)" data-soprof', _html)
TOTAL_ESTUDO = TOTAL_AULA - len(SOPROF_IDS)
NQUIZ = len(re.findall(r'data-quiz=', _html))

MEDE = r"""() => {
  const sl = document.querySelector('.slide.on'), st = sl.firstElementChild, deck = document.getElementById('deck');
  const s = parseFloat(getComputedStyle(deck).getPropertyValue('--s')) || 1;
  const R = st.getBoundingClientRect(); let minF = 999, minEl = '', fora = [];
  st.querySelectorAll('*').forEach(el => {
    if (el.closest('.marca') || el.closest('[hidden]')) return;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') return;
    const temTxt = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || (/INPUT|SELECT|BUTTON/.test(el.tagName) && !/checkbox|radio/.test(el.type));
    if (temTxt) { const f = parseFloat(cs.fontSize) * s; if (f < minF) { minF = f; minEl = el.tagName + ' ' + (el.textContent || el.value || '').trim().slice(0, 40); } }
    if (r.left < R.left - 1 || r.right > R.right + 1 || r.top < R.top - 1 || r.bottom > R.bottom + 1) fora.push(el.tagName + '.' + el.className + ' ' + (el.textContent || '').trim().slice(0, 30));
  });
  const t = sl.querySelector('h1,h2') || sl.querySelector('.k');
  return { tit: (t ? t.textContent : '').trim().slice(0, 40), minF: Math.round(minF * 10) / 10, minEl, fora: fora.slice(0, 4), revs: sl.querySelectorAll('.rev').length, vis: sl.querySelectorAll('.rev.vis').length };
}"""

def novo(b, w, h, **kw):
    c = b.new_context(viewport={'width': w, 'height': h}, **kw)
    pg = c.new_page()
    tag = f'{w}x{h}'
    pg.on('pageerror', lambda e: erros.append(f'{tag} pageerror: {e}'))
    pg.on('console', lambda m: erros.append(f'{tag} console: {m.text}') if m.type == 'error' and 'fonts.g' not in m.text and 'Failed to load resource' not in m.text else None)
    pg.on('response', lambda r: erros.append(f'{tag} HTTP {r.status}: {r.url}') if r.status >= 400 and 'favicon' not in r.url and not (MODO['v'] == '404' and 'aulas-liberadas' in r.url) else None)
    return c, pg

def abre(pg, url=U, espera=600):
    pg.goto('about:blank'); pg.goto(url); pg.wait_for_function("() => !document.body.classList.contains('esperando')", timeout=5000); pg.wait_for_timeout(espera)

pos = lambda pg: pg.text_content('#pos').strip()
def txt(pg, sel): return (pg.text_content(sel) or '').strip()

def mede(pg, rotulo):
    m = pg.evaluate(MEDE)
    ok(m['minF'] >= 19.9 and not m['fora'], f'{rotulo}: fonte min {m["minF"]}px ({m["minEl"]}), fora {m["fora"]}')
    return m

def atividades(pg, rotulo):
    """Responde cada alternativa dos quizzes e as opções da decisão, medindo cada estado."""
    if pg.evaluate("() => !!document.querySelector('.slide.on [data-quiz]')"):
        nq = pg.evaluate("() => document.querySelectorAll('.slide.on .qq').length")
        for q in range(nq):
            pg.click(f'.slide.on .quiz > .row button:nth-child({q+1})')
            no = pg.evaluate(f"() => document.querySelectorAll('.slide.on .qq[data-n=\"{q}\"] .opt').length")
            for k in range(no):
                pg.click(f'.slide.on .qq[data-n="{q}"] .opt[data-k="{k}"]'); pg.wait_for_timeout(30)
                mede(pg, f'{rotulo} questão {q+1} alternativa {k+1}')
    if pg.evaluate("() => !!document.querySelector('.slide.on #fTab')"):
        for dia in ('7', '14', '20', '26'):
            for an, rn in ((False, False), (True, False), (False, True), (True, True)):
                pg.select_option('#fAt', dia); pg.set_checked('#fAn', an); pg.set_checked('#fRn', rn); pg.wait_for_timeout(30)
                mede(pg, f'{rotulo} fluxo dia {dia} antecipar={an} renegociar={rn}')
        pg.select_option('#fAt', '26'); pg.set_checked('#fAn', False); pg.set_checked('#fRn', False)
    if pg.evaluate("() => !!document.querySelector('.slide.on #decide')"):
        for a in ('ant', 'nego', 'nada'):
            for ind in ('menor', 'vendas', 'atraso'):
                pg.click(f'#decide .opt[data-v="{a}"]'); pg.click(f'#decide .opt[data-v="{ind}"]'); pg.wait_for_timeout(30)
                mede(pg, f'{rotulo} decisão {a}+{ind}')

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')

    # ---------- 1. lista real (vazia): versão da aula, sem mudança ----------
    MODO['v'] = 'real'
    c, pg = novo(b, 1280, 720); abre(pg, U, 300)
    ok(pos(pg) == f'1 / {TOTAL_AULA}' and pg.is_hidden('#modo'), f'lista real: versão da aula ({pos(pg)}), sem selo')
    ok(not pg.evaluate("() => document.body.classList.contains('estudo')"), 'lista real: sem classe estudo')
    pg.click('#prox'); pg.wait_for_timeout(60); m = pg.evaluate(MEDE)
    ok(pos(pg) == f'2 / {TOTAL_AULA}' and m['vis'] == 0 and m['revs'] > 0, f'lista real: slide 2 entra escondido ({m["vis"]}/{m["revs"]})')
    td = pg.evaluate("() => getComputedStyle(document.querySelector('.slide.on')).transitionDuration")
    ok('0.4s' in td, f'lista real: transição fade ({td})')
    ok(pg.evaluate("() => document.querySelectorAll('.slide[data-soprof]').length") == len(SOPROF_IDS) == 5, f'lista real: os 5 slides só do professor continuam na aula ({SOPROF_IDS})')
    c.close()

    # ---------- 2. versão de estudo (JSON com "a02") em 1280x720 e 1024x600 ----------
    MODO['v'] = 'a02'
    for (w, h) in ((1280, 720), (1024, 600)):
        c, pg = novo(b, w, h); abre(pg, U, 300)
        ok(pos(pg) == f'1 / {TOTAL_ESTUDO}', f'estudo {w}x{h}: {TOTAL_ESTUDO} slides ({pos(pg)})')
        ok(pg.is_visible('#modo') and txt(pg, '#modo') == 'Versão de estudo', f'estudo {w}x{h}: selo "Versão de estudo" na barra')
        fs = pg.evaluate("() => parseFloat(getComputedStyle(document.getElementById('modo')).fontSize)")
        ok(fs >= 20, f'estudo {w}x{h}: selo com fonte {fs}px')
        ok(pg.evaluate("() => document.querySelectorAll('.slide[data-soprof]').length") == 0, f'estudo {w}x{h}: slide só do professor removido')
        tits = []
        ids = []
        for k in range(TOTAL_ESTUDO):
            m = pg.evaluate(MEDE); tits.append(m['tit']); ids.append(pg.evaluate("() => document.querySelector('.slide.on').id"))
            ok(m['revs'] == m['vis'], f'estudo {w}x{h} slide {k+1} ({m["tit"]}): abre completo ({m["vis"]}/{m["revs"]})')
            td = pg.evaluate("() => getComputedStyle(document.querySelector('.slide.on')).transitionDuration")
            tr = pg.evaluate("() => [...document.querySelectorAll('.slide.on .rev')].map(e => getComputedStyle(e).transitionDuration)")
            ok(set(td.replace(' ', '').split(',')) == {'0s'} and all(set(x.replace(' ', '').split(',')) == {'0s'} for x in tr), f'estudo {w}x{h} slide {k+1}: sem transição ({td})')
            mede(pg, f'estudo {w}x{h} slide {k+1}')
            atividades(pg, f'estudo {w}x{h} slide {k+1}')
            if SHOT and w == 1280: pg.screenshot(path=os.path.join(SHOT, f'estudo-{k+1:02d}.png'))
            if k < TOTAL_ESTUDO - 1:
                antes = pos(pg); pg.click('#prox'); pg.wait_for_timeout(40)
                ok(pos(pg) != antes, f'estudo {w}x{h} slide {k+1}: um Próximo troca de slide')
        ok(pg.is_disabled('#prox'), f'estudo {w}x{h}: Próximo desliga no último slide')
        ok(not any('INTERVALO' in t.upper() for t in tits), f'estudo {w}x{h}: sem intervalo')
        ok(not set(ids) & set(SOPROF_IDS), f'estudo {w}x{h}: sem QR de acesso e sem dinâmicas ({set(ids) & set(SOPROF_IDS)})')
        ok({'s-ed1', 's-ed2', 's-cor1', 's-cor2', 's-dil1', 's-dil4', 's-flash', 's-casa'} <= set(ids), f'estudo {w}x{h}: enunciado, correção, dilemas, flashcards e desafio ficam')
        ok(pg.is_hidden('#qr') and not pg.evaluate("() => !!document.querySelector('#qr img, #qr canvas')"), f'estudo {w}x{h}: QR do encerramento escondido e não desenhado')
        ok(pg.evaluate("() => document.querySelectorAll('[data-quiz]').length") == NQUIZ == 4 and pg.evaluate("() => !!document.getElementById('decide') && !!document.getElementById('cV') && !!document.getElementById('fTab') && !!document.getElementById('pme')"),
           f'estudo {w}x{h}: quizzes (3), decisão e simuladores ficam')
        pg.click('#ant'); pg.wait_for_timeout(40); m = pg.evaluate(MEDE)
        ok(m['revs'] == m['vis'] and pos(pg) == f'{TOTAL_ESTUDO-1} / {TOTAL_ESTUDO}', f'estudo {w}x{h}: Anterior também abre completo')
        ok('Seu resultado nas atividades' in txt(pg, '#resumoProg') and pg.is_visible('#resumoProg'), f'estudo {w}x{h}: resumo do aluno visível no encerramento')
        c.close()

    # simuladores funcionam na versão de estudo
    c, pg = novo(b, 1280, 720); abre(pg, U, 200)
    vai = lambda sid: [pg.click('#prox') for _ in range(200) if pg.evaluate("() => document.querySelector('.slide.on').id") != sid]
    vai('s-cartao')
    pg.fill('#cV', '500'); pg.wait_for_timeout(50)
    ok(txt(pg, '#cLiq') == 'R$ 482,50', f'estudo: simulador de cartão responde ({txt(pg, "#cLiq")})')
    vai('s-ncg')
    ok(txt(pg, '#cNcg') == 'R$ 8.750,00', f'estudo: simulador de NCG responde ({txt(pg, "#cNcg")})')
    vai('s-flash')
    ok(not pg.evaluate("() => document.querySelector('.flash').classList.contains('virada')"), 'estudo: flashcard abre com a pergunta')
    pg.click('.fcard'); ok(pg.evaluate("() => document.querySelector('.flash').classList.contains('virada')"), 'estudo: clique na carta mostra a resposta')
    pg.click('[data-fcp="1"]'); ok(txt(pg, '.fc-n') == 'Carta 2 de 10', f'estudo: botão passa para a carta seguinte ({txt(pg, ".fc-n")})')
    a = pos(pg); pg.click('#prox'); pg.wait_for_timeout(40); ok(pos(pg) != a, 'estudo: no flashcard, o Próximo troca de slide')
    c.close()

    # ---------- 3. ?prof com "a02" na lista → versão da aula ----------
    c, pg = novo(b, 1280, 720); abre(pg, U + '?prof', 300)
    ok(pos(pg) == f'1 / {TOTAL_AULA}' and pg.is_hidden('#modo'), f'?prof com a02 liberada: versão da aula ({pos(pg)})')
    pg.click('#prox'); pg.wait_for_timeout(60); m = pg.evaluate(MEDE)
    ok(m['vis'] == 0, '?prof: slide 2 entra escondido (revelar por clique)')
    c.close()

    # ---------- 4. falhas do JSON → versão da aula ----------
    for modo in ('quebrado', '404', 'lento'):
        MODO['v'] = modo
        c, pg = novo(b, 1280, 720)
        MODO.pop('req', None); pg.goto(U, wait_until='commit')
        if modo == 'lento':
            while 'req' not in MODO: time.sleep(0.02)
            time.sleep(0.5)
            ok(pg.evaluate("() => document.body.classList.contains('esperando') && getComputedStyle(document.getElementById('deck')).visibility === 'hidden'"), 'JSON lento: espera sem mostrar a versão errada (0,5 s)')
        pg.wait_for_function("() => !document.body.classList.contains('esperando')", timeout=8000)
        dt = time.time() - MODO['req'] if modo == 'lento' else 0
        ok(pos(pg) == f'1 / {TOTAL_AULA}' and pg.is_hidden('#modo'), f'JSON {modo}: versão da aula ({pos(pg)})')
        if modo == 'lento':
            ok(1.3 < dt < 2.5, f'JSON lento: desiste em ~1,5 s, antes da resposta de 3 s ({dt:.2f}s depois do pedido)')
            pg.wait_for_timeout(2000)
            ok(pos(pg) == f'1 / {TOTAL_AULA}' and pg.is_hidden('#modo'), 'JSON lento: a resposta atrasada (com a02) não troca a versão depois')
        c.close()
    MODO['v'] = 'real'

    # ---------- 5. celular 375 px (aula e estudo) ----------
    for modo in ('real', 'a02'):
        MODO['v'] = modo
        c, pg = novo(b, 375, 812, is_mobile=True, has_touch=True); abre(pg, U, 300)
        total = TOTAL_AULA if modo == 'real' else TOTAL_ESTUDO; larg = []; guard = 0
        while guard < 900:
            guard += 1
            larg.append(pg.evaluate("() => Math.max(document.documentElement.scrollWidth, document.querySelector('.slide.on').scrollWidth, document.querySelector('.slide.on .stage').scrollWidth)"))
            if pg.is_disabled('#prox'): break
            pg.tap('#prox'); pg.wait_for_timeout(50)
        ok(max(larg) <= 375, f'375 {modo}: sem rolagem lateral (máx {max(larg)} px)')
        ok(pos(pg) == f'{total} / {total}', f'375 {modo}: percorreu até o fim ({pos(pg)})')
        if SHOT: pg.screenshot(path=os.path.join(SHOT, f'375-{modo}-fim.png'))
        c.close()
    MODO['v'] = 'real'

    # ---------- 6. progresso por aluno: mesma chave e mesmo número de slide nas duas versões ----------
    c = b.new_context(viewport={'width': 1280, 'height': 720}); pg = c.new_page()
    pg.on('pageerror', lambda e: erros.append(f'progresso pageerror: {e}'))
    pg.add_init_script("try{sessionStorage.setItem('ges2-gfpn-ses', JSON.stringify({aluno:{id:'teste01',nome:'Aluno Teste'},expira:Date.now()+3600e3}))}catch(e){}")
    abre(pg, U, 200)
    IDX = pg.evaluate("() => Object.fromEntries([...document.querySelectorAll('.slide')].map((s, i) => [s.id, i]))")
    while pg.evaluate("() => document.querySelector('.slide.on').id") != 's-ncg': pg.click('#prox'); pg.wait_for_timeout(10)
    sl = pg.evaluate("() => JSON.parse(localStorage.getItem('ges2-a02-progresso-teste01')).slide")
    ok(sl == IDX['s-ncg'], f'aula: slide do NCG salvo como índice {IDX["s-ncg"]} ({sl})')
    MODO['v'] = 'a02'; abre(pg, U, 200)
    m = pg.evaluate(MEDE)
    ok('DINHEIRO FICA PRESO' in m['tit'].upper(), f'estudo: abre no mesmo slide salvo ({pos(pg)}, {m["tit"]})')
    pg.click('#prox'); pg.wait_for_timeout(40)
    sl = pg.evaluate("() => JSON.parse(localStorage.getItem('ges2-a02-progresso-teste01')).slide")
    ok(sl == IDX['s-ncg'] + 1, f'estudo: o slide seguinte é salvo com o índice da aula ({sl})')
    pg.evaluate(f"() => {{ const k='ges2-a02-progresso-teste01', s=JSON.parse(localStorage.getItem(k)); s.slide={IDX['s-intervalo']}; localStorage.setItem(k, JSON.stringify(s)) }}")
    abre(pg, U, 200)
    ok(pg.evaluate("() => document.querySelector('.slide.on').id") == 's-f3', f'estudo: salvo no intervalo (só do professor) abre no slide anterior ({pos(pg)})')
    MODO['v'] = 'real'; abre(pg, U, 200)
    ok(pos(pg) == f'{IDX["s-f3"]+1} / {TOTAL_AULA}', f'aula: volta ao slide salvo pela versão de estudo ({pos(pg)})')
    chaves = pg.evaluate("() => Object.keys(localStorage)")
    ok(chaves == ['ges2-a02-progresso-teste01'], f'progresso: só a chave do aluno na Aula 02 ({chaves})')
    c.close(); b.close()

srv.shutdown()
print('\n'.join(log)); print('\n'.join(falhas)); print('ERROS JS:', erros or 'nenhum')
print('RESUMO: %d ok, %d falhas, %d erros de JS' % (len(log), len(falhas), len(erros)))
sys.exit(1 if falhas or erros else 0)
