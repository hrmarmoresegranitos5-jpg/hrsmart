# Promoção de inauguração na proposta do painel (?demo). Servidor na raiz, porta 8765.
import sys
from playwright.sync_api import sync_playwright
from urllib.parse import unquote
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else str(x)[:400])
with sync_playwright() as p:
    b = p.chromium.launch()
    for W, H, T in ((390, 844, 'dark'), (1366, 768, 'light')):
        c = b.new_context(viewport={'width': W, 'height': H}, color_scheme=T, locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); c.add_init_script("window.__z=[];window.open=u=>{__z.push(String(u));return null}")
        g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto('http://localhost:8765/painel/index.html?demo'); g.wait_for_selector('#nav [data-v=apps], #lado [data-v=apps]', state='attached'); g.wait_for_timeout(2500)
        g.evaluate("[...document.querySelectorAll('[data-act=ir]')].find(x=>x.dataset.v==='vendas').click()"); g.wait_for_timeout(300)
        t = lambda s: (g.locator(s).first.click(), g.wait_for_timeout(450))
        t('[data-act=vColar]'); g.fill('#vcT', 'Estúdio Exemplo; unhas; 74 99999-0001\nBarbearia Exemplo; barbearia; 74 99999-0002'); t('[data-act=vColarOk]')
        t('.v-r:has-text("Estúdio Exemplo"), .vf-i:has-text("Estúdio Exemplo")'); t('#sheet [data-act=vProposta]'); ok(f'{W} já vem 49,90', float(g.input_value('#vpM')) == 49.9, g.input_value('#vpM'))
        t('[data-act=vPropVer]'); s = g.inner_text('#sheet'); ok(f'{W} proposta mostra a promoção', 'Promoção de inauguração' in s and '49,90' in s, s); ok(f'{W} largura', g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0); g.wait_for_timeout(500); g.screenshot(path=f'{P}/promo-{W}.png')
        t('[data-act=vProposta]:has-text("Mudar")'); g.fill('#vpM', '60'); t('[data-act=vPropVer]'); ok(f'{W} outro valor não diz promoção', 'inauguração' not in g.inner_text('#sheet'))
        t('[data-act=vProposta]:has-text("Mudar")'); g.fill('#vpM', '49.90'); t('[data-act=vPropVer]'); t('[data-act=vPropZap]'); z = unquote(g.evaluate('__z.at(-1)')); ok(f'{W} texto do WhatsApp', 'Promoção de inauguração da HR Smart' in z and '49,90' in z, z)
        if W < 900: print(z.split('text=')[-1])
        ok(f'{W} sem erro', not er, er); c.close()
    b.close()
print('problemas:', mal); sys.exit(bool(mal))
