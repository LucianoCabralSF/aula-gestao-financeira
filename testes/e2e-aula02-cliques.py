# Teste no navegador (Playwright + Chrome) da revelação por clique da Aula 02.
# Uso: com `node testes/servidor-local.mjs 8794` rodando:  py testes/e2e-aula02-cliques.py [pasta-para-prints]
# 1280x720: percorre os 16 slides só com Próximo, conta os cliques de cada slide, confere que só passa depois
# de revelar tudo, mede a fonte efetiva mínima (>= 20 px) e se algo sai do palco com tudo revelado e as
# atividades respondidas; testa Anterior, teclado e prefers-reduced-motion. 375 px: sem rolagem lateral.
# Sem login: nada é gravado no aparelho.
import sys, json
from playwright.sync_api import sync_playwright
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
  return { minF: Math.round(minF * 10) / 10, minEl, fora: fora.slice(0, 5), revs: sl.querySelectorAll('.rev').length, vis: sl.querySelectorAll('.rev.vis').length };
}"""

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    # ---------- projetor 1280x720 ----------
    c = b.new_context(viewport={'width': 1280, 'height': 720})
    pg = c.new_page()
    pg.on('pageerror', lambda e: erros.append('pageerror: ' + str(e)))
    pg.on('response', lambda r: erros.append('404: ' + r.url) if r.status >= 400 else None)
    pg.on('console', lambda m: erros.append('console: ' + m.text) if m.type == 'error' and 'fonts.g' not in m.text else None)
    pg.goto(U); pg.wait_for_timeout(800)
    pos = lambda: pg.text_content('#pos').strip()
    cliques = []
    for k in range(16):
        ok(pos() == f'{k+1} / 16', f'slide {k+1}: posicao {pos()}')
        n = 0
        info0 = pg.evaluate(MEDE)
        ok(info0['vis'] == 0, f'slide {k+1}: entra com tudo escondido ({info0["vis"]} visiveis)')
        while True:
            antes = pos()
            if pg.is_disabled('#prox'):
                break
            info = pg.evaluate(MEDE)
            if info['revs'] == info['vis']:
                # tudo revelado: respostas das atividades antes de medir
                sel = pg.evaluate("() => document.querySelector('.slide.on [data-quiz]') ? 1 : 0")
                if sel:
                    for q in range(3):
                        pg.click(f'.slide.on .quiz > .row button:nth-child({q+1})')
                        pg.click(f'.slide.on .qq[data-n="{q}"] .opt[data-k="1"]')
                        pg.wait_for_timeout(200)
                        m = pg.evaluate(MEDE)
                        ok(m['minF'] >= 19.9 and not m['fora'], f'slide {k+1} questao {q+1} respondida: fonte min {m["minF"]}px ({m["minEl"]}), fora {m["fora"]}')
                if k == 12:
                    pg.click('#decide .opt[data-v="nego"]'); pg.click('#decide .opt[data-v="atraso"]')
                pg.wait_for_timeout(700)
                m = pg.evaluate(MEDE)
                ok(m['minF'] >= 19.9 and not m['fora'], f'slide {k+1} tudo revelado: fonte min {m["minF"]}px ({m["minEl"]}), fora {m["fora"]}')
                if SHOT: pg.screenshot(path=f'{SHOT}/s{k+1:02d}.png')
            pg.click('#prox'); pg.wait_for_timeout(120)
            if pos() != antes:
                ok(info['revs'] == info['vis'], f'slide {k+1}: so passou depois de revelar tudo')
                break
            n += 1
        cliques.append(n)
        if k == 15:
            m = pg.evaluate(MEDE)
            ok(m['revs'] == m['vis'] and pg.is_disabled('#prox'), 'ultimo slide: revelou tudo e Proximo desligou')
    log.append('cliques por slide: ' + json.dumps(cliques))
    # ---------- Anterior ----------
    pg.click('#ant'); pg.wait_for_timeout(500)
    m = pg.evaluate(MEDE); ok(pos() == '15 / 16' and m['revs'] == m['vis'], f'Anterior: volta ao 15 com tudo revelado ({m})')
    pg.click('#ant'); pg.wait_for_timeout(500)
    m = pg.evaluate(MEDE); ok(pos() == '14 / 16' and m['revs'] == m['vis'] == 5, f'Anterior: volta ao 14 com os 5 revelados ({m["vis"]}/{m["revs"]})')
    pg.click('#prox'); pg.wait_for_timeout(300); ok(pos() == '15 / 16', 'Proximo no slide ja revelado passa direto')
    for _ in range(12): pg.click('#ant'); pg.wait_for_timeout(80)
    ok(pos() == '3 / 16', f'Anterior chega ao 3 ({pos()})')
    m = pg.evaluate(MEDE); ok(m['vis'] == m['revs'] == 5, 'slide 3 voltando: pergunta e resposta visiveis')
    # teclado
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(150); ok(pos() == '4 / 16', 'seta direita passa (tudo revelado no 3)')
    m = pg.evaluate(MEDE); ok(pos() == '4 / 16' and m['vis'] == 0, 'slide 4 entra escondido (seta)')
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(150); m = pg.evaluate(MEDE); ok(m['vis'] == 1, 'seta direita revela 1')
    # quiz preserva resposta ao alternar
    for _ in range(3): pg.click('#prox'); pg.wait_for_timeout(60)
    while pos() != '7 / 16': pg.click('#prox'); pg.wait_for_timeout(60)
    pg.click('.slide.on .quiz > .row button:nth-child(1)')
    ok('errada' in (pg.get_attribute('.slide.on .qq[data-n="0"] .opt[data-k="1"]', 'class') or ''), 'quiz: resposta preservada na aba')
    # decidir: opcoes invisiveis nao sao clicaveis
    while pos() != '13 / 16': pg.click('#prox'); pg.wait_for_timeout(60)
    pe = pg.evaluate("() => getComputedStyle(document.querySelector('#decide .opt')).pointerEvents")
    log.append('decidir ao voltar/entrar: pointer-events da 1a opcao = ' + pe)
    c.close()
    # ---------- reduced motion ----------
    c = b.new_context(viewport={'width': 1280, 'height': 720}, reduced_motion='reduce')
    pg = c.new_page(); pg.goto(U); pg.wait_for_timeout(300)
    td = pg.evaluate("() => getComputedStyle(document.querySelector('.rev')).transitionDuration")
    ok(td in ('0s',), f'reduced-motion: transicao {td}')
    c.close()
    # ---------- celular 375 ----------
    c = b.new_context(viewport={'width': 375, 'height': 812}, is_mobile=True, has_touch=True)
    pg = c.new_page()
    pg.on('pageerror', lambda e: erros.append('375 pageerror: ' + str(e)))
    pg.goto(U); pg.wait_for_timeout(600)
    pos = lambda: pg.text_content('#pos').strip()
    larg = []
    for k in range(16):
        d = pg.evaluate("() => { const sl=document.querySelector('.slide.on'); const h=[...sl.querySelectorAll('.rev:not(.vis)')].filter(e=>getComputedStyle(e).display!=='none').length; return h }")
        ok(d == 0, f'375 slide {k+1}: .rev escondidos nao ocupam espaco')
        guard = 0
        while guard < 30:
            guard += 1
            w = pg.evaluate("() => Math.max(document.documentElement.scrollWidth, document.querySelector('.slide.on').scrollWidth)")
            larg.append(w)
            antes = pos()
            if pg.is_disabled('#prox'): break
            pg.tap('#prox'); pg.wait_for_timeout(120)
            if pos() != antes: break
    ok(max(larg) <= 375, f'375: sem rolagem lateral (max {max(larg)}px)')
    ok(pos() == '16 / 16', '375: percorreu ate o fim')
    c.close(); b.close()

print('\n'.join(log)); print('\n'.join(falhas)); print('ERROS JS:', erros or 'nenhum')
print('RESUMO: %d ok, %d falhas' % (len(log), len(falhas)))
sys.exit(1 if falhas or [e for e in erros if 'Failed to load resource' not in e] else 0)
