# Natal e Ano Novo (kit/natal): chaves escondidas em "Datas comemorativas", tema liga, continua ao recarregar e desliga; saudação da HR Smart em janeiro.
# Uso: servidor na raiz, porta 8765; python3 testes/natal.py [pasta dos prints] [sistemas...]
import asyncio, os, sys
from datetime import datetime, timezone, timedelta
from playwright.async_api import async_playwright
U = 'http://localhost:8765/'; P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; os.makedirs(P, exist_ok=True); mal = 0; BR = timezone(timedelta(hours=-3))
def diz(ok, t, x=''):
    global mal; mal += not ok; print('ok  ' if ok else 'ERRO', t, '' if ok else x)
TIRA = "document.querySelectorAll('.apr,#apr,.hrap,#tour,#hrt').forEach(e=>e.remove())"
async def painel(g): await g.evaluate("[...document.querySelectorAll('[data-act=ir]')].find(x=>x.dataset.v==='ajustes').click()")
async def estudio(g): await g.evaluate("(()=>{const b=document.createElement('button');b.dataset.a='ir';b.dataset.v='ajustes';document.querySelector('main').append(b);b.click()})()")
async def merc(g):
    if not await g.locator('[data-pag=ajustes]').count() or await g.locator('[data-adm=entrar]').count():
        await g.locator('[data-adm=entrar]').first.evaluate('e=>e.click()'); await g.wait_for_timeout(700); await g.fill('#f_pin', '1234'); await g.keyboard.press('Enter'); await g.wait_for_timeout(1500)
    await g.locator('[data-pag=ajustes]').first.evaluate('e=>e.click()')
async def cel(g): await g.evaluate("location.hash='ajustes'")
async def pc(g): await g.evaluate("(()=>{SS.setItem('pc_dono','1');ui.view='painel';ui.pn.tab='loja';render()})()")
async def barb(g): await g.evaluate("(()=>{sessionStorage.setItem('bb_admin','1');const b=document.createElement('button');b.dataset.act='ir';b.dataset.v='mais';document.querySelector('#view').append(b);b.click()})()")
CASOS = [('painel', 'painel/index.html?demo', painel, 0), ('estudio', 'unhas/index.html?demo', estudio, 1), ('mercadinho', 'mercadinho/index.html?demo', merc, 1), ('celulares', 'celulares/index.html?demo', cel, 1),
         ('pedidocerto', 'pedidocerto/index.html?x', pc, 1), ('barbearia', 'barbearia/index.html?demo', barb, 1)]
async def abre(b, W, H, T, quando=None):
    c = await b.new_context(viewport={'width': W, 'height': H}, color_scheme=T, locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); g = await c.new_page(); g.set_default_timeout(6000); g.er = []
    g.on('pageerror', lambda e: g.er.append(str(e)[:160]))
    if quando: await g.clock.install(time=quando)
    return c, g
async def entra(g):
    b = g.locator('button:has-text("Entrar e testar")')
    if await b.count(): await b.first.click(); await g.wait_for_timeout(3500)
    await g.evaluate(TIRA)
