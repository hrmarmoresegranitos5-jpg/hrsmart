# Tema de Natal em todos os sistemas: a chave aparece, liga, continua ligada ao recarregar a tela e desliga. Uso: servidor na raiz, porta 8765; python3 testes/natal.py [pasta]
import asyncio, sys
from playwright.async_api import async_playwright
U = 'http://localhost:8765/'; P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; mal = 0
async def painel(g): await g.evaluate("[...document.querySelectorAll('[data-act=ir]')].find(x=>x.dataset.v==='ajustes').click()")
async def estudio(g): await g.evaluate("(()=>{const b=document.createElement('button');b.dataset.a='ir';b.dataset.v='ajustes';document.querySelector('main').append(b);b.click()})()"); await g.wait_for_timeout(700); await g.evaluate("document.querySelector('[data-hrn-sw]').closest('details')?.setAttribute('open','')")
async def merc(g):
    b = g.locator('button:has-text("Entrar e testar")')
    if await b.count(): await b.first.click(); await g.wait_for_timeout(3500)
    await g.locator('[data-adm=entrar]').first.evaluate('e=>e.click()'); await g.wait_for_timeout(700); await g.fill('#f_pin', '1234'); await g.keyboard.press('Enter'); await g.wait_for_timeout(1500)
    await g.locator('[data-pag=ajustes]').first.evaluate('e=>e.click()')
async def cel(g): await g.evaluate("location.hash='ajustes'")
async def pc(g): await g.evaluate("(()=>{SS.setItem('pc_dono','1');ui.view='painel';ui.pn.tab='loja';render()})()")
CASOS = [('painel', 'painel/index.html?demo', painel), ('estudio', 'unhas/index.html?demo', estudio), ('mercadinho', 'mercadinho/index.html?demo', merc), ('celulares', 'celulares/index.html?demo', cel), ('pedidocerto', 'pedidocerto/index.html', pc)]
async def main():
    global mal
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for nome, url, vai in [x for x in CASOS if len(sys.argv) < 3 or x[0] in sys.argv[2:]]:
            for W, H, T in ((390, 844, 'light'), (1366, 768, 'dark')):
                c = await b.new_context(viewport={'width': W, 'height': H}, color_scheme=T, locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); g = await c.new_page(); g.set_default_timeout(6000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:160]))
                r = {}
                try:
                    await g.goto(U + url); await g.wait_for_timeout(5000)
                    await g.evaluate("document.querySelectorAll('.apr,#apr,.hrap').forEach(e=>e.remove())"); await vai(g); await g.wait_for_timeout(1200)
                    s = g.locator('[data-hrn-sw]').last; r['chave'] = await s.count(); await s.scroll_into_view_if_needed(); await s.evaluate('e=>e.click()'); await g.wait_for_timeout(1500)
                    r['luzes'] = await g.locator('#hrnLuzes').count(); r['marcada'] = await g.locator('[data-hrn-sw]').last.is_checked(); await g.locator('[data-hrn-sw]').last.scroll_into_view_if_needed(); await g.wait_for_timeout(300); await g.screenshot(path=f'{P}/nt-{nome}-{W}.png')
                    r['larg'] = await g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0
                    await g.locator('[data-hrn-ver]').last.evaluate('e=>e.click()'); await g.wait_for_timeout(1900); r['cartao'] = await g.locator('#hrnCartao.on').count()
                    if W < 900: await g.screenshot(path=f'{P}/nt-{nome}-ver.png')
                    await g.evaluate("document.querySelector('#hrnCartao button')?.click()"); await g.wait_for_timeout(8200)
                    r['segue ligado'] = await g.locator('#hrnLuzes').count(); await g.locator('[data-hrn-sw]').last.evaluate('e=>e.click()'); await g.wait_for_timeout(1000); r['desliga'] = await g.locator('#hrnLuzes').count() == 0
                except Exception as e: er.append(str(e)[:200])
                bom = len(r) == 7 and all(r.values()) and not er; mal += not bom; print('ok ' if bom else 'ERRO', nome, W, r if not bom else '', er); await c.close()
        await b.close()
asyncio.run(main()); print('problemas:', mal); sys.exit(bool(mal))
