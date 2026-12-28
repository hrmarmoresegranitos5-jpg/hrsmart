# Painel (?demo): medidor de espaço das fotos e convite do produto Fotos na nuvem. Uso: python3 -m http.server 8765 e python3 testes/painel-fotos.py [pasta]
import asyncio, sys, os
from playwright.async_api import async_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp'; ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += (not c); print('ok  ' if c else 'ERRO', n, x if not c else '')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**({'executable_path': '/usr/bin/google-chrome'} if os.path.exists('/usr/bin/google-chrome') else {}))
        for W, H, T in ((390, 844, 'dark'), (1366, 768, 'light')):
            c = await b.new_context(viewport={'width': W, 'height': H}, color_scheme=T, locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); g = await c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); await g.goto('http://localhost:8765/painel/index.html?demo'); await g.wait_for_timeout(4000)
            await g.evaluate("document.querySelectorAll('.hrav [aria-label=\"Fechar aviso\"],[role=alertdialog] button[aria-label]').forEach(b=>b.click())"); cl = lambda s: g.evaluate("s=>document.querySelector(s).click()", s); e = g.locator('.esp').first; ok('passou de 70%: avisa no Início', await e.count() == 1); await e.scroll_into_view_if_needed(); await g.wait_for_timeout(300); await e.screenshot(path=f'{P}/espaco-{W}.png'); x = await e.inner_text(); ok('mostra quanto cada um usa', '7,9 GB' in x and '5,2 GB' in x, x)
            await g.evaluate("[...document.querySelectorAll('[data-act=ir]')].find(x=>x.dataset.v==='apps').click()"); await g.wait_for_timeout(500); ok('em Apps o medidor aparece sempre', await g.locator('.esp').count() == 1); await cl('[data-act=novoSistema]'); await g.wait_for_timeout(300); await cl('#sheet [data-act=novoLinkFot]'); await g.wait_for_timeout(500); x = await g.inner_text('#sheet'); ok('formulário não fala em ateliê', 'teliê' not in x and 'Nome do negócio' in x, x[:200]); ok('sugere R$ 19,90', await g.evaluate("[...document.querySelectorAll('#sheet input')].some(i=>+i.value.replace(',','.')===19.9)"))
            await g.fill('#sheet [data-k=empresa]', 'Doce da Praça'); await g.screenshot(path=f'{P}/fotos-convite-{W}.png'); await cl('#sheet [data-act=criarLinkAtl]'); await g.wait_for_timeout(700); lk = await g.inner_text('#sheet code'); ok('link abre o Fotos na nuvem', '/fotos/convite.html?convite=' in lk, lk)
            d = await g.evaluate("()=>{const s=Object.keys(localStorage).find(x=>x.endsWith('root_convites'));return Object.values(JSON.parse(localStorage.getItem(s))).find(x=>x.bid==='doce-da-praca')}"); ok('convite certo', d and d['tipo'] == 'atelie' and d['modo'] == 'fotos' and d['geral'] is True, d); ok('cabe na tela', await g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0); ok('sem erro', not er, er); await c.close()
        await b.close(); sys.exit(1 if ruim else 0)
asyncio.run(main())
