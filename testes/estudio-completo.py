# Ramo completo (unhas, sobrancelhas e cílios): python3 -m http.server 8765 na raiz; mkdir -p /tmp/s; python3 testes/estudio-completo.py 390 dark
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]);T=sys.argv[2];O='/tmp/s/c-';B='http://localhost:8765/unhas/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(viewport={'width':W,'height':844 if W<900 else 768},color_scheme=T,timezone_id='America/Bahia',locale='pt-BR',service_workers='block')
    n=[0]
    async def px(r): n[0]+=1; await r.fulfill(path=f'unhas/exemplo/trab{n[0]%5+1}.jpg',headers={'access-control-allow-origin':'*'})
    await c.route('https://images.pexels.com/**',px);await c.route('https://*.googleapis.com/**',lambda r:r.abort())
    g=await c.new_page();g.set_default_timeout(7000);g.on('pageerror',lambda e:print('ERRO',e));g.on('console',lambda m:m.type=='error' and 'Failed to load' not in m.text and print('console',m.text[:300]))
    await g.goto(B+'completo.html');await g.wait_for_selector('#app:not([hidden])');await g.wait_for_timeout(1800)
    lp=lambda:g.evaluate("document.querySelectorAll('#hrt,[class*=hrap]').forEach(e=>e.remove())"); await lp()
    go=lambda a,**k:g.evaluate("([a,k])=>{const b=document.createElement('button');b.dataset.a=a;Object.assign(b.dataset,k);document.body.append(b);b.click();b.remove()}",[a,k])
    async def sh(n):
      await g.wait_for_timeout(500);await g.screenshot(path=f'{O}{n}-{W}-{T}.png')
      l=await g.evaluate("(()=>{const f=document.querySelector('#folha .fl');return [document.documentElement.scrollWidth-innerWidth,f?f.scrollWidth-f.clientWidth:0]})()"); max(l)>0 and print('LARGURA',n,l)
    tx=lambda s:g.inner_text(s); L=lambda s:g.locator(s); um=lambda s:s.replace('\n',' | ')
    await sh('1hoje');print('marca:',await g.title())
    await go('ir',v='servicos');print('grupos:',await L('#tela h3').all_inner_texts());await sh('2servicos')
    await go('ir',v='atendente');await g.wait_for_timeout(1500);print('atendente:');[print('  -',um(x)[:330]) for x in await L('.rec-a').all_inner_texts()];await sh('3atendente')
    await go('ir',v='clientes');await go('cli',id='c1');await g.wait_for_timeout(300);await sh('4cliente');print('jeito:',um(await tx('#tela'))[:700]);await go('editaCli',id='c1');await L('#fC [name=efeito]').select_option('Fox');await L('#fC [name=mapa]').fill('8 a 13 mm');await sh('5editar');await L('#folha footer .pri').click();await g.wait_for_timeout(400);print('salvou efeito:','Fox' in await tx('#tela'),'8 a 13 mm' in await tx('#tela'))
    # ficha tecnica das duas areas num horario so
    aid=await g.evaluate("(async()=>{const {DB}=await import('./js/db.js?v='+[...document.scripts].map(s=>s.src.match(/app\\.js\\?v=(\\d+)/)?.[1]).find(Boolean));const l=await DB.lista('agendamentos');const f=x=>l.find(a=>a.status==='confirmado'&&a.servicos.join()===x)?.id;const pega=async(x)=>{const i=f(x);return i};window._db=DB;return {two:await pega('design,esgel'),unha:await pega('manut'),cil:await pega('manutc')}})()");print(aid)
    if aid['two']: await go('tecnica',id=aid['two']);await g.wait_for_timeout(300);print('tecnica:',await L('#fTec h3').all_inner_texts());await sh('6tecnica');await go('fecha')
    # pagina da cliente: pergunta so do que marcou
    for k in ('unha','cil','two'):
      if not aid[k]: print('sem',k);continue
      q=await c.new_page();await q.goto(B+f'agenda.html?demo&ramo=completo&p={aid[k]}');await q.wait_for_timeout(1500)
      t=await q.inner_text('body');print(k,'cuidados:',[x for x in t.split('\n') if x in ('Venha sem esmalte, se puder.','Venha sem maquiagem nos olhos e nas sobrancelhas.')])
      f=q.locator('[data-c=ficha]')
      if await f.count(): await f.click();await q.wait_for_timeout(300);print('  perguntas:',await q.locator('.sn legend').all_inner_texts());await q.screenshot(path=f'{O}7ficha-{k}-{W}-{T}.png')
      await q.close()
    # reservar pelo site
    q=await c.new_page();q.on('pageerror',lambda e:print('ERRO site',e));await q.goto(B+'completo.html?cliente');await q.wait_for_timeout(2500);await q.screenshot(path=f'{O}8site-{W}-{T}.png');print('site grupos:',await q.locator('h2').all_inner_texts());print('larg',await q.evaluate("document.documentElement.scrollWidth-innerWidth"));await q.locator('.cl-md').first.scroll_into_view_if_needed();await q.wait_for_timeout(600);await q.screenshot(path=f'{O}9catalogo-{W}-{T}.png')
    await b.close()
asyncio.run(main())
