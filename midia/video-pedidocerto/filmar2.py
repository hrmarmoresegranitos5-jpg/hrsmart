"""Grava o Pedido Certo como cada pessoa usa: celular do cliente na mesa, TV da cozinha, tablet do garçom,
celular do cliente no delivery, celular do entregador e painel do dono. Sem a barra de demonstração."""
import asyncio, sys, os, base64, json
from playwright.async_api import async_playwright
U = 'http://localhost:8777/pedidocerto/brasa.html'
OUT = '/tmp/pv/cenas2'; DBG = '--dbg' in sys.argv
os.makedirs(OUT, exist_ok=True); os.makedirs('/tmp/pv/dbg2', exist_ok=True)
CEL = {'width': 390, 'height': 844}; TV = {'width': 1280, 'height': 720}; TAB = {'width': 820, 'height': 1180}

INIT = """
addEventListener('pointerdown', e => {
  const d = document.createElement('div');
  d.style.cssText = `position:fixed;left:${e.clientX-22}px;top:${e.clientY-22}px;width:44px;height:44px;border-radius:50%;
    background:rgba(255,255,255,.35);border:2px solid rgba(255,255,255,.85);z-index:2147483647;pointer-events:none;
    transition:transform .45s ease-out, opacity .45s ease-out;transform:scale(.6);opacity:1`;
  document.documentElement.appendChild(d);
  requestAnimationFrame(() => { d.style.transform = 'scale(1.5)'; d.style.opacity = '0'; });
  setTimeout(() => d.remove(), 600);
}, true);
window.open = () => null;
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href*="wa.me"]'); if (a) e.preventDefault(); }, true);
document.addEventListener('DOMContentLoaded', () => {
  const s = document.createElement('style');
  s.textContent = '#demo{display:none!important} body{padding-top:0!important}';
  document.head.appendChild(s);
});
"""

class Grava:
    def __init__(self, pg, nome, w=780, h=1688):
        self.pg, self.nome, self.fr, self.w, self.h = pg, nome, [], w, h
    async def __aenter__(self):
        if DBG: return self
        self.cdp = await self.pg.context.new_cdp_session(self.pg)
        def on(ev):
            self.fr.append((ev['metadata']['timestamp'], ev['data']))
            asyncio.ensure_future(self.cdp.send('Page.screencastFrameAck', {'sessionId': ev['sessionId']}))
        self.cdp.on('Page.screencastFrame', on)
        await self.cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 92, 'maxWidth': self.w, 'maxHeight': self.h})
        import time; self.t0 = time.time()
        await self.pg.wait_for_timeout(250)
        return self
    async def __aexit__(self, *a):
        if DBG: return
        import time
        await self.pg.wait_for_timeout(250)
        await self.cdp.send('Page.stopScreencast')
        d = f'{OUT}/{self.nome}'; os.makedirs(d, exist_ok=True)
        lst = [(f'{d}/{i:05d}.jpg', t) for i, (t, _) in enumerate(self.fr)]
        for (f, _), (_, b64) in zip(lst, self.fr): open(f, 'wb').write(base64.b64decode(b64))
        fim = (lst[0][1] + (time.time() - self.t0)) if lst else 0
        json.dump({'quadros': lst, 'fim': fim}, open(f'{d}/quadros.json', 'w'))
        print(self.nome, len(lst), 'quadros', round(fim - lst[0][1], 1) if lst else 0, 's')

n = 0
async def shot(pg, nome):
    global n
    if DBG:
        n += 1; await pg.screenshot(path=f'/tmp/pv/dbg2/{n:02d}-{nome}.jpg', type='jpeg', quality=60)

async def limpa(pg):
    for t in ['Entendi', 'Ok']:
        for _ in range(4):
            b = pg.get_by_role('button', name=t, exact=True)
            if await b.count() and await b.first.is_visible():
                await b.first.click(); await pg.wait_for_timeout(150)

async def pin(pg, v, devagar=False):
    await pg.wait_for_selector('#pinv')
    if devagar: await pg.type('#pinv', v, delay=160)
    else: await pg.fill('#pinv', v)
    await pg.click('#pinok'); await pg.wait_for_timeout(1200)

async def rola(pg, dy, passos=12, ms=45):
    for _ in range(passos):
        await pg.mouse.wheel(0, dy / passos); await pg.wait_for_timeout(ms)

