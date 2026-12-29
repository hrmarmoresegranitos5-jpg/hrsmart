# Confere a página de baixar: links existem, textos cabem, QR certo, ?instalar abre a tela de instalar em cada sistema (Android e iPhone).
# Uso, na raiz: python3 -m http.server 8765 e python3 testes/baixar.py [pasta dos prints]
import os, sys
from urllib.parse import urlsplit, urljoin
from playwright.sync_api import sync_playwright
U = 'http://localhost:8765/site/baixar.html'; D = sys.argv[1] if len(sys.argv) > 1 else ''; ruim = 0
AND = 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'
IPH = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
def diz(ok, *a):
    global ruim
    if not ok: ruim += 1
    print('ok  ' if ok else 'ERRO', *a)
with sync_playwright() as p:
    b = p.chromium.launch()
    def ctx(w, h, ua=None, cs='light', cel=False): return b.new_context(viewport={'width': w, 'height': h}, user_agent=ua, color_scheme=cs, is_mobile=cel, has_touch=cel, locale='pt-BR', service_workers='block', device_scale_factor=2 if cel else 1)
    apps = []
    for nome, a in {'cel-claro': (390, 844, AND, 'light', True), 'cel-escuro': (390, 844, AND, 'dark', True), 'cel-360': (360, 740, AND, 'dark', True), 'pc-claro': (1366, 768), 'pc-escuro': (1366, 768, None, 'dark')}.items():
        c = ctx(*a); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(U); g.wait_for_timeout(900)
        for y in range(0, 6000, 500): g.evaluate(f'scrollTo(0,{y})'); g.wait_for_timeout(60)
        g.evaluate('scrollTo(0,0)')
        largo = g.evaluate("[document.documentElement.scrollWidth>innerWidth, [...document.querySelectorAll('.b,h1,h2,p')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1).length, [...document.images].filter(i=>!i.naturalWidth).length, [...document.querySelectorAll('.b,.lk a')].filter(e=>e.offsetParent&&e.offsetHeight<44).length]")
        diz(not er and largo == [False, 0, 0, 0], nome, 'sem erro, cabe, fotos ok, botões grandes', largo, er)
        if D: g.wait_for_timeout(500); g.screenshot(path=f'{D}/baixar-{nome}.png'); g.screenshot(path=f'{D}/baixar-{nome}-tudo.png', full_page=True)
        if nome == 'cel-claro':
            hs = g.evaluate("[...document.querySelectorAll('a[href]')].map(a=>a.href)"); apps = sorted({h for h in hs if 'instalar' in h and 'localhost' in h})
            for h in sorted({h for h in hs if 'localhost' in h}):
                f = urlsplit(h).path[1:]; diz(os.path.exists(f + ('index.html' if f.endswith('/') or not f else '')), 'existe', f)
            print('\n'.join(sorted({h for h in hs if 'github' in h})))
        if nome == 'pc-claro':
            g.click('[data-qr="0"]'); g.wait_for_selector('.qr svg'); diz(True, 'QR'); D and g.locator('#jan').screenshot(path=f'{D}/baixar-qr.png'); g.click('#janX')
            g.route('**/releases/**', lambda r: r.fulfill(body='x', headers={'content-type': 'application/octet-stream', 'content-disposition': 'attachment; filename=x.exe'})); g.click('.b[data-win="0"]'); g.wait_for_timeout(500); diz(g.locator('#jan ol').is_visible(), 'aviso do Windows')
            D and g.screenshot(path=f'{D}/baixar-win.png')
        c.close()
    c = ctx(390, 844, IPH, 'dark', True); g = c.new_page(); g.goto(U); g.wait_for_timeout(600); diz('ig.me' in g.get_attribute('#fala', 'href'), 'sem número: Instagram'); diz(g.locator('#ramos a').count() == g.locator('.app').count() and len(set(g.evaluate("[...document.querySelectorAll('#ramos img')].map(i=>i.src)"))) == 10, 'um ícone diferente por ramo')
    g.click('#ramos a[href="#estudio"]'); g.wait_for_timeout(1500); y = g.evaluate("document.querySelector('#estudio').getBoundingClientRect().top"); diz(60 <= y < 200, 'ramo leva ao sistema', y); diz(g.locator('#pedidocerto a[href*=instalar],#celulares a[href*=instalar]').count() == 0, 'só demonstração não diz Instalar')
    g.goto(U + '?w=5574900000000'); g.wait_for_timeout(400); diz('wa.me/5574900000000' in g.get_attribute('#fala', 'href') and 'WhatsApp' in g.inner_text('#fala'), 'com número: WhatsApp'); c.close()
    for ua, n in ((AND, 'android'), (IPH, 'iphone')):
        for i, h in enumerate(apps):
            c = ctx(390, 780, ua, 'light', True); g = c.new_page(); g.goto(h); g.wait_for_timeout(4500); o = g.locator('#hrin'); v = o.count() == 1
            por_cima = v and g.evaluate("!!document.elementFromPoint(195,300)?.closest('#hrin')"); diz(v and por_cima and '?instalar' not in g.url and '&instalar' not in g.url, n, h.split('8765/')[1], '→', g.url.split('8765/')[1], (o.inner_text()[:50].replace('\n', ' / ') if v else 'não abriu'))
            if n == 'iphone': diz(g.locator('.in-p li').count() >= 3 and g.locator('.in-fotos figure').count() == 3 and g.evaluate("[...document.querySelectorAll('.in-fotos img')].every(i=>i.getAttribute('src'))"), 'passos e fotos no iPhone')
            if D: g.screenshot(path=f'{D}/inst-{n}-{i}.png')
            c.close()
    b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
