# Antes e depois (kit/antes-depois): python3 -m http.server 8765 na raiz; python3 testes/antes-depois.py [pasta dos prints]
import asyncio,sys,os
from playwright.async_api import async_playwright
U='http://localhost:8765/kit/antes-depois/demo.html';P=sys.argv[1] if len(sys.argv)>1 else '/tmp/s';os.makedirs(P,exist_ok=True);ruim=0
def ok(n,c,x=''):
    global ruim
    if not c: ruim+=1
    print('ok  ' if c else 'ERRO',n,x)
V="()=>+document.querySelector('.ad-h').getAttribute('aria-valuenow')"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for nome,w,h,tema,toque in(('celular',390,844,'dark',True),('pequeno',360,640,'light',True),('notebook',1366,768,'light',False)):
      c=await b.new_context(viewport={'width':w,'height':h},color_scheme=tema,has_touch=toque,is_mobile=toque,device_scale_factor=2 if toque else 1);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:m.type=='error' and er.append(m.text))
      await g.goto(U);await g.wait_for_selector('.hr-ad-q.ok');await g.wait_for_timeout(2300);ok(nome+': sem erro',not er,er);ok(nome+': sem rolagem para o lado',await g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
      ok(nome+': a dica terminou no meio',await g.evaluate("()=>{const q=document.querySelector('.hr-ad-q'),r=q.getBoundingClientRect(),h=q.querySelector('.ad-h').getBoundingClientRect();return !q.classList.contains('chama')&&Math.abs(h.x+h.width/2-r.x-r.width/2)<2}"));await g.screenshot(path=f'{P}/ad-{nome}.png')
      q=await g.locator('.hr-ad-q').first.bounding_box();X=lambda f:q['x']+q['width']*f;Y=q['y']+q['height']*.6
      alt=await g.evaluate("[...document.querySelectorAll('.hr-ad-q button,.ad-h i')].every(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.width>=44})");ok(nome+': alvos de toque de 44 px ou mais',alt)
      if toque:
        cdp=await c.new_cdp_session(g);T=lambda t,x,y:cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t=='touchEnd' else [{'x':x,'y':y}]})
        await T('touchStart',X(.5),Y)
        for i in range(1,9): await T('touchMove',X(.5-.035*i),Y)
        await T('touchEnd',0,0);v=await g.evaluate(V);ok(nome+': arrastou com o dedo',18<=v<=26,v)
        s0=await g.evaluate('scrollY');y=min(Y,h-40);await T('touchStart',X(.6),y)
        for i in range(1,12): await T('touchMove',X(.6),y-i*20)
        await T('touchEnd',0,0);await g.wait_for_timeout(700);v2=await g.evaluate(V);s1=await g.evaluate('scrollY');ok(nome+': dedo para cima rola a página e não mexe na barra',s1>s0+40 and v2==v,(s0,s1,v2));await g.evaluate('scrollTo(0,0)');await g.wait_for_timeout(200)
        await g.touchscreen.tap(X(.75),Y)
      else:
        await g.mouse.move(X(.5)+10,Y);await g.mouse.down();await g.mouse.move(X(.2)+10,Y,steps=8);await g.mouse.up();v=await g.evaluate(V);ok('notebook: arrastou pela barra sem pular',19<=v<=21,v);await g.screenshot(path=f'{P}/ad-notebook-20.png');await g.mouse.click(X(.75),Y)
      await g.wait_for_timeout(500);v=await g.evaluate(V);ok(nome+': tocar leva a barra',73<=v<=77,v);await g.screenshot(path=f'{P}/ad-{nome}-75.png')
      await g.locator('.ad-h').first.focus();await g.keyboard.press('End');await g.keyboard.press('PageDown');await g.keyboard.press('PageDown');await g.locator('.ad-bd').first.click();await g.wait_for_timeout(500);ok(nome+': tocar em Depois mostra só o depois',await g.evaluate(V)==0);await g.locator('.ad-bd').first.click();ok(nome+': tocar de novo volta ao meio',await g.evaluate(V)==50)
      await g.locator('.ad-h').first.focus();await g.keyboard.press('ArrowRight');a=await g.evaluate(V);await g.keyboard.press('End');ok(nome+': teclado',a==55 and await g.evaluate(V)==100);ok(nome+': leitor de tela diz o lado',await g.locator('.ad-h').first.get_attribute('aria-valuetext')=='Só antes')
      await c.close()
    c=await b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce');g=await c.new_page();await g.goto(U);await g.wait_for_selector('.hr-ad-q.ok');await g.wait_for_timeout(400);ok('movimento reduzido: não balança',await g.evaluate("!document.querySelector('.chama')"))
    n=await g.evaluate("()=>{const a=document.createElement('div');a.innerHTML='<figure class=hr-ad><img src=../telas/troca-n-antes.jpg><img src=../telas/troca-n-depois.jpg></figure>';document.body.append(a);HRAntesDepois.liga(a);HRAntesDepois.liga(a);return a.querySelectorAll('.ad-h').length}");ok('ligar duas vezes não duplica',n==1)
    r=await g.evaluate("""async()=>{const d='exemplo/cozinha-depois.jpg',e=async(a,b)=>{const f=HRAntesDepois.cria({antes:a,depois:b,legenda:'<b>x</b>'});document.body.append(f);await new Promise(k=>setTimeout(k,900));return f};const u=await e('nao-existe.jpg',d),z=await e('n1.jpg','n2.jpg');return [u.querySelectorAll('img').length,!!u.querySelector('.ad-h'),u.querySelector('img').getBoundingClientRect().height>50,z.textContent,u.querySelector('figcaption').children.length]}""");ok('uma foto faltando: mostra a outra, sem barra',r[0]==1 and not r[1] and r[2],r);ok('as duas faltando: avisa','não abriram' in r[3]);ok('legenda não vira código',r[4]==0)
    await c.close();c=await b.new_context(viewport={'width':390,'height':844},java_script_enabled=False);g=await c.new_page();await g.goto(U);ok('sem JavaScript: as duas fotos aparecem',await g.locator('.hr-ad>img').count()==4)
    await b.close()
  print('problemas:',ruim)
asyncio.run(main())