async def sistema(b, nome, url, vai, sauda, W, H, T):
    r = {}; c, g = await abre(b, W, H, T, datetime(2027, 1, 4, 22, 30, tzinfo=BR))
    async def ajustes():
        await g.goto(U + url); await g.wait_for_timeout(5000); await entra(g); await vai(g); await g.wait_for_timeout(1500); await g.evaluate(TIRA)
    try:
        await ajustes(); d = g.locator('.hrn-datas'); r['uma linha só'] = await d.count() == 1 and await g.locator('[data-hrn-sw]').count() == 2
        sn, sa = g.locator('[data-hrn-sw=natal]'), g.locator('[data-hrn-sw=anonovo]'); r['vem fechada'] = not await sn.is_visible() and not await sa.is_visible()
        s = d.locator('summary'); await s.scroll_into_view_if_needed(); await g.screenshot(path=f'{P}/nt-{nome}-{W}-fechada.png'); await s.evaluate('e=>e.click()'); await g.wait_for_timeout(500); await g.evaluate("document.body.insertAdjacentHTML('beforeend','<div id=tour data-t></div>')"); r['à vista com a apresentação aberta'] = await sa.is_visible(); await g.evaluate("document.querySelector('[data-t]').remove()"); r['abre'] = await sa.is_visible() and (await s.bounding_box())['height'] >= 44
        await sn.evaluate('e=>e.click()'); await g.wait_for_timeout(1200); r['natal liga'] = await g.locator('#hrnLuzes:not(.hrn-ano)').count() == 1
        await sa.evaluate('e=>e.click()'); await g.wait_for_timeout(900); r['ano novo tira o natal'] = await g.locator('#hrnLuzes.hrn-ano').count() == 1 and await sa.is_checked() and not await sn.is_checked(); r['fogos'] = await g.locator('#hrnFogos').count() == 1
        await sa.scroll_into_view_if_needed(); await g.screenshot(path=f'{P}/nt-{nome}-{W}-ano.png'); r['largura'] = await g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0
        await g.wait_for_timeout(6500); r['fogos acabam'] = await g.locator('#hrnFogos').count() == 0
        await ajustes()
        if nome in ('painel', 'barbearia'): await g.locator('.hrn-datas summary').evaluate('e=>e.click()'); await sn.evaluate('e=>e.click()'); await sa.evaluate('e=>e.click()'); await g.wait_for_timeout(1200); await d.locator('summary').evaluate('e=>e.click()')   # a demonstração destes dois recomeça do zero a cada abertura
        r['segue ligado'] = await g.locator('#hrnLuzes.hrn-ano').count() == 1; r['fogos 1 vez por dia'] = await g.locator('#hrnFogos').count() == 0; r['demo não sauda sozinha'] = await g.locator('.hrn-feliz').count() == 0
        await d.locator('summary').evaluate('e=>e.click()'); await sa.evaluate('e=>e.click()'); await g.wait_for_timeout(900); r['natal não volta sozinho'] = await g.locator('#hrnLuzes').count() == 0
        await sa.evaluate('e=>e.click()'); await g.wait_for_timeout(900); await sn.evaluate('e=>e.click()'); await g.wait_for_timeout(900); r['natal tira o ano novo'] = await g.locator('#hrnLuzes:not(.hrn-ano)').count() == 1 and not await sa.is_checked()
        await g.locator('[data-hrn-ver=anonovo]').evaluate('e=>e.click()'); await g.wait_for_timeout(1900); r['ver como fica'] = '2027' in await g.locator('#hrnCartao.on').inner_text()
        await g.screenshot(path=f'{P}/nt-{nome}-{W}-ver.png'); await g.locator('#hrnCartao button').click(); await g.wait_for_timeout(8200); r['volta ao que era'] = await g.locator('#hrnLuzes:not(.hrn-ano)').count() == 1
        await sn.evaluate('e=>e.click()'); await g.wait_for_timeout(900); r['desliga tudo'] = await g.locator('#hrnLuzes').count() == 0
        if sauda:
            await g.goto(U + url + '&anonovo'); await g.wait_for_timeout(5000); await entra(g)
            if nome == 'mercadinho': await merc(g)
            if nome == 'pedidocerto': await pc(g)
            if nome == 'barbearia': await barb(g)
            for _ in range(12):
                await g.evaluate(TIRA); await g.evaluate("document.activeElement?.blur()")
                if await g.locator('.hrn-feliz.on').count(): break
                await g.wait_for_timeout(700)
            await g.wait_for_timeout(500); f = g.locator('.hrn-feliz'); r['saudação'] = 'Feliz 2027!' in await f.inner_text() and 'HR Smart' in await f.inner_text(); r['saudação cabe'] = await f.evaluate("e=>{const r=e.firstChild.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth}")
            await g.screenshot(path=f'{P}/nt-{nome}-{W}-feliz.png'); await f.locator('.hr-chave').click(); await g.wait_for_timeout(1200); r['liga pela saudação'] = await g.locator('#hrnLuzes.hrn-ano').count() == 1
            await f.locator('button').click(); await g.wait_for_timeout(600); r['fecha'] = await f.count() == 0
    except Exception as e: g.er.append(str(e)[:220])
    ruim = [k for k, v in r.items() if not v]; diz(not ruim and not g.er and len(r) >= 14, f'{nome} {W}', (ruim, g.er, len(r))); await c.close()
