# Cérebro HR (painel ?demo): palco, gráficos, perguntas, modo cinema e tela sem reiniciar.
# Uso: python3 -m http.server 8765 (na raiz) e python3 testes/cerebro.py [pasta dos prints]
import asyncio, sys
from playwright.async_api import async_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp'; ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += (not c); print('ok ' if c else 'ERRO', n, x if not c else '')
SO = sys.argv[2:]   # opcional: larguras
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for W, H, T, R in ((390, 844, 'dark', None), (360, 740, 'light', None), (1366, 768, 'dark', None), (1366, 768, 'light', 'reduce')):
            if SO and str(W) not in SO: continue
            c = await b.new_context(viewport={'width': W, 'height': H}, color_scheme=T, reduced_motion=R, locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); await c.add_init_script("localStorage.setItem('hr_cv_flut','[\"a\"]')")
            g = await c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:300])); k = f'{W}-{T}'
            await g.goto('http://localhost:8765/painel/index.html?demo'); await g.wait_for_selector('#nav button', state='attached'); await g.wait_for_timeout(2500)
            if W < 900: await g.screenshot(path=f'{P}/cb-inicio-{k}.png')
            await g.locator('[data-act=ir][data-v=cerebro]').locator('visible=true').first.click(); await g.wait_for_timeout(3000); print('==', k)
            await g.screenshot(path=f'{P}/cb-topo-{k}.png'); ok('4 lentes e 4 números', await g.locator('#cbTabs button').count() == 4 and await g.locator('#cbHud button').count() == 4); larg = lambda: g.evaluate('document.documentElement.scrollWidth-innerWidth'); ok('sem rolagem de lado', await larg() <= 0)
            CORT = "[...document.querySelectorAll('.cb-tabs button,.cb-hud small,.cb-hud b,.cb-leg2,.cb-fi p,.cb-fa b,.cb-bt>*,.cb-ps b')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!='inline').map(e=>e.className+e.textContent)"
            for l in ('dinheiro', 'bancos', 'conexoes', 'lojas'):
                await g.locator(f'#cbTabs [data-k={l}]').click(); await g.wait_for_timeout(500); c1 = await g.evaluate(CORT); n = await g.locator('#cbChips button').count(); ok(f'lente {l}', n >= 5 and not c1, (n, c1))
                await g.locator('#cbChips button').first.click(); await g.wait_for_timeout(1300); c1 = await g.evaluate(CORT); ok(f'ficha {l}', await g.locator('.cb-pl.com .cb-fi header b').count() == 1 and not c1, c1); d = await g.evaluate("(()=>{const f=document.querySelector('.cb-fi').getBoundingClientRect(),p=document.querySelector('.cb-pl').getBoundingClientRect();return [f.top-p.top,p.bottom-f.bottom,p.right-f.right]})()"); ok('ficha dentro do palco', d[0] > 105 and d[1] >= 0 and d[2] >= 0, d)
                if l in ('dinheiro', 'lojas'): await g.wait_for_timeout(700); await g.screenshot(path=f'{P}/cb-ficha-{l}-{k}.png')
                a = await g.inner_text('.cb-fi header b'); await g.locator('.cb-fi [aria-label=Próximo]').click(); await g.wait_for_timeout(300); ok('próximo', a != await g.inner_text('.cb-fi header b')); await g.locator('.cb-fi [aria-label=Fechar]').click(); await g.wait_for_timeout(500)
            # tocar num neurônio de verdade: gira até achar um nome na frente e toca nele
            cv = await g.locator('#cbCv').bounding_box(); achou = False
            for dy in range(170, 430, 22):
                for dx in range(60, int(cv['width']) - 40, 26):
                    if achou: break
                    await g.mouse.click(cv['x'] + dx, cv['y'] + dy); achou = await g.locator('.cb-pl.com').count() == 1
            ok('tocar no neurônio abre a ficha', achou); await g.keyboard.press('Tab')
            if achou: await g.locator('.cb-fi [aria-label=Fechar]').click(); await g.wait_for_timeout(400)
            await g.mouse.move(cv['x'] + 120, cv['y'] + 300); await g.mouse.down(); await g.mouse.move(cv['x'] + 240, cv['y'] + 330, steps=6); await g.mouse.up(); ok('arrastar gira e não abre', await g.locator('.cb-pl.com').count() == 0)
            await g.locator('#cbTabs [data-k=dinheiro]').click(); await g.locator('#cbHud button').nth(2).click(); await g.wait_for_timeout(300); ok('número acende só os atrasados', await g.locator('#cbChips button').count() == 3)
            await g.evaluate("window.__c=document.querySelector('#cbCv')"); await g.evaluate("dispatchEvent(new Event('resize'))"); await g.wait_for_timeout(200); ok('redesenhar não reinicia o palco', await g.evaluate("window.__c===document.querySelector('#cbCv')"))
            for q, t, l in (('Quem está devendo?', 'atraso', 'dinheiro'), ('quanto entrou este mês', 'Entraram', 'dinheiro'), ('qual sistema mais usado', 'Lanche Exemplo', 'lojas'), ('está tudo no ar?', 'respondendo', 'conexoes'), ('quem está esfriando?', 'Studio Ana', 'lojas'), ('como está a Moda Alinhada?', 'em dia', 'lojas'), ('o que eu faço primeiro hoje?', 'nesta ordem', 'dinheiro'), ('quanto do banco usamos', '62%', 'bancos'), ('receita de bolo', 'não consegui', '')):
                await g.fill('#cbP', q); await g.press('#cbP', 'Enter'); await g.wait_for_timeout(1000); r = await g.locator('#cbTh .ce').last.inner_text(); ok(q, t in r and (not l or await g.locator(f'#cbTabs [data-k={l}][aria-pressed=true]').count() == 1), r)
            ok('conversa sem rolagem de lado', await larg() <= 0); await g.fill('#cbP', 'como está a Barbearia Modelo'); await g.press('#cbP', 'Enter'); await g.wait_for_timeout(1500); ok('voa até a loja citada', await g.inner_text('.cb-fi header b') == 'Barbearia Modelo'); await g.locator('.cb-co').screenshot(path=f'{P}/cb-conversa-{k}.png')
            a = await g.inner_text('#cbSim .cb-lei'); await g.locator('#cbSim [data-k=n][data-d="1"]').click(); ok('simulador muda', a != await g.inner_text('#cbSim .cb-lei')); await g.locator('#cbSim').screenshot(path=f'{P}/cb-sim-{k}.png'); ok('acontecendo', await g.locator('.cb-ti button').count() == 6)
            await g.locator('#cbC [data-act=cbChama]').first.click(); await g.wait_for_timeout(500); ok('mensagem para quem esfriou', 'menos usado' in await g.input_value('#cbM')); await g.screenshot(path=f'{P}/cb-chama-{k}.png'); await g.locator('#sheet .ib').first.click(); await g.wait_for_timeout(400)
            await g.locator('.cb-ml button').nth(12).click(); ok('dia do uso', ':' in await g.inner_text('#cbDia')); await g.locator('.cb-g:not(.cb-ug) .gp').first.click(); ok('mês escolhido', await g.locator('.cb-g:not(.cb-ug) .gp.on').count() == 1)
            await g.locator('[data-k=g][data-act=cbMed]').click(); await g.locator('.cb-ug .gp').nth(3).click(); ok('dia do consumo', 'gravações' in await g.inner_text('#cbUsoB .cb-lei')); await g.locator('[data-k=l][data-act=cbMed]').click(); await g.locator('.cb-ug .gp').last.click()
            await g.locator('.cb-ap').first.click(); await g.wait_for_timeout(400); ok('ficha da API', 'Média' in await g.inner_text('#sheet')); await g.locator('#sheet .ib').first.click(); await g.wait_for_timeout(300)
            await g.wait_for_timeout(900); await g.screenshot(path=f'{P}/cb-tudo-{k}.png', full_page=True)
            await g.locator('#cbUsoB').screenshot(path=f'{P}/cb-uso-{k}.png'); await g.locator('[data-act=cbCinema]').click(); await g.wait_for_timeout(2600); await g.screenshot(path=f'{P}/cb-cine1-{k}.png')
            for i in range(2, 8):
                await g.locator('[data-c=pro]').click(); await g.wait_for_timeout(900 if i in (2, 3) else 200)
                if i in (2, 3): await g.screenshot(path=f'{P}/cb-cine{i}-{k}.png')
                sob = await g.evaluate("(()=>{const a=document.querySelector('#cbCine .ce').getBoundingClientRect(),b=document.querySelector('#cbCine .tr').getBoundingClientRect();return a.bottom-b.top})()"); ok(f'cena {i} cabe', sob <= 0, sob)
            await g.keyboard.press('Escape'); await g.wait_for_timeout(500); ok('cinema fechou', await g.locator('#cbCine').count() == 0)
            await g.evaluate("[...document.querySelectorAll('[data-act=ir]')].find(x=>x.dataset.v==='cobrancas').click()"); await g.wait_for_timeout(300); ok('sai da tela', await g.locator('#cerebro').count() == 0); ok('sem erro na página', not er, er); await c.close()
        await b.close()
asyncio.run(main()); print('problemas:', ruim); sys.exit(bool(ruim))
