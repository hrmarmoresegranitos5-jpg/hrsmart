import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]);T=sys.argv[2];O='/tmp/s/';B='http://localhost:8765/unhas/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(viewport={'width':W,'height':844 if W<900 else 768},color_scheme=T,timezone_id='America/Bahia',locale='pt-BR',service_workers='block')
    await c.route('https://images.pexels.com/**',lambda r:r.fulfill(path='unhas/exemplo/trab1.jpg'));await c.route('https://*.googleapis.com/**',lambda r:r.abort())
    g=await c.new_page();g.set_default_timeout(6000);g.on('pageerror',lambda e:print('ERRO',e));g.on('console',lambda m:m.type=='error' and 'Failed to load' not in m.text and print('console',m.text[:300]))
    await g.goto(B+'index.html?demo');await g.wait_for_selector('#app:not([hidden])');await g.wait_for_timeout(1500)
    await g.evaluate("document.querySelectorAll('#hrt,[class*=hrap]').forEach(e=>e.remove())")
    go=lambda a,**k:g.evaluate("([a,k])=>{const b=document.createElement('button');b.dataset.a=a;Object.assign(b.dataset,k);document.body.append(b);b.click();b.remove()}",[a,k])
    async def sh(n): 
      await g.wait_for_timeout(500);await g.screenshot(path=f'{O}{n}-{W}-{T}.png')
      l=await g.evaluate("(()=>{const f=document.querySelector('#folha .fl');return [document.documentElement.scrollWidth-innerWidth,f?f.scrollWidth-f.clientWidth:0]})()"); max(l)>0 and print('LARGURA',n,l)
    tx=lambda s:g.inner_text(s); L=lambda s:g.locator(s)
    # cartao
    await go('ir',v='clientes');await sh('1clientes')
    await L('#tela [data-a=papel]').click();await L('#fPp [name=nome]').fill('Joana Teste');await L('#fPp [data-n="2"]').click();await sh('2papel')
    await L('#folha footer .pri').click();await g.wait_for_timeout(500);print('feitos:',await tx('#folha .cl-ok'))
    await L('#fPp [name=nome]').fill('Joana Teste');await L('#fPp [data-n="1"]').click();await L('#folha footer .pri').click();await g.wait_for_timeout(300);print('repetida:',await tx('#toast'))
    await L('#fPp [name=nome]').fill('Marcia Nova');await L('#fPp [data-n="3"]').click();await L('#folha footer [value=ag]').click();await g.wait_for_timeout(500)
    print('agenda:',await L('#agNome').input_value(),await L('#fAg [name=data]').input_value());await sh('3marcar')
    if await L('[data-a=nProx]').count(): await L('[data-a=nProx]').click(); await g.wait_for_timeout(300)
    await g.locator('#nH .hrs button').first.click();await L('#folha footer .pri').click();await g.wait_for_timeout(600);await go('fecha');await go('ir',v='clientes');await L('#busca').fill('Marcia');await g.wait_for_timeout(300);print('lista:',(await tx('.lista')).replace('\n',' | '))
    # atendimento soma marca + carne 3x no receber
    await L('.lista .li').click();await g.wait_for_timeout(400);await sh('4cliente');print('fid:',(await tx('.fid')).replace('\n',' '))
    aid=await g.evaluate("[...document.querySelectorAll('#tela [data-a=ag]')][0].dataset.id")
    await go('receber',id=aid);await L('#fQ [name=total]').fill('100,00');await L('#fQ [name=total]').blur();await L('#fQ [data-k=fiado]').click();await L('#fQ [data-a=qN][data-n="1"]').click();await L('#fQ [data-a=qN][data-n="1"]').click();print('qN:',(await tx('#fQ .cl-arte')).replace('\n',' '),await tx('#fQ .vcs'));await L('#fQ .vcs').scroll_into_view_if_needed();await sh('5fiado')
    await L('#folha footer .pri').click();await g.wait_for_timeout(900);print('recibo:',await tx('#folha .rec em'));await go('fecha');print('fid dps:',(await tx('.fid')).replace('\n',' '))
    # desfazer apaga as 3
    await go('ir',v='receber');await sh('6receber');print('rec:',(await tx('#tela')).replace('\n',' | ')[:900])
    await go('carne',id='ag_'+aid);await sh('7carne')
    await L('#folha .lista [data-a=pagouRec]').first.click();print('val:',await L('#fR [name=valor]').input_value());await L('#folha footer .pri').click();await g.wait_for_timeout(500);print('apos pagar:',(await tx('#folha .cp')).replace('\n',' | '));await sh('8pago')
    await go('ag',id=aid);print('ag:',(await tx('#folha .cl-resumo')).replace('\n',' '))
    # novo carne com 2 pagas
    await go('fecha');await go('novoCarne');await L('#fCa [name=nome]').fill('Bia Carne');await L('#fCa [name=tel]').fill('74999887766');await L('#fCa [name=desc]').fill('Postiça realista');await L('#fCa [name=valor]').fill('130');await L('#fCa [name=ent]').fill('30');await L('#fCa [name=ent]').blur()
    for _ in range(2): await L('#fCa [data-a=caN][data-n="1"]').click()
    for _ in range(2): await L('#fCa [data-a=caP][data-n="1"]').click()
    print('novo:',(await tx('#folha .cp')).replace('\n',' | ')[-420:]);await sh('9novo');await L('#folha footer .pri').click();await g.wait_for_timeout(500)
    print('salvo:',await tx('#toast'),'|',[x.replace('\n',' ') for x in await L('.li.lrec').all_inner_texts()])
    cid=await g.evaluate("[...document.querySelectorAll('.li.lrec')].find(x=>/Bia/.test(x.textContent)).querySelector('.cab').dataset.id");await go('carneZap',id=cid);print('zap:',await L('#msgT').input_value());await go('fecha')
    # fotos
    await go('ir',v='galeria');await L('[data-up=galeria]').set_input_files([f'unhas/exemplo/trab{i}.jpg' for i in (1,2,3)]);await g.wait_for_timeout(300);await sh('a-perg')
    await L('[data-j="1"]').click();await g.wait_for_timeout(2500);await L('#fG [name=legenda]').fill('Nude com brilho');await L('#fG [name=desc]').fill('Postiça realista tamanho médio, formato amendoado.');await L('#fG [name=preco]').fill('90');await g.evaluate("document.querySelector('.cp').scrollTop=0");await sh('b-item');print('tiras:',await L('#gF .gf-l button').count());await L('#folha footer .pri').last.click();await g.wait_for_timeout(500)
    await g.locator('.gal button').last.click();await g.wait_for_timeout(400)
    await L('[data-up=galmais]').set_input_files(['unhas/exemplo/trab4.jpg']);await g.wait_for_timeout(900);print('mais:',await L('#gF .gf-l button').count())
    await L('#gF .gf-l button').nth(1).click();await sh('c-sel');await L('[data-a=gfPrim]').click();await g.wait_for_timeout(400);await L('#gF .gf-l button').nth(2).click();await L('[data-a=gfTira]').click();await g.wait_for_timeout(400);print('tirou:',await L('#gF .gf-l button').count())
    await L('[data-a=gfJunta]').click();await sh('d-junta');await L('[data-a=gfUne]').first.click();await g.wait_for_timeout(600);print('juntou:',await L('#gF .gf-l button').count(),await tx('#toast'));await L('#folha footer .pri').click();await g.wait_for_timeout(400);await sh('e-cat')
    print('itens',await L('.gal button').count())
    await go('verCliente');await g.wait_for_timeout(1500);n=g.locator('.cl-md:has(em)');print('publico com fotos',await n.count());await n.first.scroll_into_view_if_needed();await sh('f-site');await n.first.click();await g.wait_for_timeout(900);await sh('g-zoom')
    print('thumbs',await L('.z-m button').count());i=await g.evaluate("document.querySelector('.z-f img').src.length");await L('.z-p').click();print('trocou',i!=await g.evaluate("document.querySelector('.z-f img').src.length"),await tx('.z-t span'));await L('[data-z=ok]').click();await g.wait_for_timeout(400);print('escolheu',await tx('#toast'))
    await b.close()
asyncio.run(main())
