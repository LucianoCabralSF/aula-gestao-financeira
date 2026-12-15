# Teste no navegador (Playwright + Chrome) da Aula 04 · Saúde financeira.
# Uso (na raiz do repositório):  py testes/e2e-aula04.py [pasta-para-prints]
# Sobe um servidor de TESTE próprio na porta 8804 que serve o repositório e responde /aulas-liberadas.json
# conforme o cenário (lista vazia, com "a04", erro 500 ou JSON quebrado). O arquivo real do repositório não é tocado.
# Cobre: 22 slides na aula e 18 na versão de estudo; cliques por slide; nada cortado e fonte efetiva >= 20 px em
# 1280x720 e 1024x600 com tudo revelado; simuladores com os números do gabarito; quizzes (acerto e erro);
# decisão; flashcards; Anterior/teclado; reduced-motion; tema; progresso por aluno; celular 375 px; erros de JS.
import sys, json, threading, os, functools, time
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PORTA = 8804
U = f'http://localhost:{PORTA}/aula-04.html'
SHOT = sys.argv[1] if len(sys.argv) > 1 else None
CEN = {'modo': 'vazio'}
erros, falhas, log = [], [], []

class H(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.startswith('/aulas-liberadas.json'):
            m = CEN['modo']
            if m == 'lento':
                time.sleep(3); m = 'a04'
            if m == 'erro':
                self.send_response(500); self.end_headers(); return
            corpo = {'vazio': '{ "liberadas": [] }', 'a04': '{ "liberadas": ["a03", "a04"] }', 'lixo': '{ liberadas: [a04'}[m].encode()
            self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(corpo))); self.end_headers(); self.wfile.write(corpo); return
        return super().do_GET()

srv = ThreadingHTTPServer(('localhost', PORTA), functools.partial(H, directory=RAIZ))
threading.Thread(target=srv.serve_forever, daemon=True).start()

def ok(c, t):
    (log if c else falhas).append(('ok  ' if c else 'FALHA ') + t)

MEDE = r"""() => {
  const sl = document.querySelector('.slide.on'), st = sl.firstElementChild, deck = document.getElementById('deck');
  const s = parseFloat(getComputedStyle(deck).getPropertyValue('--s')) || 1;
  const R = st.getBoundingClientRect(); let minF = 999, minEl = '', fora = [];
  st.querySelectorAll('*').forEach(el => {
    if (el.closest('.marca') || el.closest('[hidden]') || el.closest('.qr')) return;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') return;
    const temTxt = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || (/INPUT|SELECT|BUTTON|TEXTAREA/.test(el.tagName)&&!/checkbox|radio/.test(el.type));
    if (temTxt) { const f = parseFloat(cs.fontSize) * s; if (f < minF) { minF = f; minEl = el.tagName + ' ' + (el.textContent || el.value || '').trim().slice(0, 40); } }
    if (r.left < R.left - 1 || r.right > R.right + 1 || r.top < R.top - 1 || r.bottom > R.bottom + 1) fora.push(el.tagName + '.' + el.className + ' ' + (el.textContent || '').trim().slice(0, 30));
  });
  return { id: sl.id, minF: Math.round(minF * 10) / 10, minEl, fora: fora.slice(0, 5), revs: sl.querySelectorAll('.rev').length, vis: sl.querySelectorAll('.rev.vis').length };
}"""
CLIQUES_AULA = [0, 0, 4, 3, 7, 7, 0, 8, 5, 3, 0, 1, 4, 4, 0, 0, 0, 6, 6, 0, 0, 4]
ESTUDO = ['a4-s1', 'a4-s3', 'a4-s4', 'a4-s5', 'a4-s6', 'a4-s8', 'a4-s9', 'a4-s10', 'a4-s11', 'a4-s13', 'a4-s14', 'a4-s15', 'a4-s16', 'a4-s18', 'a4-s19', 'a4-s20', 'a4-s21', 'a4-s22']

