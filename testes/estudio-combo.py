# Combos, filtro por área e números por área (mesmo preparo do estudio-completo.py): python3 testes/estudio-combo.py 390 dark
import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]);T=sys.argv[2];O='/tmp/s/k-';B='http://localhost:8765/unhas/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':W,'height':844 if W<900 else 768},color_scheme=T,timezone_id='America/Bahia',locale='pt-BR',service_workers='block');n=[0]
    async def px(r):n[0]+=1;await r.fulfill(path=f'unhas/exemplo/trab{n[0]%5+1}.jpg',headers={'access-control-allow-origin':'*'})
    await c.route('https://images.pexels.com/**',px);g=await c.new_page();g.set_default_timeout(7000);g.on('pageerror',lambda e:print('ERRO',e));g.on('console',lambda m:m.type=='error' and 'Failed to load' not in m.text and print('console',m.text[:300]))
    async def abre(u):
      await g.goto(B+u);await g.wait_for_timeout(3300 if 'cliente' in u else 4800);await g.evaluate("document.querySelectorAll('#hrt,[class*=hrap]').forEach(e=>e.remove())")
    go=lambda a,**k:g.evaluate("([a,k])=>{const b=document.createElement('button');b.dataset.a=a;Object.assign(b.dataset,k);document.body.append(b);b.click();b.remove()}",[a,k])
    L=lambda s:g.locator(s);tx=lambda s:g.inner_text(s);um=lambda s:s.replace('\n',' | ').replace('\xa0',' ')
    async def sh(n):
      await g.wait_for_timeout(500);await g.screenshot(path=f'{O}{n}-{W}-{T}.png');l=await g.evaluate("(()=>{const f=document.querySelector('#folha .fl');return [document.documentElement.scrollWidth-innerWidth,f?f.scrollWidth-f.clientWidth:0]})()"); max(l)>0 and print('LARGURA',n,l)
    await abre('completo.html');await go('ir',v='servicos');await L('#tela [data-a=combo]').click()
    for k in ('fio','henna'): await g.evaluate("k=>document.querySelector(`#fCo [value=${k}]`).click()",k)
    print('sugeriu:',await L('#fCo [name=nome]').input_value(),await L('#fCo [name=min]').input_value());await L('#fCo [name=preco]').fill('160');await L('#coR').scroll_into_view_if_needed();print('conta:',um(await tx('#coR')));await sh('1combo');await L('#folha footer .pri').click();await g.wait_for_timeout(500);print('lista:',um(await tx('#tela .lista')));await sh('2servicos')
    await go('novoAg');await g.evaluate("document.querySelector('#fAg [value=design]').click()");print('nail art com design:',await L('#nArt').is_visible());await g.evaluate("document.querySelector('#fAg [value=combo_1]').click()");print('marcados:',await g.evaluate("[...document.querySelectorAll('#fAg [name=sv]:checked')].map(x=>x.value)"),um(await tx('#nT')),'nail art:',await L('#nArt').is_visible());await sh('3marcar');await go('fecha')
    await go('ir',v='numeros');await L('#porArea').scroll_into_view_if_needed();print('area:',um(await tx('#porArea')));await sh('4numeros')
    # receber: digita o total e toca no botao na mesma hora
    id=await g.evaluate("(async()=>{await new Promise(r=>r());return null})()");await go('ir',v='hoje');await L('#tela [data-a=receber]').first.click();await L('#fQ [name=total]').click();await L('#fQ [name=total]').fill('123');await L('#fQ [data-k=dinheiro]').click();await g.wait_for_timeout(400);print('receber:',await L('#fQ .fps .on').inner_text(),um(await tx('#fQ .visor')));await go('fecha')
    await abre('completo.html?cliente');print('filtros:',await L('#clSv .cl-tipos button').all_inner_texts());print('combo no site:',um(await L('#clSv .cl-sv').first.inner_text()))
    await L('#clSv [data-k=cil]').click();await g.wait_for_timeout(300);print('cilios:',await g.evaluate("[...document.querySelectorAll('#clSv h2,#clSv .cl-sv b')].filter(x=>x.offsetParent).map(x=>x.textContent)"),await L('.cl-md').count());await sh('5cilios');await L('#clSv [data-k=""]').click()
    await L('[data-id=design]').click();await L('[data-id=combo_1]').click();print('barra:',um(await tx('.cl-barra')));await L('[data-id=design]').click();print('volta p/ design:',um(await tx('.cl-barra')));await L('#clSv').scroll_into_view_if_needed();await sh('6site');await b.close()
asyncio.run(main())
