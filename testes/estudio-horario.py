# O horário tocado uma vez vale até o fim, e sem sinal nada fala de sinal. Servidor na raiz, porta 8765.
import asyncio, sys
from playwright.async_api import async_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else x)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for url, com in (('agendar.html?demo', 'servico'), ('agendar.html?demo', 'modelo'), ('agenda.html?demo&ramo=olhar', 'vazio')):
            c = await b.new_context(viewport={'width': 390, 'height': 844}, color_scheme='dark', locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); g = await c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:160]))
            await g.goto('http://localhost:8765/unhas/' + url); await g.wait_for_selector('[data-c=vaga]', timeout=15000); v = g.locator('[data-c=vaga]').nth(1); h = await v.inner_text()
            marcado = await g.locator('.cl-sv.on').count(); await v.evaluate('e=>e.click()'); await g.wait_for_timeout(1000)
            if com == 'vazio' or not marcado:
                ok(f'{com}: pede só o serviço', await g.locator('#clDados').count() == 0); await g.locator('.cl-sv').first.evaluate('e=>e.click()'); await g.wait_for_timeout(400); t = await g.inner_text('.cl-barra'); ok(f'{com}: barra já mostra o horário', h in t and 'Continuar' in t, t); await g.locator('.cl-barra .pri').click(); await g.wait_for_timeout(1000)
            ok(f'{com}: foi direto para os dados', await g.locator('#clDados').count() == 1 and h in await g.inner_text('.cl-resumo'), await g.inner_text('body')); t = await g.inner_text('body'); ok(f'{com}: sem sinal', 'sinal' not in t.lower(), t)
            if com == 'servico': await g.screenshot(path=f'{P}/hr-dados.png')
            if com == 'modelo':
                await g.locator('.cl-cab [data-c=volta]').click(); await g.wait_for_timeout(900); ok('voltar mostra o mesmo horário marcado', h == await g.locator('#clHoras .on').inner_text())
                await g.locator('.cl-cab [data-c=volta]').click(); await g.wait_for_timeout(900); await g.locator('[data-c=zoom]').first.evaluate('e=>e.click()'); await g.wait_for_timeout(700); await g.locator('.cl-zoom .pri').first.click(); await g.wait_for_timeout(700); await g.screenshot(path=f'{P}/hr-barra.png'); t = await g.inner_text('.cl-barra'); ok('trocar o modelo não apaga o horário', h in t, t)
                await g.locator('.cl-barra .pri').click(); await g.wait_for_timeout(1000); ok('segue para os dados', await g.locator('#clDados').count() == 1); await g.locator('.cl-tr').click(); await g.wait_for_timeout(900); o = g.locator('#clHoras button:not(.on)').first; n = await o.inner_text(); await o.click(); await g.locator('.cl-barra .pri').click(); await g.wait_for_timeout(500); ok('Trocar horário funciona', n in await g.inner_text('.cl-resumo')); h = n
            await g.fill('[name=nome]', 'Cliente Teste'); await g.fill('[name=tel]', '74999990000'); await g.check('[name=aceite]'); await g.locator('#clOk').click(); await g.wait_for_selector('.cl-st'); await g.wait_for_timeout(2300); t = await g.inner_text('body'); ok(f'{com}: marcou no horário certo, sem sinal', 'Pedido enviado' in t and h in t and 'sinal' not in t.lower(), t)
            if com == 'servico': await g.screenshot(path=f'{P}/hr-pedido.png')
            ok(f'{com}: sem erro', not er, er); await c.close()
        await b.close()
asyncio.run(main()); print('problemas:', mal); sys.exit(bool(mal))
