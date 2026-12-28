# Aviso flutuante do painel: some sozinho, não cobre os botões do topo no notebook, e o cadastro continua no Início.
import asyncio, os
from playwright.async_api import async_playwright
P = os.environ.get('PRINTS', '/tmp/s'); ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += 0 if c else 1; print('ok  ' if c else 'ERRO', n, '' if c else x)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for W, H in ((390, 844), (1366, 768)):
            c = await b.new_context(viewport={'width': W, 'height': H}, color_scheme='dark', locale='pt-BR', timezone_id='America/Bahia', service_workers='block')
            g = await c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200]))
            await g.goto('http://localhost:8765/painel/index.html?demo'); a = g.locator('.hrav.on', has_text='se cadastrou')
            await a.wait_for(timeout=30000); await g.wait_for_timeout(900); r = await a.bounding_box(); await g.screenshot(path=f'{P}/aviso-painel-{W}.png')
            ok(f'{W} dentro da tela', r['x'] >= 0 and r['y'] >= 0 and r['x'] + r['width'] <= W and r['y'] + r['height'] <= H, r)
            if W > 900: ok(f'{W} topo livre', r['y'] > H / 2, r)
            await g.mouse.move(W / 2, H / 2 if W < 900 else 100); await g.wait_for_timeout(13500)
            ok(f'{W} some sozinho', await a.count() == 0); ok(f'{W} cadastro segue no Início', 'esperando você' in await g.inner_text('body')); ok(f'{W} sem erro', not er, er); await c.close()
        await b.close()
    print('problemas:', ruim); raise SystemExit(1 if ruim else 0)
asyncio.run(main())
