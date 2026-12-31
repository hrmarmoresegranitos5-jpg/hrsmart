# Bom dia do chefe na tela: cartão em Ajustes (ligar, hora, nomes, prévia) e o toque no aviso (#dia) abre o Seu dia no Sexta-feira. Uso: python3 -m http.server 8765 e python3 testes/bom-dia-tela.py [pasta]
import sys, os, re
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/bd'; os.makedirs(D, exist_ok=True); ruim = 0; B = 'http://localhost:8765/painel/index.html?demo'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, w, h, tema in (('celular', 390, 844, 'dark'), ('claro', 360, 740, 'light'), ('notebook', 1366, 768, 'dark')):
        fora = []; c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=tema, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', device_scale_factor=2 if w < 900 else 1); c.route(re.compile('^https://'), lambda r: (fora.append(r.request.url), r.abort())); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
        g.goto(B); g.wait_for_selector('#view .kpis', timeout=20000); g.wait_for_timeout(1500); g.evaluate("[...document.querySelectorAll('[data-act=ir][data-v=ajustes]')].find(e=>e.offsetParent).click()"); d = g.locator('.dia-c'); d.wait_for(); g.wait_for_timeout(2500); [x.click() for x in g.locator('button:visible', has_text=re.compile('^Depois$')).all()]; g.wait_for_timeout(600)
        t = d.inner_text(); ok(f'{nome}: prévia com quem está devendo', 'Bom dia' in t and re.search(r'Devendo: .+\(\d+ dia', t), t); ok(f'{nome}: hora padrão 7h30', '7h30' in t); d.scroll_into_view_if_needed(); d.evaluate("e=>e.scrollIntoView({block:'center'})"); g.wait_for_timeout(500); g.screenshot(path=f'{D}/{nome}-1.png')
        d.locator('[data-n="1"]').click(); g.wait_for_timeout(300); ok(f'{nome}: mais tarde vira 8h', '8h' in d.locator('.dia-h b').inner_text()); [(d.locator('[data-n="-1"]').click(), g.wait_for_timeout(120)) for _ in range(6)]; ok(f'{nome}: não passa das 5h', d.locator('[data-n="-1"]').is_disabled() and d.locator('.dia-h b').inner_text() == '5h')
        d.locator('[data-in=diaNomes]').click(); g.wait_for_timeout(300); t = d.locator('.dia-p').inner_text(); ok(f'{nome}: sem nomes mostra só quantidades', re.search(r'\d+ clientes? devendo', t) and '(' not in t, t); ok(f'{nome}: nada sobra para os lados', g.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        ok(f'{nome}: botões de pelo menos 44 px', d.evaluate("e=>[...e.querySelectorAll('button')].every(b=>b.getBoundingClientRect().height>=44)")); d.locator('[data-in=diaOn]').click(); g.wait_for_timeout(300); ok(f'{nome}: desligado some a prévia', d.locator('.dia-p').count() == 0); ok(f'{nome}: demonstração não fala com o servidor', not [u for u in fora if 'hr/dia' in u], fora); ok(f'{nome}: sem erro', not er, er)
        g.goto('about:blank'); g.goto(B + '#dia'); f = g.frame_locator('#sxCaixa iframe'); f.locator('.feito.dia').wait_for(timeout=25000); g.wait_for_timeout(2500); ok(f'{nome}: tocar no aviso abre o Seu dia', 'Cobrar' in f.locator('.feito.dia').first.inner_text() and f.locator('.feito.dia').count() == 1); ok(f'{nome}: o endereço fica limpo', '#' not in g.url, g.url); g.screenshot(path=f'{D}/{nome}-2.png'); c.close()
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
