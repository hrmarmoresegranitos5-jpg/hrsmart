import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for nome, url in (('gen', 'generico.html'), ('brasa', 'brasa.html')):
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, color_scheme='dark')
            pg = await ctx.new_page(); await pg.goto('http://localhost:8777/pedidocerto/' + url + '#delivery'); await pg.add_style_tag(content='#demo{display:none!important}'); await pg.wait_for_timeout(1800)
            for t in ['Ok', 'Entendi']:
                bt = pg.get_by_role('button', name=t, exact=True)
                if await bt.count(): await bt.first.click(); await pg.wait_for_timeout(300)
            await pg.evaluate("scrollTo(0,0)"); await pg.wait_for_timeout(600)
            await pg.screenshot(path=f'/tmp/pv/m-{nome}-topo.jpg', type='jpeg', quality=92)
            if nome == 'brasa':
                await pg.evaluate("[...document.querySelectorAll('footer')].pop().scrollIntoView({block:'end'})"); await pg.wait_for_timeout(800)
                fl = pg.locator('footer').last; await fl.scroll_into_view_if_needed(); await pg.wait_for_timeout(700)
                await pg.screenshot(path='/tmp/pv/m-brasa-rodape.jpg', type='jpeg', quality=92, full_page=True, clip={'x': 0, 'y': 2838 + 66 + 24 - 844, 'width': 390, 'height': 844})
                bb = await fl.bounding_box(); print('bb', bb)
                box = await pg.evaluate("(()=>{const e=[...document.querySelectorAll('footer span, footer')].find(x=>/HR Smart/.test(x.textContent)); const r=e.getBoundingClientRect(); return [r.x,r.y,r.width,r.height]})()")
                print('rodape', box)
            await ctx.close()
        await b.close()
asyncio.run(main())
