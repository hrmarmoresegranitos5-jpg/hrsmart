# Cérebro HR (painel ?demo): palco, gráficos, perguntas, modo cinema e tela sem reiniciar.
# Uso: python3 -m http.server 8765 (na raiz) e python3 testes/cerebro.py [pasta dos prints]
import asyncio, sys
from playwright.async_api import async_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp'; ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += (not c); print('ok ' if c else 'ERRO', n, x if not c else '')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for W, H, T, R in ((390, 844, 'dark', None), (360, 740, 'light', None), (1366, 768, 'dark', None), (1366, 768, 'light', 'reduce')):
            c = await b.new_context(viewport={'width': W, 'height': H}, color_scheme=T, reduced_motion=R, locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); await c.add_init_script("localStorage.setItem('hr_cv_flut','[\"a\"]')")
            g = await c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:300])); k = f'{W}-{T}'
            await g.goto('http://localhost:8765/painel/index.html?demo'); await g.wait_for_selector('#nav button', state='attached'); await g.wait_for_timeout(2500)
            if W < 900: await g.screenshot(path=f'{P}/cb-inicio-{k}.png')
            await g.locator('[data-act=ir][data-v=cerebro]').locator('visible=true').first.click(); await g.wait_for_timeout(3000); print('==', k)
            await g.screenshot(path=f'{P}/cb-topo-{k}.png'); ok('8 nós', await g.locator('.cb-no').count() == 8); ok('sem rolagem de lado', await g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0)
            cort = await g.evaluate("[...document.querySelectorAll('.cb-no,.cb-no *,.cb-av span,.cb-b span')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!='inline').map(e=>e.textContent)"); ok('nada cortado', not cort, cort)
            await g.evaluate("window.__c=document.querySelector('#cbCv')"); await g.evaluate("dispatchEvent(new Event('resize'))"); await g.wait_for_timeout(200); ok('redesenhar não reinicia o palco', await g.evaluate("window.__c===document.querySelector('#cbCv')"))
            for q, t in (('Quem está devendo?', 'atraso'), ('quanto entrou este mês', 'Entraram'), ('qual sistema mais usado', 'Lanche Exemplo'), ('as apis estão no ar', 'respondendo'), ('quantos clientes', 'ativos'), ('quanto do banco usamos', '62%'), ('receita de bolo', 'não sei')):
                await g.fill('#cbP', q); await g.press('#cbP', 'Enter'); r = await g.inner_text('#cbR'); ok(q, t in r, r)
            await g.locator('[data-act=cbChama]').first.click(); await g.wait_for_timeout(500); ok('mensagem para quem esfriou', 'menos usado' in await g.input_value('#cbM')); await g.screenshot(path=f'{P}/cb-chama-{k}.png'); await g.locator('#sheet .ib').first.click(); await g.wait_for_timeout(400)
            await g.locator('.cb-ml button').nth(12).click(); ok('dia do uso', ':' in await g.inner_text('#cbDia')); await g.locator('.cb-g:not(.cb-ug) .gp').first.click(); ok('mês escolhido', await g.locator('.cb-g:not(.cb-ug) .gp.on').count() == 1)
            await g.locator('[data-k=g][data-act=cbMed]').click(); await g.locator('.cb-ug .gp').nth(3).click(); ok('dia do consumo', 'gravações' in await g.inner_text('#cbUsoB .cb-lei')); await g.locator('[data-k=l][data-act=cbMed]').click(); await g.locator('.cb-ug .gp').last.click()
            await g.locator('.cb-ap').first.click(); await g.wait_for_timeout(400); ok('ficha da API', 'Média' in await g.inner_text('#sheet')); await g.locator('#sheet .ib').first.click(); await g.wait_for_timeout(300)
            await g.wait_for_timeout(900); await g.screenshot(path=f'{P}/cb-tudo-{k}.png', full_page=True)
            await g.locator('#cbUsoB').screenshot(path=f'{P}/cb-uso-{k}.png'); await g.locator('[data-act=cbCinema]').click(); await g.wait_for_timeout(2600); await g.screenshot(path=f'{P}/cb-cine1-{k}.png')
            for i in range(2, 8):
                await g.locator('[data-c=pro]').click(); await g.wait_for_timeout(1700 if i in (2, 3, 6) else 200)
                if i in (2, 3, 6): await g.screenshot(path=f'{P}/cb-cine{i}-{k}.png')
                sob = await g.evaluate("(()=>{const a=document.querySelector('#cbCine .ce').getBoundingClientRect(),b=document.querySelector('#cbCine .tr').getBoundingClientRect();return a.bottom-b.top})()"); ok(f'cena {i} cabe', sob <= 0, sob)
            await g.keyboard.press('Escape'); await g.wait_for_timeout(500); ok('cinema fechou', await g.locator('#cbCine').count() == 0)
            await g.evaluate("[...document.querySelectorAll('[data-act=ir]')].find(x=>x.dataset.v==='cobrancas').click()"); await g.wait_for_timeout(300); ok('sai da tela', await g.locator('#cerebro').count() == 0); ok('sem erro na página', not er, er); await c.close()
        await b.close()
asyncio.run(main()); print('problemas:', ruim); sys.exit(bool(ruim))