def pagina(b, vp, url, **kw):
    c = b.new_context(viewport=vp, **kw)
    pg = c.new_page()
    tag = f'{vp["width"]}x{vp["height"]} {CEN["modo"]}'
    pg.on('pageerror', lambda e: erros.append(tag + ' pageerror: ' + str(e)))
    pg.on('console', lambda m: erros.append(tag + ' console: ' + m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    pg.on('response', lambda r: erros.append(tag + ' http ' + str(r.status) + ': ' + r.url) if r.status >= 400 and 'aulas-liberadas' not in r.url and 'favicon' not in r.url else None)
    pg.goto(url); pg.wait_for_function("() => !document.body.classList.contains('carregando')", timeout=4000); pg.wait_for_timeout(300)
    return c, pg

def mede_ok(pg, rot):
    pg.wait_for_timeout(650)
    m = pg.evaluate(MEDE)
    ok(m['minF'] >= 19.9 and not m['fora'], f'{rot} [{m["id"]}]: fonte min {m["minF"]}px ({m["minEl"]}), fora {m["fora"]}')
    return m

def responde_quizzes(pg, rot):
    n = pg.evaluate("() => document.querySelectorAll('.slide.on .qq').length")
    for q in range(n):
        pg.click(f'.slide.on .quiz > .row button:nth-child({q+1})')
        pg.click(f'.slide.on .qq[data-n="{q}"] .opt[data-k="1"]')
        fb = pg.text_content(f'.slide.on .qq[data-n="{q}"] .fb')
        cls = pg.get_attribute(f'.slide.on .qq[data-n="{q}"] .opt[data-k="1"]', 'class')
        ok(fb.startswith('✘') and 'errada' in cls and 'Tente outra' in fb, f'{rot} questao {q+1}: erro mostra ✘ e dica')
        mede_ok(pg, f'{rot} questao {q+1} errada')
        pg.click(f'.slide.on .qq[data-n="{q}"] .opt[data-k="0"]')
        fb = pg.text_content(f'.slide.on .qq[data-n="{q}"] .fb')
        cls = pg.get_attribute(f'.slide.on .qq[data-n="{q}"] .opt[data-k="0"]', 'class')
        ok(fb.startswith('✔') and 'certa' in cls, f'{rot} questao {q+1}: acerto mostra ✔')
        mede_ok(pg, f'{rot} questao {q+1} certa')
    pos = pg.evaluate("() => [...document.querySelectorAll('.slide.on .qq')].map(q => [...q.querySelectorAll('.opt')].findIndex(b => b.dataset.k === '0'))")
    return pos

def txt(pg, sel): return (pg.text_content(sel) or '').strip()

def exercita(pg, sid, rot):
    """Interações de cada slide com tudo revelado; mede depois de cada estado relevante."""
    if sid in ('a4-s11', 'a4-s16', 'a4-s20'):
        p = responde_quizzes(pg, rot); log.append(f'{rot} {sid}: posição da certa por questão {p}')
    elif sid == 'a4-s10':
        def v(): return [txt(pg, '#pePE'), txt(pg, '#peL'), txt(pg, '#peMS')]
        ok(v() == ['R$ 10.000', 'lucro R$ 3.450', '50%'], f'{rot} PE padrão {v()}')
        casos = [('peV', '9000', ['R$ 10.000', 'prejuízo R$ 345', '-11,11%']), ('peV', '12000', ['R$ 10.000', 'lucro R$ 690', '16,67%']),
                 ('peV', '0', ['R$ 10.000', 'prejuízo R$ 3.450', 'negativa']), ('peV', '20000', None),
                 ('peM', '0', ['não existe', 'prejuízo R$ 3.450', '—']), ('peM', '-5', ['não existe', 'prejuízo R$ 4.450', '—']),
                 ('peM', '120', ['—', '—', '—']), ('peM', '', ['—', '—', '—']), ('peM', '34,5', None),
                 ('peF', '0', ['R$ 0', 'lucro R$ 6.900', '100%']), ('peF', '1950', ['R$ 5.652,17', 'lucro R$ 4.950', '71,74%']), ('peF', '3450', None)]
        for campo, val, esp in casos:
            pg.fill('#' + campo, val); pg.wait_for_timeout(60)
            if esp: ok(v() == esp, f'{rot} PE {campo}={val!r}: {v()} msg="{txt(pg, "#peMsg")[:70]}"')
            if campo == 'peM' and val == '0': mede_ok(pg, rot + ' PE MC 0%')
        ok(v() == ['R$ 10.000', 'lucro R$ 3.450', '50%'], f'{rot} PE volta ao padrão')
    elif sid == 'a4-s15':
        esp = {'nada': ['R$ 5.500', '3,67', '0,89', '19,5%'], 'pagarForn': ['R$ 300', '18,05', '0,31', '3,65%'], 'mercadinho': ['R$ 8.500', '3,67', '1,38', '19,5%'],
               'emprestimo': ['R$ 8.500', '2,79', '0,93', '26,48%'], 'estoquePrazo': ['R$ 5.500', '2,79', '0,60', '26,48%']}
        for a, e in esp.items():
            pg.click(f'#ese button[data-a="{a}"]'); pg.wait_for_timeout(60)
            got = pg.evaluate("() => [...document.querySelectorAll('#eseTab tr')].slice(1).map(r => r.cells[2].textContent.trim())")
            ok(got == e, f'{rot} E se {a}: {got}')
            mede_ok(pg, f'{rot} E se {a}')
        pg.click('#ese button[data-a="nada"]')
    elif sid == 'a4-s17':
        for f in 'ABC':
            pg.click(f'#fichaBt button[data-f="{f}"]'); mede_ok(pg, f'{rot} ficha {f}')
    elif sid == 'a4-s18':
        pg.click('#decide .opt[data-v="prazo"]'); pg.click('#decide .opt[data-v="total"]')
        ok('combinação mais arriscada' in txt(pg, '#dFb'), f'{rot} decisão prazo+total avisa risco')
        mede_ok(pg, rot + ' decisão prazo+total')
        for a in ('vista', 'limite'):
            for ind in ('menor', 'atraso', 'total'):
                pg.click(f'#decide .opt[data-v="{a}"]'); pg.click(f'#decide .opt[data-v="{ind}"]')
                ok('Ação:' in txt(pg, '#dFb') and 'Indicador:' in txt(pg, '#dFb'), f'{rot} decisão {a}+{ind} tem feedback')
        pg.fill('#dMud', 'o Mercadinho pagar em dia por 3 meses'); mede_ok(pg, rot + ' decisão com texto')
    elif sid == 'a4-s21':
        for k in range(10):
            pg.click('#fcCard'); ok('virada' in pg.get_attribute('#fcCard', 'class'), f'{rot} flashcard {k+1} vira')
            if k == 8: mede_ok(pg, rot + ' flashcard 9 (mais longo) virado')
            if k < 9: pg.click('#fcProx')
        ok(txt(pg, '#fcPos') == 'Carta 10 de 10' and pg.is_disabled('#fcProx'), f'{rot} flashcards: chega à carta 10')
        for _ in range(9): pg.click('#fcAnt')
        ok(txt(pg, '#fcPos') == 'Carta 1 de 10', f'{rot} flashcards: volta à carta 1')

def percorre_aula(pg, rot, conta=True):
    pos = lambda: txt(pg, '#pos')
    cl = []
    for k in range(22):
        ok(pos() == f'{k+1} / 22', f'{rot} slide {k+1}: posicao {pos()}')
        m0 = pg.evaluate(MEDE); ok(m0['vis'] == 0, f'{rot} slide {k+1}: entra com tudo escondido ({m0["vis"]})')
        n = 0
        while True:
            antes = pos()
            info = pg.evaluate(MEDE)
            if info['revs'] == info['vis']:
                exercita(pg, info['id'], rot)
                mede_ok(pg, f'{rot} slide {k+1} tudo revelado')
                if SHOT: pg.screenshot(path=os.path.join(SHOT, f'{rot.replace(" ", "_")}_s{k+1:02d}.png'))
            if pg.is_disabled('#prox'): break
            pg.click('#prox'); pg.wait_for_timeout(120)
            if pos() != antes:
                ok(info['revs'] == info['vis'], f'{rot} slide {k+1}: so passou depois de revelar tudo')
                break
            n += 1
        cl.append(n)
    if conta: ok(cl == CLIQUES_AULA, f'{rot} cliques por slide {cl}')
    return cl

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    # ---------- 1. versão da aula (?prof) no projetor 1280x720 ----------
    CEN['modo'] = 'a04'  # mesmo com a aula liberada, ?prof mostra a versão da aula
    c, pg = pagina(b, {'width': 1280, 'height': 720}, U + '?prof')
    ok(pg.evaluate("() => document.querySelectorAll('.slide').length") == 22 and not pg.is_visible('#modo'), '?prof com a04 liberada: 22 slides, sem selo de estudo')
    ok(pg.evaluate("() => getComputedStyle(document.querySelector('.slide')).transitionDuration") != '0s', '?prof: tem transição (fade)')
    cl = percorre_aula(pg, '1280 prof')
    log.append('cliques por slide (aula): ' + json.dumps(cl))
    m = pg.evaluate(MEDE); ok(m['revs'] == m['vis'] and pg.is_disabled('#prox'), 'último slide: revelou tudo e Próximo desligou')
    ok('certas de primeira' in txt(pg, '#resumoProg'), 'encerramento mostra resultado: ' + txt(pg, '#resumoProg'))
    # Anterior e teclado
    pg.click('#ant'); pg.wait_for_timeout(450); m = pg.evaluate(MEDE)
    ok(txt(pg, '#pos') == '21 / 22', 'Anterior volta ao 21')
    pg.click('#ant'); pg.wait_for_timeout(450); m = pg.evaluate(MEDE)
    ok(txt(pg, '#pos') == '20 / 22', 'Anterior volta ao 20')
    for _ in range(2): pg.click('#ant'); pg.wait_for_timeout(120)
    m = pg.evaluate(MEDE); ok(txt(pg, '#pos') == '18 / 22' and m['vis'] == m['revs'] == 6, f'Anterior: slide 18 todo revelado ({m["vis"]}/{m["revs"]})')
    pg.click('#prox'); pg.wait_for_timeout(200); ok(txt(pg, '#pos') == '19 / 22', 'Próximo em slide já revelado passa direto')
    m = pg.evaluate(MEDE); ok(m['vis'] == 0, 'slide 19 entra escondido de novo')
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(120); m = pg.evaluate(MEDE); ok(m['vis'] == 1, 'seta direita revela 1')
    pg.keyboard.press('ArrowLeft'); pg.wait_for_timeout(200); ok(txt(pg, '#pos') == '18 / 22', 'seta esquerda volta')
    # QR do acesso aponta para a página sem ?prof
    pg.goto(U + '?prof&h=2#a4-s2'); pg.wait_for_function("() => !document.body.classList.contains('carregando')"); pg.wait_for_timeout(800)
    ok(txt(pg, '#pos') == '2 / 22', 'hash #a4-s2 abre o slide 2')
    ok(pg.evaluate("() => !!document.querySelector('#qrAcesso canvas, #qrAcesso img')"), 'slide 2: QR desenhado')
    ok(txt(pg, '#urlAula').endswith('/aula-04.html') and 'prof' not in txt(pg, '#urlAula'), 'QR/endereço sem ?prof: ' + txt(pg, '#urlAula'))
    # tema escuro
    pg.click('#tema'); ok(pg.evaluate("() => document.documentElement.dataset.theme") == 'dark', 'tema escuro liga')
    pg.click('#tema'); ok(pg.evaluate("() => document.documentElement.dataset.theme") == 'light', 'tema claro volta')
    if SHOT: pg.goto(U + '?prof&h=13#a4-s13'); pg.wait_for_timeout(900); pg.click('#tema'); [pg.click('#prox') for _ in range(4)]; pg.wait_for_timeout(700); m = pg.evaluate(MEDE); ok(m['minF'] >= 19.9 and not m['fora'], 'tema escuro slide 13 sem corte'); pg.screenshot(path=os.path.join(SHOT, 'tema_escuro_s13.png'))
    c.close()

    # ---------- 2. 1024x600 (tudo revelado, quizzes e simuladores) ----------
    CEN['modo'] = 'vazio'
    c, pg = pagina(b, {'width': 1024, 'height': 600}, U)
    percorre_aula(pg, '1024 aula')
    c.close()

    # ---------- 3. aula fora da lista, sem ?prof = versão da aula ----------
    for modo in ('vazio', 'erro', 'lixo'):
        CEN['modo'] = modo
        c, pg = pagina(b, {'width': 1280, 'height': 720}, U)
        n = pg.evaluate("() => document.querySelectorAll('.slide').length")
        ok(n == 22 and not pg.is_visible('#modo'), f'aulas-liberadas={modo}: versão da aula ({n} slides)')
        pg.click('#prox'); pg.click('#prox'); pg.wait_for_timeout(150); m = pg.evaluate(MEDE)
        ok(m['id'] == 'a4-s3' and m['vis'] == 0, f'aulas-liberadas={modo}: slide 3 entra escondido')
        c.close()

    # JSON lento: espera até ~1,5 s sem mostrar nada e então abre a versão da aula
    CEN['modo'] = 'lento'
    c = b.new_context(viewport={'width': 1280, 'height': 720}); pg = c.new_page()
    pg.on('pageerror', lambda e: erros.append('lento pageerror: ' + str(e)))
    t0 = time.time(); pg.goto(U, wait_until='domcontentloaded')
    ok(pg.evaluate("() => document.body.classList.contains('carregando') && getComputedStyle(document.getElementById('deck')).visibility === 'hidden'"), 'JSON lento: apresentação escondida enquanto espera')
    pg.wait_for_function("() => !document.body.classList.contains('carregando')", timeout=5000); dt = time.time() - t0
    ok(dt < 2.6 and pg.evaluate("() => document.querySelectorAll('.slide').length") == 22, f'JSON lento: desiste em ~1,5 s e mostra a aula ({dt:.1f}s)')
    pg.wait_for_timeout(2500); ok(pg.evaluate("() => document.querySelectorAll('.slide').length") == 22 and not pg.is_visible('#modo'), 'JSON lento: resposta atrasada não troca a versão no meio')
    c.close()

    # ---------- 4. versão de estudo (a04 na lista, sem ?prof) ----------
    CEN['modo'] = 'a04'
    for vp in ({'width': 1280, 'height': 720}, {'width': 1024, 'height': 600}):
        c, pg = pagina(b, vp, U)
        rot = f'{vp["width"]} estudo'
        ids = pg.evaluate("() => [...document.querySelectorAll('.slide')].map(s => s.id)")
        ok(ids == ESTUDO, f'{rot}: 18 slides, sem acesso/dinâmicas/intervalo ({len(ids)})')
        ok(pg.is_visible('#modo') and txt(pg, '#modo') == 'Versão de estudo', f'{rot}: selo "Versão de estudo"')
        ok(pg.evaluate("() => getComputedStyle(document.querySelector('.slide')).transitionDuration") == '0s' and pg.evaluate("() => getComputedStyle(document.querySelector('.rev')).transitionDuration") == '0s', f'{rot}: sem transição')
        ok(pg.evaluate("() => !document.querySelector('[id^=qr]')"), f'{rot}: sem QR')
        cl = []
        for k in range(18):
            m = pg.evaluate(MEDE)
            ok(m['vis'] == m['revs'], f'{rot} slide {k+1} ({m["id"]}): abre completo ({m["vis"]}/{m["revs"]})')
            exercita(pg, m['id'], rot)
            mede_ok(pg, f'{rot} slide {k+1}')
            antes = txt(pg, '#pos')
            if k < 17:
                pg.click('#prox'); pg.wait_for_timeout(60)
                cl.append(0 if txt(pg, '#pos') != antes else 1)
        ok(cl == [0] * 17 and txt(pg, '#pos') == '18 / 18' and pg.is_disabled('#prox'), f'{rot}: cada Próximo troca de slide {cl}')
        pg.click('#ant'); pg.wait_for_timeout(60); ok(txt(pg, '#pos') == '17 / 18', f'{rot}: Anterior')
        c.close()
    # ?prof continua mostrando a aula mesmo liberada (testado em 1); falha de rede: ver 3.

    # ---------- 5. reduced motion ----------
    CEN['modo'] = 'vazio'
    c, pg = pagina(b, {'width': 1280, 'height': 720}, U, reduced_motion='reduce')
    td = pg.evaluate("() => getComputedStyle(document.querySelector('.rev')).transitionDuration")
    ok(td == '0s', f'reduced-motion: transição {td}')
    c.close()

    # ---------- 6. progresso por aluno (sessão da Aula 01 só leitura) ----------
    c, pg = pagina(b, {'width': 1280, 'height': 720}, U)
    ok(pg.evaluate("() => Object.keys(localStorage).filter(k => k.startsWith('ges2-a04')).length") == 0, 'sem login: nada gravado no aparelho')
    pg.evaluate("() => sessionStorage.setItem('ges2-gfpn-ses', JSON.stringify({aluno:{id:'T1', nome:'Teste'}, expira: Date.now()+3600000}))")
    pg.goto(U + '?v=2#a4-s11'); pg.wait_for_function("() => !document.body.classList.contains('carregando')"); pg.wait_for_timeout(300)
    pg.click('.slide.on .qq[data-n="0"] .opt[data-k="2"]'); pg.click('.slide.on .qq[data-n="0"] .opt[data-k="0"]')
    salvo = pg.evaluate("() => JSON.parse(localStorage.getItem('ges2-a04-progresso-T1') || '{}')")
    ok(salvo.get('a4q1', {}).get('0') == {'p': 2, 'u': 0} and salvo.get('slideId') == 'a4-s11', f'com login: progresso salvo na chave do aluno {salvo}')
    pg.reload(); pg.wait_for_function("() => !document.body.classList.contains('carregando')"); pg.wait_for_timeout(300)
    ok(txt(pg, '#pos') == '11 / 22' and 'certa' in pg.get_attribute('.slide.on .qq[data-n="0"] .opt[data-k="0"]', 'class'), 'recarregar: volta ao slide e à resposta salvos')
    ok('Certas de primeira: 0 de 3' in txt(pg, '.slide.on .placar'), 'placar conta só a 1ª tentativa: ' + txt(pg, '.slide.on .placar'))
    ok(pg.evaluate("() => localStorage.getItem('ges2-gfpn-ses') === null"), 'não grava a sessão da Aula 01')
    c.close()

    # ---------- 7. celular 375 px (aula e estudo) ----------
    for modo in ('vazio', 'a04'):
        CEN['modo'] = modo
        c, pg = pagina(b, {'width': 375, 'height': 812}, U, is_mobile=True, has_touch=True)
        total = 22 if modo == 'vazio' else 18
        larg, ocultos = [], []
        for k in range(total):
            ocultos.append(pg.evaluate("() => [...document.querySelectorAll('.slide.on .rev:not(.vis)')].filter(e => getComputedStyle(e).display !== 'none').length"))
            guard = 0
            while guard < 30:
                guard += 1
                larg.append(pg.evaluate("() => Math.max(document.documentElement.scrollWidth, document.querySelector('.slide.on').scrollWidth)"))
                antes = txt(pg, '#pos')
                if pg.is_disabled('#prox'): break
                pg.tap('#prox'); pg.wait_for_timeout(100)
                if txt(pg, '#pos') != antes: break
        ok(max(larg) <= 375, f'375 {modo}: sem rolagem lateral (max {max(larg)}px)')
        ok(sum(ocultos) == 0, f'375 {modo}: .rev escondidos não ocupam espaço')
        ok(txt(pg, '#pos') == f'{total} / {total}', f'375 {modo}: percorreu até o fim ({txt(pg, "#pos")})')
        if SHOT: pg.screenshot(path=os.path.join(SHOT, f'celular_{modo}_fim.png'), full_page=True)
        c.close()
    b.close()
srv.shutdown()

print('\n'.join(l for l in log if not l.startswith('ok  ') or '--todos' in sys.argv))
print('\n'.join(falhas)); print('ERROS JS:', erros or 'nenhum')
print('RESUMO: %d ok, %d falhas, %d erros de JS' % (len([l for l in log if l.startswith('ok  ')]), len(falhas), len(erros)))
sys.exit(1 if falhas or erros else 0)
