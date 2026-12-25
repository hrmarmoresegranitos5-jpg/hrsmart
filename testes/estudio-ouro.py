# Detalhes dourados: Ellen começa ligada, outra loja começa desligada, a chave em Ajustes liga e desliga, e sem movimento nada fica escondido. Servidor na raiz, porta 8765.
import asyncio, sys
from playwright.async_api import async_playwright
U = 'http://localhost:8765/unhas/'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else x)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); tem = "document.documentElement.classList.contains('ouro')"
        async def novo(**k):
            c = await b.new_context(viewport={'width': 390, 'height': 844}, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', **k); g = await c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)[:160])); return g
        g = await novo(color_scheme='dark'); await g.goto(U + 'index.html?demo'); await g.wait_for_timeout(5000); ok('Ellen já vem com dourado', await g.evaluate(tem))
        await g.evaluate("(()=>{const x=document.createElement('button');x.dataset.a='ir';x.dataset.v='ajustes';document.querySelector('main').append(x);x.click()})()"); await g.wait_for_timeout(700); s = g.locator('[data-a=ouro]')
        ok('chave marcada', await s.is_checked()); await s.evaluate('e=>e.click()'); await g.wait_for_timeout(900); ok('desliga', not await g.evaluate(tem) and not await s.is_checked())
        await g.goto(U + 'agendar.html?demo'); await g.wait_for_timeout(3000); ok('site da cliente acompanha', not await g.evaluate(tem)); ok('sem erro', not g.er, g.er)
        g = await novo(); await g.goto(U + 'agenda.html?demo&loja=Nails%20Teste'); await g.wait_for_timeout(4500); ok('outra loja começa sem dourado', not await g.evaluate(tem)); ok('sem erro', not g.er, g.er)
        g = await novo(reduced_motion='reduce'); await g.goto(U + 'agendar.html?demo'); await g.wait_for_timeout(3000); ok('sem movimento: parado', await g.evaluate("getComputedStyle(document.querySelector('.cl-placa'),'::after').animationName") == 'none'); ok('sem erro', not g.er, g.er)
        await b.close()
asyncio.run(main()); print('problemas:', mal); sys.exit(bool(mal))
