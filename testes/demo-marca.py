# A demonstração mandada a uma loja não pode mostrar a marca nem os dados de outro cliente. Uso: servidor na raiz, porta 8765.
import asyncio, re, sys
from playwright.async_api import async_playwright
U = 'http://localhost:8765/'; RUIM = re.compile(r'ittencourtt|\bHugo\b|Cassio|Breno|Hangel|Ellen|ellen_nail'); mal = 0
CASOS = [('barbearia/index.html?demo&loja=Barbearia%20Dom%20Teste', 'Barbearia Dom Teste'), ('barbearia/index.html?demo', 'Barbearia Modelo'), ('barbearia/agendar.html?demo&loja=Barbearia%20Dom%20Teste', 'Barbearia Dom Teste'),
         ('barbearia/agendar.html?b=modelo-barbearia-dom-teste&demo', 'Barbearia Dom Teste'), ('unhas/index.html?demo&loja=Nails%20Teste', 'Nails Teste'), ('unhas/agenda.html?demo&loja=Nails%20Teste', 'Nails Teste'), ('barbearia/index.html?demo&marca=bittencourtt', 'Bittencourtt')]
async def main():
    global mal
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for url, nome in CASOS:
            c = await b.new_context(viewport={'width': 390, 'height': 844}, locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); g = await c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:150]))
            await g.goto(U + url); await g.wait_for_timeout(4500); ve = [await g.inner_text('body') + await g.title()]
            if 'barbearia/index' in url:
                await g.locator('[data-act=login]').click(); await g.wait_for_timeout(4500)
                for v in ('Agenda', 'Caixa', 'Clientes', 'WhatsApp', 'Mais'):
                    x = g.locator('#bottomNav button', has_text=v)
                    if await x.count(): await x.first.click(force=True); await g.wait_for_timeout(900); ve.append(await g.inner_text('body'))
            t = '\n'.join(ve); achou = [] if 'marca=' in url else [t[max(0, m.start() - 25):m.end() + 25].replace('\n', ' ') for m in RUIM.finditer(t)][:4]; bom = nome.lower() in t.lower() and not achou and not er; mal += not bom
            print('ok ' if bom else 'ERRO', url, achou, er); await c.close()
        await b.close()
asyncio.run(main()); print('problemas:', mal); sys.exit(bool(mal))
