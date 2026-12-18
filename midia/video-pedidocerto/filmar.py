"""Filma o Pedido Certo (demo) em celular: cada cena grava os quadros do screencast de uma página."""
import asyncio, sys, os, base64, json
from playwright.async_api import async_playwright
U = 'http://localhost:8777/pedidocerto/brasa.html'
OUT = '/tmp/pv/cenas'
DBG = '--dbg' in sys.argv
os.makedirs(OUT, exist_ok=True); os.makedirs('/tmp/pv/dbg', exist_ok=True)

TOQUE = """
addEventListener('pointerdown', e => {
  const d = document.createElement('div');
  d.style.cssText = `position:fixed;left:${e.clientX-22}px;top:${e.clientY-22}px;width:44px;height:44px;border-radius:50%;
    background:rgba(255,255,255,.35);border:2px solid rgba(255,255,255,.85);z-index:2147483647;pointer-events:none;
    transition:transform .45s ease-out, opacity .45s ease-out;transform:scale(.6);opacity:1`;
  document.documentElement.appendChild(d);
  requestAnimationFrame(() => { d.style.transform = 'scale(1.5)'; d.style.opacity = '0'; });
  setTimeout(() => d.remove(), 600);
}, true);
"""

class Grava:
    def __init__(self, pg, nome):
        self.pg, self.nome, self.fr = pg, nome, []
    async def __aenter__(self):
        if DBG: return self
        self.cdp = await self.pg.context.new_cdp_session(self.pg)
        def on(ev):
            self.fr.append((ev['metadata']['timestamp'], ev['data']))
            asyncio.ensure_future(self.cdp.send('Page.screencastFrameAck', {'sessionId': ev['sessionId']}))
        self.cdp.on('Page.screencastFrame', on)
        await self.cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 92, 'maxWidth': 780, 'maxHeight': 1688})
        await self.pg.wait_for_timeout(300)
        return self
    async def __aexit__(self, *a):
        if DBG: return
        await self.pg.wait_for_timeout(300)
        await self.cdp.send('Page.stopScreencast')
        d = f'{OUT}/{self.nome}'; os.makedirs(d, exist_ok=True)
        lst = []
        for i, (t, b64) in enumerate(self.fr):
            f = f'{d}/{i:05d}.jpg'; open(f, 'wb').write(base64.b64decode(b64)); lst.append((f, t))
        json.dump(lst, open(f'{d}/quadros.json', 'w'))
        print(self.nome, len(lst), 'quadros', round(lst[-1][1] - lst[0][1], 1) if lst else 0, 's')

n = 0
async def shot(pg, nome):
    global n
    if DBG:
        n += 1; await pg.screenshot(path=f'/tmp/pv/dbg/{n:02d}-{nome}.jpg', type='jpeg', quality=60)

async def limpa(pg):
    for t in ['Entendi', 'Ok']:
        for _ in range(4):
            b = pg.get_by_role('button', name=t, exact=True)
            if await b.count() and await b.first.is_visible():
                await b.first.click(); await pg.wait_for_timeout(200)

async def pin(pg, v, devagar=False):
    await pg.wait_for_selector('#pinv')
    if devagar: await pg.type('#pinv', v, delay=180)
    else: await pg.fill('#pinv', v)
    await pg.click('#pinok'); await pg.wait_for_timeout(1300)