async def nova(ctx, hash_, vp):
    pg = await ctx.new_page(); await pg.set_viewport_size(vp); await pg.goto(U + hash_); await pg.wait_for_timeout(1200); await limpa(pg); return pg

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport=CEL, device_scale_factor=2, color_scheme='dark')
        await ctx.add_init_script(INIT)
        # ---------- preparo
        pn = await nova(ctx, '#v=painel', CEL)
        await pn.evaluate("()=>localStorage.clear()"); await pn.reload(); await pn.wait_for_timeout(1500)
        await pn.get_by_text('Entrar com o PIN do dono').click(); await pin(pn, '1234')
        await pn.evaluate("gerarDemo()"); await pin(pn, '1234')
        await pn.evaluate("""()=>{S.entregadores=[{nome:'Carlos',tel:'74999990000'}]; S.pedidos=S.pedidos.filter(p=>p.fechado);
          const d=new Date().toDateString(); const hj=S.vendas.filter(v=>new Date(v.em).toDateString()===d);
          hj.forEach(v=>{S.vendas.push({...v,em:v.em-60000*7}); S.vendas.push({...v,em:v.em-60000*13});});
          const m=S.mesas.find(m=>m.n===7); m.status='aberta'; m.abertaEm=Date.now()-60000*3; m.garcom='Ana'; save();}""")
        await limpa(pn)
        cod7 = await pn.evaluate("S.mesas.find(m=>m.n===7).codigo")
        tv = await nova(ctx, '#v=cozinha', TV); await tv.evaluate("document.documentElement.style.zoom='1.45'")
        ent = await nova(ctx, '#v=entregador', CEL); await ent.get_by_text('Carlos').first.click(); await ent.wait_for_timeout(500); await limpa(ent)
        tab = await nova(ctx, '#v=garcom', TAB)
        mesa = await nova(ctx, '#m/' + cod7, CEL); await mesa.evaluate("scrollTo(0,0)")

        # ---------- 3. garçom com tablet lança pedido da mesa 5 (vitrine com fotos)
        async with Grava(tab, 'tablet', 1640, 2360):
            await tab.wait_for_timeout(700)
            await tab.get_by_text('Ana').first.click(); await pin(tab, '1111', devagar=True); await limpa(tab)
            await tab.wait_for_timeout(600); await shot(tab, 'tab0')
            await tab.locator('button.gm').filter(has_text='5').first.click(); await tab.wait_for_timeout(800)
            ab = tab.get_by_text('Abrir mesa')
            if await ab.count(): await ab.first.click(); await tab.wait_for_timeout(900)
            await tab.get_by_text('Lançar pedido').first.click(); await tab.wait_for_timeout(1300); await shot(tab, 'tab1')
            await rola(tab, 300); await tab.wait_for_timeout(400); await rola(tab, -300); await tab.wait_for_timeout(300)
            for nome in ['Smash Cheddar', 'Batata cheddar e bacon']:
                t_ = tab.locator('button.gvt').filter(has_text=nome).first
                await t_.scroll_into_view_if_needed(); await tab.wait_for_timeout(300); await t_.click(); await tab.wait_for_timeout(1000)
                ad = tab.locator('#modal button').filter(has_text='Adicionar').last; await ad.click(); await tab.wait_for_timeout(1000)
            await shot(tab, 'tab2')
            vp = tab.locator('.cartbar button').first; await vp.click(); await tab.wait_for_timeout(1000); await shot(tab, 'tab3')
            env = tab.locator('#modal button').filter(has_text='Enviar').last
            if await env.count(): await env.click(); await tab.wait_for_timeout(1800)
            await shot(tab, 'tab4')
        await tv.evaluate("()=>{}")
        # ---------- 1. cliente na mesa monta o pedido  (+ 2. TV da cozinha recebendo)
        async with Grava(mesa, 'mesa'):
            await mesa.wait_for_timeout(1600); await shot(mesa, 'mesa0')
            await rola(mesa, 520); await mesa.wait_for_timeout(500)
            await mesa.evaluate("abrirProd('cli', S.produtos.find(p=>/Velho Chico Duplo/.test(p.nome)).id, 1)"); await mesa.wait_for_timeout(1100)
            for t in ['Ao ponto', 'Bacon']:
                await mesa.locator('#modal').get_by_text(t, exact=True).click(); await mesa.wait_for_timeout(650)
            ad = mesa.locator('#modal button').filter(has_text='Adicionar').last
            await ad.scroll_into_view_if_needed(); await mesa.wait_for_timeout(250); await ad.click(); await mesa.wait_for_timeout(1300)
            await mesa.get_by_text('Ver meu pedido').click(); await mesa.wait_for_timeout(1000)
            await mesa.locator('#modal').get_by_text('Batata rústica', exact=False).first.click(); await mesa.wait_for_timeout(900)
            await shot(mesa, 'mesa-cart')
            env = mesa.locator('#modal button').filter(has_text='Enviar').last
            async with Grava(tv, 'tv', 1920, 1080):
                await tv.wait_for_timeout(900)
                await env.click(); await mesa.wait_for_timeout(2400); await shot(mesa, 'mesa-ok')
                await shot(tv, 'tv0')
                await tv.wait_for_timeout(1200)
                i = tv.get_by_role('button', name='Iniciar').first
                if await i.count(): await i.click(); await tv.wait_for_timeout(1500)
                await shot(tv, 'tv1')
        # ---------- 4. delivery: cliente em casa pede e paga no Pix
        dl = await nova(ctx, '#delivery', CEL); await dl.evaluate("scrollTo(0,0)")
        async with Grava(dl, 'delivery'):
            await dl.wait_for_timeout(1000)
            await dl.evaluate("abrirProd('cli', S.produtos.find(p=>/Combo Brasa/.test(p.nome)).id, 1)"); await dl.wait_for_timeout(1000)
            await dl.locator('#modal').get_by_text('Guaraná', exact=True).click(); await dl.wait_for_timeout(600)
            ad = dl.locator('#modal button').filter(has_text='Adicionar').last; await ad.click(); await dl.wait_for_timeout(1100)
            await dl.get_by_text('Ver meu pedido').click(); await dl.wait_for_timeout(900)
            await dl.locator('#modal button').filter(has_text='Continuar').click(); await dl.wait_for_timeout(900)
            await dl.type('#dnome', 'João Pedro', delay=45); await dl.type('#dtel', '74999881234', delay=35)
            await dl.type('#drua', 'Rua da Matriz, 120', delay=35)
            pag = await dl.evaluate("[...document.querySelectorAll('#dpag option')].map(o=>o.value)")
            await dl.select_option('#dpag', next((v for v in pag if v.startswith('Pix')), pag[0]))
            await dl.locator('#dok').check(); bt = dl.get_by_text('Confirmar pedido'); await bt.scroll_into_view_if_needed(); await dl.wait_for_timeout(400)
            await bt.click(); await dl.wait_for_timeout(5200); await shot(dl, 'pix')
        # cozinha deixa o delivery pronto (fora da gravação)
        await tv.evaluate("()=>{const p=S.pedidos.find(p=>p.tipo==='delivery'&&!p.fechado); if(p){p.itens.forEach(i=>i.status='pronto'); save();}}")
        # ---------- 5. entregador recebe e avisa o cliente
        await ent.evaluate("()=>{}")
        async with Grava(ent, 'entregador'):
            await ent.wait_for_timeout(1500); await shot(ent, 'ent0')
            pg_ = ent.locator('button').filter(has_text='Pegar').first
            if await pg_.count(): await pg_.click(); await ent.wait_for_timeout(1400)
            await shot(ent, 'ent1')
            av = ent.locator('button, a').filter(has_text='Avisar').first
            if await av.count(): await av.click(); await ent.wait_for_timeout(900)
            await shot(ent, 'ent2')
        # ---------- 6. painel do dono
        await pn.reload(); await pn.wait_for_timeout(1300); await limpa(pn)
        if await pn.get_by_text('Entrar com o PIN do dono').count():
            await pn.get_by_text('Entrar com o PIN do dono').click(); await pin(pn, '1234'); await limpa(pn)
        await pn.evaluate("scrollTo(0,0)")
        async with Grava(pn, 'dono'):
            await pn.wait_for_timeout(1800); await shot(pn, 'dono0')
            await rola(pn, 900, 20, 55); await pn.wait_for_timeout(1300); await shot(pn, 'dono1')
            await rola(pn, 700, 16, 55); await pn.wait_for_timeout(1200)
        await b.close()

asyncio.run(main())
