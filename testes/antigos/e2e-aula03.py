# Teste no navegador (Playwright + Chrome) da Aula 03 · Custos e preços.
# Uso: py testes/e2e-aula03.py [pasta-para-prints]
# Sobe um servidor próprio na porta 8803 que serve o repositório e, SÓ NO TESTE, troca a resposta de
# aulas-liberadas.json (lista real, com "a03", inválida, 404 ou lenta). O arquivo do repositório não é alterado.
# Cobre: 22 slides da versão da aula (cliques por slide, só passa depois de revelar tudo, Anterior, teclado),
# sem corte e fonte efetiva >= 20 px em 1280x720 e 1024x600 com tudo revelado e em todos os estados das
# atividades (cada alternativa dos quizzes, flashcards virados, mensagens dos simuladores), números dos
# simuladores iguais ao gabarito, versão de estudo (18 slides, tudo aberto, sem transição, sem QR, dinâmicas e
# intervalo), ?prof, falhas do JSON, celular 375 px sem rolagem lateral, reduced-motion, tema escuro, progresso
# por aluno e nenhum erro de JS.
import sys, json, os, time, threading, functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PORTA = 8803
U = f'http://localhost:{PORTA}/aula-03.html'
SHOT = sys.argv[1] if len(sys.argv) > 1 else None
MODO = {'v': 'real'}

