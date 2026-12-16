# Teste no navegador (Playwright + Chrome) da revelação por clique da Aula 02 (versão da aula, rica: ~50 slides).
# Uso: com `node testes/servidor-local.mjs 8794` rodando:  py testes/e2e-aula02-cliques.py [pasta-para-prints]
# 1280x720: percorre TODOS os slides só com Próximo, conta os cliques de cada slide, confere que cada slide entra
# com tudo escondido e só passa depois de revelar tudo (flashcards: vira e passa carta a carta).
# 1280x720, 1024x768 e 1024x600: volta com Anterior do fim ao começo, responde as atividades e mede, em cada slide
# todo revelado, a fonte efetiva mínima (>= 20 px) e se algo sai do palco. Testa a correção do livro caixa
# (escondida até o clique), os dilemas, o cronômetro, o QR sem ?prof, Anterior, teclado e prefers-reduced-motion.
# 375 px: sem rolagem lateral. Sem login: nada é gravado no aparelho.
import sys, json
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
U = 'http://localhost:8794/aula-02.html'  # porta do servidor-local.mjs
SHOT = sys.argv[1] if len(sys.argv) > 1 else None
erros, falhas, log = [], [], []
def ok(c, t):
    (log if c else falhas).append(('ok  ' if c else 'FALHA ') + t)

MEDE = r"""() => {
  const sl = document.querySelector('.slide.on'), st = sl.firstElementChild, deck = document.getElementById('deck');
  const s = parseFloat(getComputedStyle(deck).getPropertyValue('--s')) || 1;
  const R = st.getBoundingClientRect(); let minF = 999, minEl = '', fora = [];
  st.querySelectorAll('*').forEach(el => {
    if (el.closest('.marca') || el.closest('[hidden]')) return;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') return;
    const temTxt = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || (/INPUT|SELECT|BUTTON/.test(el.tagName)&&!/checkbox|radio/.test(el.type));
    if (temTxt) { const f = parseFloat(cs.fontSize) * s; if (f < minF) { minF = f; minEl = el.tagName + ' ' + (el.textContent || el.value || '').trim().slice(0, 40); } }
    if (r.left < R.left - 1 || r.right > R.right + 1 || r.top < R.top - 1 || r.bottom > R.bottom + 1) fora.push(el.tagName + '.' + el.className + ' ' + (el.textContent || '').trim().slice(0, 30));
  });
  return { id: sl.id, minF: Math.round(minF * 10) / 10, minEl, fora: fora.slice(0, 5), revs: sl.querySelectorAll('.rev').length, vis: sl.querySelectorAll('.rev.vis').length };
}"""

def responde(pg, rot):
    """Responde todas as questões do quiz do slide (alternativa 2) e a decisão; mede cada estado."""
    nq = pg.evaluate("() => document.querySelectorAll('.slide.on .qq').length")
    for q in range(nq):
        pg.click(f'.slide.on .quiz > .row button:nth-child({q+1})')
        pg.click(f'.slide.on .qq[data-n="{q}"] .opt[data-k="1"]')
        pg.wait_for_timeout(60)
        m = pg.evaluate(MEDE)
        ok(m['minF'] >= 19.9 and not m['fora'], f'{rot} questão {q+1} respondida: fonte min {m["minF"]}px ({m["minEl"]}), fora {m["fora"]}')
    if pg.evaluate("() => !!document.querySelector('.slide.on #decide')"):
        pg.click('#decide .opt[data-v="nego"]'); pg.click('#decide .opt[data-v="atraso"]')

def percorre(pg, rot):
    pos = lambda: pg.text_content('#pos').strip()
    total = int(pos().split('/')[1]); cliques = {}
    for k in range(total):
        ok(pos() == f'{k+1} / {total}', f'{rot} slide {k+1}: posição {pos()}')
        m0 = pg.evaluate(MEDE); sid = m0['id']
        ok(m0['vis'] == 0, f'{rot} slide {k+1} ({sid}): entra com tudo escondido ({m0["vis"]} visíveis)')
        n = 0
        while True:
            antes = pos()
            info = pg.evaluate(MEDE)
            if pg.is_disabled('#prox'):
                ok(info['revs'] == info['vis'], f'{rot} último slide: revelou tudo e o Próximo desligou')
                break
            pg.click('#prox'); pg.wait_for_timeout(90)
            if pos() != antes:
                ok(info['revs'] == info['vis'], f'{rot} slide {k+1} ({sid}): só passou depois de revelar tudo')
                break
            n += 1
        cliques[sid] = n
    return cliques

