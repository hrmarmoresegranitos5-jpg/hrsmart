import asyncio,sys
from playwright.async_api import async_playwright
B='http://localhost:8765/unhas/'
async def main(W,T,ramo):
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(viewport={'width':W,'height':844 if W<900 else 768},color_scheme=T,timezone_id='America/Bahia',locale='pt-BR',service_workers='block'); er=[]
    await c.route('https://images.pexels.com/**',lambda r:r.fulfill(path='unhas/exemplo/trab1.jpg')); await c.route('https://*.googleapis.com/**',lambda r:r.abort()); await c.route('https://*.workers.dev/**',lambda r:r.fulfill(json={}))
    pg=await c.new_page(); pg.on('pageerror',lambda e:er.append(('ERRO',at[0],str(e)[:200]))); pg.on('console',lambda m:m.type=='error' and 'Failed to load' not in m.text and er.append(('console',at[0],m.text[:200]))); pg.on('dialog',lambda d:asyncio.ensure_future(d.dismiss())); at=['']
    c.on('page',lambda q:asyncio.ensure_future(q.close()) if q!=pg else None)
    U=B+'index.html?demo'+('&ramo=olhar' if ramo=='olhar' else ''); 
    async def abre():
      await pg.goto(U); await pg.wait_for_selector('#app:not([hidden])',timeout=15000); await pg.wait_for_timeout(1500)
      await pg.evaluate("()=>{window.print=()=>{};window.open=()=>null;navigator.share=async()=>{};document.querySelectorAll('#hrt,[class*=hrap]').forEach(e=>e.remove());HTMLInputElement.prototype.click=function(){if(this.type!=='file')HTMLElement.prototype.click.call(this)}}")
    await abre(); n=0; PULA={'sair','zera','recarrega','fecha','fechaCliente','verCliente'}
    for v in ['hoje','agenda','clientes','caixa','atendente','servicos','galeria','materiais','receber','numeros','suporte','ajustes']:
      vai=lambda:pg.evaluate("v=>{document.querySelector('#folha [data-a=fecha]')?.click();const b=document.createElement('button');b.dataset.a='ir';b.dataset.v=v;document.body.append(b);b.click();b.remove();document.querySelectorAll('details').forEach(d=>d.open=true)}",v)
      await vai(); await pg.wait_for_timeout(250)
      lar=await pg.evaluate("document.documentElement.scrollWidth-innerWidth"); lar>0 and er.append(('LARGURA',v,lar))
      vistos=set()
      acs=await pg.evaluate("[...document.querySelectorAll('#app [data-a]')].filter(b=>b.offsetParent).map(b=>b.dataset.a)")
      for a in dict.fromkeys(acs):
        if a in PULA or a=='ir': continue
        at[0]=v+'>'+a; await vai(); await pg.wait_for_timeout(60)
        ok=await pg.evaluate("a=>{const b=[...document.querySelectorAll(`#app [data-a=\"${a}\"]`)].find(b=>b.offsetParent&&!b.disabled);if(!b)return 0;b.click();return 1}",a); n+=ok; await pg.wait_for_timeout(180)
        # dentro da janela: cada botão uma vez
        ins=await pg.evaluate("[...document.querySelectorAll('#folha:not([hidden]) [data-a],#folha:not([hidden]) footer button[form]')].map(b=>b.dataset.a||'SALVAR')")
        lf=await pg.evaluate("(()=>{const f=document.querySelector('#folha .fl');return f?f.scrollWidth-f.clientWidth:0})()"); lf>1 and er.append(('LARGURA janela',at[0],lf))
        for i in dict.fromkeys(ins):
          if i in PULA: continue
          k=(a,i)
          if k in vistos: continue
          vistos.add(k); at[0]=f'{v}>{a}>{i}'; await vai(); await pg.wait_for_timeout(40)
          await pg.evaluate("a=>{[...document.querySelectorAll(`#app [data-a=\"${a}\"]`)].find(b=>b.offsetParent&&!b.disabled)?.click()}",a); await pg.wait_for_timeout(110)
          n+=await pg.evaluate("i=>{const b=i==='SALVAR'?document.querySelector('#folha footer button[form]'):[...document.querySelectorAll(`#folha [data-a=\"${i}\"]`)].find(b=>!b.disabled);if(!b)return 0;b.click();return 1}",i); await pg.wait_for_timeout(150)
          if not await pg.locator('#app:not([hidden])').count(): er.append(('SUMIU',at[0])); await abre()
    print(W,T,ramo,'cliques',n,'problemas',len(er)); [print('  ',x) for x in dict.fromkeys(er)]; await b.close()
asyncio.run(main(int(sys.argv[1]),sys.argv[2],sys.argv[3]))