async def rola(pg, dy, passos=12, ms=45):
    for _ in range(passos):
        await pg.mouse.wheel(0, dy / passos); await pg.wait_for_timeout(ms)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, color_scheme='dark', has_touch=False)
        await ctx.add_init_script(TOQUE)
        # ---------- preparo (não filmado)
        pn = await ctx.new_page(); await pn.goto(U + '#v=painel'); await pn.wait_for_timeout(1200)
        await pn.evaluate("()=>localStorage.clear()"); await pn.reload(); await pn.wait_for_timeout(1500)
        await pn.get_by_text('Entrar com o PIN do dono').click(); await pin(pn, '1234')
        await pn.evaluate("gerarDemo()"); await pin(pn, '1234')
        await pn.evaluate("()=>{S.entregadores=[{nome:'Carlos',tel:'74999990000'}]; S.pedidos=S.pedidos.filter(p=>p.fechado); const d=new Date().toDateString(); const hj=S.vendas.filter(v=>new Date(v.em).toDateString()===d); hj.forEach(v=>{S.vendas.push({...v, em:v.em-60000*7}); S.vendas.push({...v, em:v.em-60000*13});}); save();}")
        print('venda', await pn.evaluate("JSON.stringify(S.vendas.at(-1)).slice(0,300)"))
        await limpa(pn)
        coz = await ctx.new_page(); await coz.goto(U + '#v=cozinha'); await coz.wait_for_timeout(1000); await limpa(coz)
        ent = await ctx.new_page(); await ent.goto(U + '#v=entregador'); await ent.wait_for_timeout(1000)
        await ent.get_by_text('Carlos').first.click(); await ent.wait_for_timeout(600); await limpa(ent)
        gar = await ctx.new_page(); await gar.goto(U + '#v=garcom'); await gar.wait_for_timeout(1000)
        cl = await ctx.new_page(); await cl.goto(U + '#delivery'); await cl.wait_for_timeout(1500); await limpa(cl)
        await cl.evaluate("scrollTo(0,0)")

        # ---------- 1. cliente pede de casa
        await cl.bring_to_front()
        async with Grava(cl, 'c1'):
            await cl.wait_for_timeout(1800)
            await rola(cl, 700); await cl.wait_for_timeout(700); await rola(cl, -700); await cl.wait_for_timeout(500)
            await cl.evaluate("abrirProd('cli', S.produtos.find(p=>/Velho Chico Duplo/.test(p.nome)).id, 1)"); await cl.wait_for_timeout(1300)
            await shot(cl, 'prod')
            for t in ['Ao ponto', 'Bacon', 'Cheddar']:
                await cl.locator('#modal').get_by_text(t, exact=True).click(); await cl.wait_for_timeout(750)
            await shot(cl, 'prod2')
            ad = cl.locator('#modal button').filter(has_text='Adicionar').last
            await ad.scroll_into_view_if_needed(); await cl.wait_for_timeout(300); await ad.click(); await cl.wait_for_timeout(1500)
            await cl.get_by_text('Ver meu pedido').click(); await cl.wait_for_timeout(1300)
            await shot(cl, 'cart')
            await cl.locator('#modal').get_by_text('Batata rústica', exact=False).first.click(); await cl.wait_for_timeout(1100)
            await cl.locator('#modal button').filter(has_text='Continuar').click(); await cl.wait_for_timeout(1300)
            await shot(cl, 'form')
            await cl.type('#dnome', 'João Pedro', delay=70)
            await cl.type('#dtel', '74999881234', delay=55)
            await cl.type('#drua', 'Rua da Matriz, 120', delay=55)
            await cl.wait_for_timeout(400)
            await cl.select_option('#dpag', index=0)
            pag = await cl.evaluate("[...document.querySelectorAll('#dpag option')].map(o=>o.value)")
            pix = next((v for v in pag if v.startswith('Pix')), pag[0]); await cl.select_option('#dpag', pix)
            await cl.locator('#dok').check(); await cl.wait_for_timeout(500)
            bt = cl.get_by_text('Confirmar pedido'); await bt.scroll_into_view_if_needed(); await cl.wait_for_timeout(600)
            await shot(cl, 'form2')
            await bt.click(); await cl.wait_for_timeout(2600)
            await shot(cl, 'pix')
            await cl.wait_for_timeout(3500)
            await shot(cl, 'pix2')
        # ---------- 2. cozinha
        await coz.bring_to_front()
        async with Grava(coz, 'c2'):
            await coz.wait_for_timeout(2200); await shot(coz, 'coz')
            i = coz.get_by_role('button', name='Iniciar').first
            if await i.count(): await i.click(); await coz.wait_for_timeout(1600)
            await coz.get_by_role('button', name='Pronto').first.click(); await coz.wait_for_timeout(1800)
            await shot(coz, 'coz2')
        # ---------- 3. entregador
        await ent.bring_to_front()
        async with Grava(ent, 'c3'):
            await ent.wait_for_timeout(2000); await shot(ent, 'ent')
            pg_ = ent.get_by_role('button', name='Pegar').first
            if not await pg_.count(): pg_ = ent.locator('button').filter(has_text='Pegar').first
            if await pg_.count(): await pg_.click(); await ent.wait_for_timeout(2200)
            await shot(ent, 'ent2')
            await rola(ent, 250); await ent.wait_for_timeout(1500)
        # ---------- 4. mesa pelo QR: garçom abre, cliente pede, garçom vê
        await gar.bring_to_front()
        async with Grava(gar, 'c4a'):
            await gar.wait_for_timeout(900)
            await gar.get_by_text('Ana').first.click(); await pin(gar, '1111', devagar=True); await limpa(gar)
            await gar.wait_for_timeout(900); await shot(gar, 'gar')
            await gar.evaluate("abrirMesa(99)"); await gar.wait_for_timeout(1200)
        cm = await ctx.new_page(); await cm.goto(U + '#m/TESTE'); await cm.wait_for_timeout(1400); await limpa(cm); await cm.evaluate("scrollTo(0,0)")
        async with Grava(cm, 'c4b'):
            await cm.wait_for_timeout(1500); await shot(cm, 'mesa')
            ad = cm.get_by_text('+ Adicionar', exact=True)
            await ad.nth(0).scroll_into_view_if_needed(); await cm.wait_for_timeout(500); await ad.nth(0).click(); await cm.wait_for_timeout(900)
            await ad.nth(1).click(); await cm.wait_for_timeout(900)
            await cm.get_by_text('Ver meu pedido').click(); await cm.wait_for_timeout(1300); await shot(cm, 'mesa-cart')
            env = cm.locator('#modal button').filter(has_text='Enviar').last
            if not await env.count(): env = cm.locator('#modal button').filter(has_text='Continuar').last
            await env.click(); await cm.wait_for_timeout(2600); await shot(cm, 'mesa-ok')
        await gar.bring_to_front()
        async with Grava(gar, 'c4c'):
            await gar.wait_for_timeout(2600); await shot(gar, 'gar2')
        # ---------- 5. painel do dono
        await pn.bring_to_front(); await pn.reload(); await pn.wait_for_timeout(1500); await limpa(pn)
        if await pn.get_by_text('Entrar com o PIN do dono').count():
            await pn.get_by_text('Entrar com o PIN do dono').click(); await pin(pn, '1234'); await limpa(pn)
        async with Grava(pn, 'c5'):
            await pn.wait_for_timeout(2200); await shot(pn, 'painel')
            await rola(pn, 900, 20, 60); await pn.wait_for_timeout(1600); await shot(pn, 'painel2')
            await rola(pn, 900, 20, 60); await pn.wait_for_timeout(1600)
        await b.close()

asyncio.run(main())