def mede_tudo(pg, rot):
    """Volta do fim ao começo com Anterior (cada slide abre todo revelado), responde as atividades e mede."""
    pos = lambda: pg.text_content('#pos').strip()
    total = int(pos().split('/')[1])
    for k in range(total, 0, -1):
        m = pg.evaluate(MEDE)
        ok(pos() == f'{k} / {total}' and m['revs'] == m['vis'], f'{rot} slide {k} ({m["id"]}): Anterior abre todo revelado ({m["vis"]}/{m["revs"]})')
        responde(pg, f'{rot} slide {k} ({m["id"]})')
        pg.wait_for_timeout(1100)  # transições e barras terminam antes de medir
        m = pg.evaluate(MEDE)
        ok(m['minF'] >= 19.9 and not m['fora'], f'{rot} slide {k} ({m["id"]}) tudo revelado: fonte min {m["minF"]}px ({m["minEl"]}), fora {m["fora"]}')
        if SHOT: pg.screenshot(path=f'{SHOT}/{rot}-s{k:02d}-{m["id"]}.png')
        if k > 1: pg.click('#ant'); pg.wait_for_timeout(60)

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    for (w, h) in ((1280, 720), (1024, 768), (1024, 600)):
        c = b.new_context(viewport={'width': w, 'height': h})
        pg = c.new_page(); rot = f'{w}x{h}'
        pg.on('pageerror', lambda e: erros.append('pageerror: ' + str(e)))
        pg.on('response', lambda r: erros.append(f'HTTP {r.status}: ' + r.url) if r.status >= 400 else None)
        pg.on('console', lambda m: erros.append('console: ' + m.text) if m.type == 'error' and 'fonts.g' not in m.text else None)
        pg.goto(U); pg.wait_for_function("() => !document.body.classList.contains('esperando')"); pg.wait_for_timeout(400)
        if w == 1280:
            cl = percorre(pg, rot)
            log.append('cliques por slide: ' + json.dumps(cl, ensure_ascii=False))
            ok(len(cl) >= 45, f'{rot}: {len(cl)} slides na versão da aula')
            ok(cl.get('s-flash') == 19, f'flashcards: 10 cartas = 19 cliques sem trocar de slide ({cl.get("s-flash")})')
            for sid in ('s-cor1', 's-cor2', 's-dil1', 's-dil2', 's-dil3', 's-ed1', 's-ed2'):
                ok(cl.get(sid, 0) >= 3, f'{sid}: revelação progressiva ({cl.get(sid)} cliques)')
        else:
            pg.evaluate("() => { const t = document.querySelectorAll('.slide').length; for (let i = 0; i < 2000 && !document.getElementById('prox').disabled; i++) document.getElementById('prox').click() }")
            pg.wait_for_timeout(300)
        mede_tudo(pg, rot)
        c.close()

    # ---------- detalhes na versão da aula ----------
    c = b.new_context(viewport={'width': 1280, 'height': 720})
    pg = c.new_page(); pg.on('pageerror', lambda e: erros.append('pageerror: ' + str(e)))
    pg.goto(U + '?prof'); pg.wait_for_function("() => !document.body.classList.contains('esperando')"); pg.wait_for_timeout(300)
    pos = lambda: pg.text_content('#pos').strip()
    def vai(sid):
        g = 0
        while pg.evaluate("() => document.querySelector('.slide.on').id") != sid and g < 600:
            pg.click('#prox'); pg.wait_for_timeout(10); g += 1
    def revela():
        while pg.evaluate("() => !!document.querySelector('.slide.on .rev:not(.vis)')"): pg.click('#prox'); pg.wait_for_timeout(15)
    vai('s-acesso'); pg.wait_for_timeout(200)
    ok(pg.evaluate("() => !!document.querySelector('#qr0 img, #qr0 canvas')"), 'QR de acesso desenhado (slide do professor)')
    ok(pg.evaluate("() => location.origin + location.pathname") == U, 'QR usa o endereço da página sem ?prof')
    vai('s-intervalo'); pg.click('.slide.on [data-tm="go"]'); pg.wait_for_timeout(1300)
    ok(pg.text_content('.slide.on .tm').strip() != '15:00', f'cronômetro anda ({pg.text_content(".slide.on .tm").strip()})')
    pg.click('.slide.on [data-tm="reset"]'); ok(pg.text_content('.slide.on .tm').strip() == '15:00', 'cronômetro zera')
    vai('s-cor1'); m = pg.evaluate(MEDE); ok(m['vis'] == 0, 'correção 01-05/02 entra escondida (não entrega a resposta antes)')
    vai('s-cor2'); m = pg.evaluate(MEDE); ok(m['vis'] == 0, 'correção 06-10/02 entra escondida')
    revela(); t = pg.text_content('#oTab2')
    ok('6.000' in t and '6.270' in t and '2.030' in t, 'correção: totais 6.000 e 6.270, saldo final 2.030')
    ok('1.380' in pg.text_content('#oMenor') and '08/02' in pg.text_content('#oMenor'), 'correção: menor saldo R$ 1.380 em 08/02')
    vai('s-dil1'); revela(); ok('902' in pg.text_content('#d1Tab') and '1.802' in pg.text_content('#d1c'), 'dilema 1: 902 no dia 10 e 1.802 pagando no dia 13')
    vai('s-dil2'); revela(); ok('1.030' in pg.text_content('#d2Max') and '102' in pg.text_content('#d2Tab'), 'dilema 2: máximo R$ 1.030; as duas coisas = 102')
    vai('s-dil3'); revela(); t = pg.text_content('#d3Tab'); ok('1.130' in t and '330' in t and '2.130' in t, 'dilema 3: 1.130, 330 e 2.130 com sinal')
    vai('s-dil4'); revela(); t = pg.text_content('#d4Cards'); ok('1.002' in t and '1.330' in t and '− 798' in t, f'dilema 4: combinações 1.002, 1.330 e −798')
    revela(); a = pos(); pg.click('#ant'); pg.wait_for_timeout(300); m = pg.evaluate(MEDE)
    ok(m['revs'] == m['vis'], f'Anterior volta com tudo revelado ({m["id"]})')
    pg.click('#prox'); pg.wait_for_timeout(100); ok(pos() == a, 'Próximo no slide já revelado passa direto')
    revela()
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(150); m = pg.evaluate(MEDE)
    ok(m['vis'] == 0 and m['revs'] > 0, f'seta direita passa de slide e o novo entra escondido ({m["id"]})')
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(100); ok(pg.evaluate(MEDE)['vis'] == 1, 'seta direita revela 1')
    vai('s-flash'); pg.click('.fcard'); ok(pg.evaluate("() => document.querySelector('.flash').classList.contains('virada')"), 'clique na carta vira')
    c.close()
    # ---------- reduced motion ----------
    c = b.new_context(viewport={'width': 1280, 'height': 720}, reduced_motion='reduce')
    pg = c.new_page(); pg.goto(U); pg.wait_for_timeout(300)
    td = pg.evaluate("() => getComputedStyle(document.querySelector('.rev')).transitionDuration")
    ok(td in ('0s',), f'reduced-motion: transição {td}')
    c.close()
    # ---------- celular 375 ----------
    c = b.new_context(viewport={'width': 375, 'height': 812}, is_mobile=True, has_touch=True)
    pg = c.new_page()
    pg.on('pageerror', lambda e: erros.append('375 pageerror: ' + str(e)))
    pg.goto(U); pg.wait_for_timeout(600)
    pos = lambda: pg.text_content('#pos').strip()
    larg = []; guard = 0; pior = ''
    while guard < 800:
        guard += 1
        w = pg.evaluate("() => Math.max(document.documentElement.scrollWidth, document.querySelector('.slide.on').scrollWidth, document.querySelector('.slide.on .stage').scrollWidth)")
        if w > 375 and not pior: pior = pg.evaluate("() => document.querySelector('.slide.on').id")
        larg.append(w)
        d = pg.evaluate("() => [...document.querySelectorAll('.slide.on .rev:not(.vis)')].filter(e => getComputedStyle(e).display !== 'none' && !e.classList.contains('hl') && !e.classList.contains('tag')).length")
        if d: falhas.append(f'FALHA 375 {pos()}: .rev escondidos ocupando espaço ({d})')
        if pg.is_disabled('#prox'): break
        pg.tap('#prox'); pg.wait_for_timeout(30)
    ok(max(larg) <= 375, f'375: sem rolagem lateral (máx {max(larg)}px {pior})')
    t = pos().split(' / ')
    ok(t[0] == t[1], f'375: percorreu até o fim ({pos()})')
    c.close(); b.close()

print('\n'.join(log)); print('\n'.join(falhas)); print('ERROS JS:', erros or 'nenhum')
print('RESUMO: %d ok, %d falhas' % (len(log), len(falhas)))
sys.exit(1 if falhas or [e for e in erros if 'Failed to load resource' not in e] else 0)