class H(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.split('?')[0] == '/aulas-liberadas.json' and MODO['v'] != 'real':
            m = MODO['v']
            if m == '404': self.send_error(404); return
            if m == 'lento': MODO['req'] = time.time(); time.sleep(3)
            corpo = b'isto nao e json' if m == 'quebrado' else b'{ "liberadas": ["a03"] }'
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

CLIQUES = [0, 0, 4, 5, 6, 5, 6, 0, 9, 5, 0, 4, 1, 6, 3, 0, 4, 0, 4, 0, 0, 4]   # plano, seção 3.3
SOPROF = {2, 8, 13, 16}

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
  return { id: sl.id, minF: Math.round(minF * 10) / 10, minEl, fora: fora.slice(0, 4), revs: sl.querySelectorAll('.rev').length, vis: sl.querySelectorAll('.rev.vis').length };
}"""

def novo(b, w, h, **kw):
    c = b.new_context(viewport={'width': w, 'height': h}, **kw)
    pg = c.new_page()
    tag = f'{w}x{h}'
    pg.on('pageerror', lambda e: erros.append(f'{tag} pageerror: {e}'))
    pg.on('console', lambda m: erros.append(f'{tag} console: {m.text}') if m.type == 'error' and 'fonts.g' not in m.text and 'Failed to load resource' not in m.text else None)
    pg.on('response', lambda r: erros.append(f'{tag} HTTP {r.status}: {r.url}') if r.status >= 400 and 'favicon' not in r.url and not (MODO['v'] == '404' and 'aulas-liberadas' in r.url) else None)
    return c, pg

def abre(pg, url=U, espera=900):
    pg.goto('about:blank'); pg.goto(url); pg.wait_for_function("() => !document.body.classList.contains('esperando')", timeout=5000); pg.wait_for_timeout(espera)

pos = lambda pg: pg.text_content('#pos').strip()

def mede(pg, rotulo):
    m = pg.evaluate(MEDE)
    ok(m['minF'] >= 19.9 and not m['fora'], f'{rotulo}: fonte min {m["minF"]}px ({m["minEl"]}), fora {m["fora"]}')
    return m

def txt(pg, sel): return (pg.text_content(sel) or '').strip()

def preenche(pg, valores):
    for k, v in valores.items(): pg.fill('#' + k, v)
    pg.wait_for_timeout(60)

def estados(pg, rotulo, sid, checa_numeros):
    """Mede o slide (todo revelado) em cada estado que muda o tamanho do conteúdo."""
    QZ = pg.evaluate("() => JSON.parse(document.getElementById('dados-quiz').textContent)")
    quiz = pg.evaluate("() => (document.querySelector('.slide.on [data-quiz]')||{}).dataset?.quiz || null")
    if quiz:
        for n, q in enumerate(QZ[quiz]):
            pg.click(f'.slide.on .quiz > .row button:nth-child({n+1})')
            certa = next(k for k, o in enumerate(q['o']) if o.get('c'))
            for k in [x for x in range(len(q['o'])) if x != certa] + [certa]:
                pg.click(f'.slide.on .qq[data-n="{n}"] .opt[data-k="{k}"]'); pg.wait_for_timeout(60)
                cls = pg.get_attribute(f'.slide.on .qq[data-n="{n}"] .opt[data-k="{k}"]', 'class') or ''
                fb = txt(pg, f'.slide.on .qq[data-n="{n}"] .fb')
                if checa_numeros:
                    if k == certa: ok('certa' in cls and fb.startswith('✔ Certo.') and q['o'][k]['f'] in fb, f'{quiz} q{n+1}: acerto marca verde e explica')
                    else: ok('errada' in cls and fb.startswith('✘ Ainda não.') and q['o'][k]['f'] in fb and 'certa' not in (pg.get_attribute(f'.slide.on .qq[data-n="{n}"] .opt[data-k="{certa}"]', 'class') or ''), f'{quiz} q{n+1} alt {k}: erro marca vermelho, dá a dica e não entrega a certa')
                mede(pg, f'{rotulo} {quiz} q{n+1} alt {k}')
        return
    if sid == 'a3-s21':
        for k in range(10): pg.click(f'.flash[data-k="{k}"]')
        pg.wait_for_timeout(80)
        if checa_numeros: ok(pg.evaluate("() => document.querySelectorAll('.flash.virada').length") == 10, 'flashcards: os 10 viram no toque')
        mede(pg, f'{rotulo} flashcards virados')
        for k in range(10): pg.click(f'.flash[data-k="{k}"]')
        return
    if sid == 'a3-s12':
        casos = [({'mC': '6', 'mM': '50'}, {'#mPreco': 'R$ 9,00', '#mMarg': '33,33%', '#mLuc': 'R$ 0,48'}, {'#mLucD': '5,33%', '#mMargD': 'R$ 3,00 de R$ 9,00'}),
                 ({'mM': '30'}, {'#mPreco': 'R$ 7,80', '#mMarg': '23,08%', '#mLuc': '− R$ 0,38'}, {'#mLucD': 'Prejuízo'}),
                 ({'mM': '0'}, {'#mPreco': 'R$ 6,00', '#mLuc': '− R$ 1,68'}, {}),
                 ({'mC': '0', 'mM': '50'}, {'#mPreco': '—'}, {'#mPrecoD': 'maior que zero'}),
                 ({'mC': '', 'mM': '50'}, {'#mPreco': '—'}, {}),
                 ({'mC': '6', 'mM': '50'}, {'#mPreco': 'R$ 9,00'}, {})]
    elif sid == 'a3-s15':
        casos = [({'pC': '6', 'pI': '5', 'pF': '23', 'pL': '12', 'pV': ''}, {'#pPreco': 'R$ 10,00', '#pMult': '× 1,6667'}, {'#pLeg': 'Custo R$ 6,00Imposto R$ 0,50Fixas R$ 2,30Lucro R$ 1,20', '#pMk': '66,67%'}),
                 ({'pV': '9.5'}, {'#pPreco': 'R$ 10,00'}, {'#pMsg': 'lucro de R$ 0,84'}),
                 ({'pC': '21', 'pV': '29.9'}, {'#pPreco': 'R$ 35,00'}, {'#pMsg': 'MC R$ 7,41 (24,77%)'}),
                 ({'pC': '15', 'pV': '27.9'}, {'#pPreco': 'R$ 25,00'}, {'#pMsg': 'lucro de R$ 5,09'}),
                 ({'pC': '6', 'pV': '5'}, {}, {'#pMsg': 'tira dinheiro'}),
                 ({'pV': '', 'pL': '-10'}, {'#pPreco': 'R$ 7,32'}, {'#pMsg': 'Lucro negativo'}),
                 ({'pL': '12', 'pF': '83'}, {'#pPreco': '—'}, {'#pMsg': 'Não existe preço que cubra tudo isso'}),
                 ({'pF': '23', 'pC': ''}, {'#pPreco': '—'}, {'#pMsg': 'Informe um custo'}),
                 ({'pC': '6'}, {'#pPreco': 'R$ 10,00'}, {})]
    elif sid == 'a3-s17':
        casos = [({'dP': '10', 'dC': '6', 'dI': '5', 'dD': '10'}, {'#dPN': 'R$ 9,00', '#dMC': 'R$ 2,55', '#dRes': '37,25% a mais'}, {'#dResD': '100 vendidas antes, 138 agora', '#dMCD': 'R$ 3,50'}),
                 ({'dD': '20'}, {'#dPN': 'R$ 8,00', '#dMC': 'R$ 1,60', '#dRes': '118,75% a mais'}, {}),
                 ({'dD': '35'}, {'#dPN': 'R$ 6,50', '#dMC': 'R$ 0,175', '#dRes': '20 vezes'}, {'#dResD': '3,50 ÷ 0,175 = 20,00'}),
                 ({'dD': '40'}, {'#dPN': 'R$ 6,00', '#dMC': '− R$ 0,30', '#dRes': 'Nenhum volume'}, {'#dResD': 'nenhum volume compensa'}),
                 ({'dD': '0'}, {'#dRes': '0% a mais'}, {'#dResD': 'nada muda'}),
                 ({'dD': '100'}, {'#dPN': 'R$ 0,00', '#dRes': 'Nenhum volume'}, {}),
                 ({'dD': ''}, {'#dRes': '—'}, {'#dResD': '0% a 100%'}),
                 ({'dD': '10'}, {'#dRes': '37,25% a mais'}, {})]
    else:
        casos = []
    for entra, iguais, contem in casos:
        preenche(pg, entra)
        if checa_numeros:
            for s, v in iguais.items(): ok(txt(pg, s) == v, f'{sid} {entra}: {s} = {txt(pg, s)!r} (esperado {v!r})')
            for s, v in contem.items(): ok(v in txt(pg, s), f'{sid} {entra}: {s} contém {v!r} ({txt(pg, s)!r})')
        mede(pg, f'{rotulo} {sid} {entra}')

def percorre_aula(pg, rotulo, checa):
    """Versão da aula: só Próximo; conta cliques e mede tudo revelado."""
    total = len(CLIQUES); cl = []
    for k in range(total):
        ok(pos(pg) == f'{k+1} / {total}', f'{rotulo} slide {k+1}: posição {pos(pg)}')
        m0 = pg.evaluate(MEDE); sid = m0['id']
        if checa: ok(m0['vis'] == 0, f'{rotulo} slide {k+1}: entra com tudo escondido ({m0["vis"]} visíveis)')
        n = 0
        while True:
            m = pg.evaluate(MEDE)
            if m['revs'] == m['vis']: break
            antes = pos(pg); pg.click('#prox'); pg.wait_for_timeout(40); n += 1
            if pos(pg) != antes: ok(False, f'{rotulo} slide {k+1}: passou antes de revelar tudo'); break
            if n > 30: break
        cl.append(n)
        pg.wait_for_timeout(650)
        mede(pg, f'{rotulo} slide {k+1} ({sid}) tudo revelado')
        if checa and sid == 'a3-s8':
            pg.click('.slide.on .timer [data-a=go]'); pg.wait_for_timeout(2200); t = txt(pg, '.slide.on .tm')
            ok(t in ('11:58', '11:57', '11:59'), f'cronômetro 12 min corre ({t})')
            pg.click('.slide.on .timer [data-a=zero]'); ok(txt(pg, '.slide.on .tm') == '12:00', 'cronômetro zera')
        if checa and sid == 'a3-s2':
            q = pg.evaluate("() => { const q = document.getElementById('qr'); const im = q.querySelector('img,canvas'); return { tem: !!im, alt: (q.querySelector('img')||{}).alt || '', url: document.getElementById('url').textContent } }")
            ok(q['url'].endswith('/aula-03.html') and 'prof' not in q['url'], f'QR aponta para a própria aula sem ?prof ({q["url"]})')
            log.append(f'QR desenhado: {q["tem"]} (depende do CDN qrcodejs); alt da imagem: {q["alt"]!r}')
        estados(pg, rotulo, sid, checa)
        if SHOT and checa: pg.screenshot(path=os.path.join(SHOT, f'{rotulo}-s{k+1:02d}.png'))
        if k < total - 1:
            antes = pos(pg); pg.click('#prox'); pg.wait_for_timeout(60)
            ok(pos(pg) != antes, f'{rotulo} slide {k+1}: Próximo passa depois de revelar tudo')
    ok(pg.is_disabled('#prox'), f'{rotulo}: no último slide, todo revelado, o Próximo desliga')
    ok(cl == CLIQUES, f'{rotulo}: cliques por slide {cl} (plano {CLIQUES})')

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')

    # ---------- 1. versão da aula (lista real, sem a03) em 1280x720 ----------
    MODO['v'] = 'real'
    c, pg = novo(b, 1280, 720)
    abre(pg)
    ok(pos(pg) == '1 / 22' and pg.is_hidden('#modo'), 'lista real sem a03: versão da aula com 22 slides')
    percorre_aula(pg, '1280x720', True)
    # Anterior e teclado
    pg.click('#ant'); pg.wait_for_timeout(450); m = pg.evaluate(MEDE)
    ok(pos(pg) == '21 / 22', f'Anterior volta ao 21 ({pos(pg)})')
    pg.click('#ant'); pg.wait_for_timeout(450); m = pg.evaluate(MEDE)
    ok(pos(pg) == '20 / 22', 'Anterior volta ao 20')
    for _ in range(11): pg.click('#ant'); pg.wait_for_timeout(40)
    pg.wait_for_timeout(450); m = pg.evaluate(MEDE)
    ok(pos(pg) == '9 / 22' and m['revs'] == m['vis'] == 9, f'Anterior chega ao 9 com as 9 linhas abertas ({m["vis"]}/{m["revs"]})')
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(100); m = pg.evaluate(MEDE)
    ok(pos(pg) == '10 / 22' and m['vis'] == 0, 'seta direita passa ao 10, que entra escondido')
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(100); ok(pg.evaluate(MEDE)['vis'] == 1, 'seta direita revela 1')
    pg.keyboard.press('ArrowLeft'); pg.wait_for_timeout(100); ok(pos(pg) == '9 / 22', 'seta esquerda volta')
    # link direto para um slide
    abre(pg, U + '#a3-s14', 300); ok(pos(pg) == '14 / 22' and pg.evaluate(MEDE)['vis'] == 0, 'link #a3-s14 abre o slide 14 para o professor revelar')
    # tema escuro
    pg.click('#tema'); ok(pg.evaluate("() => document.documentElement.dataset.theme") == 'dark', 'tema escuro liga')
    if SHOT:
        for _ in range(6): pg.click('#prox')
        pg.wait_for_timeout(600); pg.screenshot(path=os.path.join(SHOT, 'escuro-s14.png'))
    pg.click('#tema'); c.close()

    # ---------- 2. versão da aula em 1024x600 (projetor menor) ----------
    c, pg = novo(b, 1024, 600)
    abre(pg); percorre_aula(pg, '1024x600', False)
    if SHOT:
        pg.screenshot(path=os.path.join(SHOT, '1024-s22.png'))
    c.close()

    # ---------- 3. versão de estudo (a03 na lista, só no servidor de teste) ----------
    MODO['v'] = 'a03'
    for (w, h) in ((1280, 720), (1024, 600)):
        c, pg = novo(b, w, h)
        abre(pg, U, 300)
        tot = pg.evaluate("() => document.querySelectorAll('.slide').length")
        ok(tot == 18 and pos(pg) == '1 / 18', f'estudo {w}x{h}: 18 slides ({tot})')
        ok(pg.evaluate("() => !document.querySelector('[data-soprof]') && !document.getElementById('qr') && !document.querySelector('.timer')"), f'estudo {w}x{h}: sem QR, sem dinâmicas e sem intervalo')
        ok(pg.is_visible('#modo') and 'Versão de estudo' in txt(pg, '#modo'), f'estudo {w}x{h}: a barra mostra "Versão de estudo"')
        ids = []
        for k in range(18):
            m = pg.evaluate(MEDE); ids.append(m['id'])
            ok(m['revs'] == m['vis'], f'estudo {w}x{h} slide {k+1} ({m["id"]}): abre completo ({m["vis"]}/{m["revs"]})')
            td = pg.evaluate("() => getComputedStyle(document.querySelector('.slide.on')).transitionDuration")
            if k < 2: ok(set(td.replace(' ', '').split(',')) == {'0s'}, f'estudo {w}x{h}: sem transição ({td})')
            mede(pg, f'estudo {w}x{h} slide {k+1}')
            estados(pg, f'estudo {w}x{h}', m['id'], w == 1280)
            if SHOT and w == 1280 and m['id'] in ('a3-s9', 'a3-s21'): pg.screenshot(path=os.path.join(SHOT, f'estudo-{m["id"]}.png'))
            if k < 17:
                antes = pos(pg); pg.click('#prox'); pg.wait_for_timeout(40); ok(pos(pg) != antes, f'estudo {w}x{h} slide {k+1}: um Próximo troca de slide')
        esperado = [f'a3-s{n}' for n in range(1, 23) if n not in SOPROF]
        ok(ids == esperado, f'estudo {w}x{h}: ordem dos slides {ids}')
        ok(pg.evaluate("() => document.querySelectorAll('[data-quiz]').length") == 3 and pg.evaluate("() => document.querySelectorAll('.flash').length") == 10, f'estudo {w}x{h}: quizzes (3) e flashcards (10) ficam')
        pg.click('#ant'); pg.wait_for_timeout(40); m = pg.evaluate(MEDE); ok(m['revs'] == m['vis'], f'estudo {w}x{h}: Anterior também abre completo')
        c.close()
    # ?prof com a03 na lista → versão da aula
    c, pg = novo(b, 1280, 720)
    abre(pg, U + '?prof', 300)
    ok(pos(pg) == '1 / 22' and pg.is_hidden('#modo'), '?prof com a03 liberada: versão da aula (22 slides)')
    pg.click('#prox'); pg.click('#prox'); pg.wait_for_timeout(60); m = pg.evaluate(MEDE)
    ok(pos(pg) == '3 / 22' and m['vis'] == 0, '?prof: slide 3 entra escondido (revelar por clique)')
    td = pg.evaluate("() => getComputedStyle(document.querySelector('.slide.on')).transitionDuration")
    ok('0.4s' in td, f'?prof: transição fade ({td})')
    c.close()

    # ---------- 4. falhas do JSON → versão da aula, sem quebrar ----------
    for modo in ('quebrado', '404', 'lento'):
        MODO['v'] = modo
        c, pg = novo(b, 1280, 720)
        MODO.pop('req', None); pg.goto(U, wait_until='commit')
        if modo == 'lento':
            while 'req' not in MODO: time.sleep(0.02)   # a página pediu o JSON (o relógio de 1,5 s começa aqui)
            time.sleep(0.5)
            ok(pg.evaluate("() => document.body.classList.contains('esperando') && getComputedStyle(document.getElementById('deck')).visibility === 'hidden'"), 'JSON lento: espera sem mostrar a versão errada (0,5 s)')
        pg.wait_for_function("() => !document.body.classList.contains('esperando')", timeout=8000)
        dt = time.time() - MODO['req'] if modo == 'lento' else 0
        ok(pos(pg) == '1 / 22' and pg.is_hidden('#modo'), f'JSON {modo}: versão da aula ({pos(pg)})')
        if modo == 'lento': ok(1.3 < dt < 2.5, f'JSON lento: desiste em ~1,5 s, antes da resposta de 3 s ({dt:.2f}s depois do pedido)')
        c.close()
    MODO['v'] = 'real'

    # ---------- 5. reduced motion ----------
    c, pg = novo(b, 1280, 720, reduced_motion='reduce'); abre(pg, U, 200)
    td = pg.evaluate("() => getComputedStyle(document.querySelector('.rev')).transitionDuration")
    ok(td == '0s', f'reduced-motion: sem transição ({td})'); c.close()

    # ---------- 6. celular 375 px (aula e estudo) ----------
    for modo in ('real', 'a03'):
        MODO['v'] = modo
        c, pg = novo(b, 375, 812, is_mobile=True, has_touch=True); abre(pg, U, 400)
        total = 22 if modo == 'real' else 18; larg = []; guard = 0
        while guard < 200:
            guard += 1
            if modo == 'real':
                d = pg.evaluate("() => [...document.querySelectorAll('.slide.on .rev:not(.vis)')].filter(e => getComputedStyle(e).display !== 'none').length")
                if d: ok(False, f'375 {modo}: .rev escondido ocupa espaço em {pos(pg)}')
            larg.append(pg.evaluate("() => Math.max(document.documentElement.scrollWidth, document.querySelector('.slide.on').scrollWidth, document.querySelector('.slide.on .stage').scrollWidth)"))
            if pg.evaluate("() => document.querySelector('.slide.on').id") in ('a3-s21',):
                for k in range(10): pg.tap(f'.flash[data-k="{k}"]')
                larg.append(pg.evaluate("() => document.querySelector('.slide.on').scrollWidth"))
            if pg.is_disabled('#prox'): break
            pg.tap('#prox'); pg.wait_for_timeout(50)
        ok(max(larg) <= 375, f'375 {modo}: sem rolagem lateral (máx {max(larg)} px)')
        ok(pos(pg) == f'{total} / {total}', f'375 {modo}: percorreu até o fim ({pos(pg)})')
        if SHOT: pg.screenshot(path=os.path.join(SHOT, f'375-{modo}-fim.png'))
        c.close()
    MODO['v'] = 'real'

    # ---------- 7. progresso por aluno (só no aparelho) ----------
    c, pg = novo(b, 1280, 720); abre(pg, U, 200)
    abre(pg, U + '#a3-s11', 200)
    pg.click('.slide.on .qq[data-n="0"] .opt[data-k="0"]')
    chaves = pg.evaluate("() => Object.keys(localStorage)")
    ok(not [k for k in chaves if k.startswith('ges2-a03')], f'sem login: nada gravado ({chaves})')
    c.close()
    c = b.new_context(viewport={'width': 1280, 'height': 720}); pg = c.new_page()
    pg.on('pageerror', lambda e: erros.append(f'progresso pageerror: {e}'))
    pg.add_init_script("try{sessionStorage.setItem('ges2-gfpn-ses', JSON.stringify({aluno:{id:'teste01',nome:'Aluno Teste'},expira:Date.now()+3600e3}))}catch(e){}")
    abre(pg, U + '#a3-s11', 200)
    ok('Aluno Teste (teste01)' in txt(pg, '#quem'), 'com sessão da Aula 01: mostra o aluno')
    pg.click('.slide.on .qq[data-n="0"] .opt[data-k="0"]'); pg.click('.slide.on .qq[data-n="0"] .opt[data-k="1"]')
    abre(pg, U + '#a3-s12', 200); pg.fill('#mM', '30')
    abre(pg, U + '#a3-s11', 200)
    ok('certa' in (pg.get_attribute('.slide.on .qq[data-n="0"] .opt[data-k="1"]', 'class') or ''), 'progresso: resposta volta depois de recarregar')
    ok(pg.input_value('#mM') == '30', 'progresso: valor do simulador do aluno volta')
    chaves = pg.evaluate("() => Object.keys(localStorage)")
    ok(chaves == ['ges2-a03-progresso-teste01'], f'progresso: só a chave do aluno na Aula 03 ({chaves})')
    abre(pg, U + '#a3-s22', 200)
    ok('1 de 10 certas (0 de primeira)' in txt(pg, '#resumoProg'), f'resumo do aluno: {txt(pg, "#resumoProg")}')
    c.close(); b.close()

srv.shutdown()
print('\n'.join(log)); print('\n'.join(falhas)); print('ERROS JS:', erros or 'nenhum')
print('RESUMO: %d ok, %d falhas, %d erros de JS' % (len(log), len(falhas), len(erros)))
sys.exit(1 if falhas or erros else 0)