# o kit sozinho, com loja de verdade (sem demonstração): quando a saudação aparece e quando não
PAG = '<!doctype html><meta name=viewport content="width=device-width"><meta name=color-scheme content="light dark"><link rel=stylesheet href="/kit/chave/chave.css"><body><script src="/kit/natal/natal.js"></script><script src="/kit/natal/natal-chave.js"></script><script>window.D=JSON.parse(localStorage.D||"{}");window.DONO=!/caixa/.test(location.search);if(/janela/.test(location.search))document.body.insertAdjacentHTML("beforeend","<div role=dialog id=j>janela</div>");window.N=hrNatalChave({le:()=>D.natal,leAno:()=>D.anonovo,dono:()=>DONO,opc:()=>({nome:"Loja <b>Teste</b>",cor:"#7d539b"}),salva:async(v,q)=>{if(window.FALHA)throw new Error("sem internet");D[q]=v;localStorage.D=JSON.stringify(D)}});N.aplica()</script>'
async def kit(b):
    async def caso(g, quando, q=''):
        await g.clock.set_system_time(quando); await g.goto(U + 'kit/natal/__teste.html' + q); await g.wait_for_timeout(2900); return await g.locator('.hrn-feliz').count()
    c, g = await abre(b, 390, 844, 'light', datetime(2026, 12, 31, 23, 0, tzinfo=BR)); await c.route('**/kit/natal/__teste.html*', lambda r: r.fulfill(body=PAG, content_type='text/html'))
    J = lambda d, h=9, a=2027, m=1: datetime(a, m, d, h, 0, tzinfo=BR)
    diz(await caso(g, J(31, 23, 2026, 12)) == 0, '31/12 às 23h ainda não sauda'); diz(await caso(g, J(1), '?caixa') == 0, 'funcionário não vê'); diz(await caso(g, J(1), '?janela') == 0, 'espera a janela fechar')
    await g.evaluate("document.getElementById('j').remove()"); await g.wait_for_timeout(2600); diz(await g.locator('.hrn-feliz').count() == 1, 'fechou a janela, aparece'); diz(await g.locator('.hrn-feliz p b').count() == 0, 'nome da loja entra como texto')
    await g.evaluate('window.FALHA=1'); await g.locator('.hrn-feliz .hr-chave').click(); await g.wait_for_timeout(300); diz(not await g.locator('.hrn-feliz .hr-chave').is_checked(), 'não salvou: a chave volta')
    await g.keyboard.press('Escape'); await g.wait_for_timeout(500); diz(await g.locator('.hrn-feliz').count() == 0, 'Esc fecha'); diz(await caso(g, J(2)) == 0, 'só uma vez no ano'); diz(await caso(g, J(9, 9, 2028)) == 1, 'primeira entrada do ano seguinte, mesmo dia 9'); diz('2028' in await g.locator('.hrn-feliz').inner_text(), 'com o ano certo')
    t = await g.evaluate("['2026-12-25','2026-12-26','2027-01-20','2027-01-21','2027-07-01'].map(d=>hrNatal.tema({anonovo:true},new Date(d+'T12:00')))"); diz(t == ['', 'ano', 'ano', '', ''], 'tema de Ano Novo só de 26/12 a 20/01', t); t = await g.evaluate("['2026-12-20','2027-01-10','2027-01-21','2027-12-05'].map(d=>hrNatal.tema({natal:true,anonovo:true},new Date(d+'T12:00')))"); diz(t == ['natal', 'ano', '', 'natal'], 'com os dois ligados, dia 21 volta ao normal', t)
    await g.evaluate("localStorage.removeItem('hrAnoSaudou')"); diz(await caso(g, J(21)) == 0, 'dia 21 já não sauda'); diz(await caso(g, J(20)) == 1, 'dia 20 ainda sauda')
    diz(not g.er, 'sem erro no kit', g.er); await c.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); await kit(b)
        vez = asyncio.Semaphore(4)   # quatro telas ao mesmo tempo: em fila passava de 7 minutos
        async def um(x, t):
            async with vez: await sistema(b, *x, *t)
        await asyncio.gather(*[um(x, t) for x in CASOS if len(sys.argv) < 3 or x[0] in sys.argv[2:] for t in ((390, 844, 'light'), (1366, 768, 'dark'))])
        await b.close()
asyncio.run(main()); print('problemas:', mal); sys.exit(bool(mal))
