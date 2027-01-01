# Sertão Bruto Rally só deitado, em qualquer jeito de segurar. python3 -m http.server 8765 na raiz; python3 testes/poeira-deitado.py [pasta]
import asyncio,sys
from playwright.async_api import async_playwright
P=sys.argv[1] if len(sys.argv)>1 else '/tmp/s';ruim=0
def ok(n,c,x=''):
    global ruim
    if not c: ruim+=1
    print('ok  ' if c else 'ERRO',n,x,flush=True)
VE="""()=>{const v=e=>e&&!e.closest('[hidden]')&&e.getClientRects().length>0;return{deitado:innerWidth>innerHeight,graus:GIRA.graus,emPe:[...document.querySelectorAll('button,a,label,h2')].filter(e=>v(e)&&/em pé/i.test(e.textContent)).length,botao:['iGira','pGira','bGira','lGira'].filter(i=>v(document.getElementById(i))),vire:v(document.getElementById('vire'))}}"""
bom=lambda r:r['deitado'] and not r['emPe'] and not r['botao'] and not r['vire']
VIRA="""([b,g])=>{for(let i=0;i<14;i++)setTimeout(()=>dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:0,beta:b,gamma:g})),i*110)}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for n,w,h in(('em-pe-na-mao',390,844),('deitado-na-mao',844,390)):
      c=await b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',has_touch=True,is_mobile=True,service_workers='block');g=await c.new_page();g.set_default_timeout(150000);er=[];g.on('pageerror',lambda e:er.append(str(e)))
      # quem já tinha escolhido jogar em pé também tem que cair deitado
      await g.add_init_script("try{localStorage.setItem('poeira_graf','\"leve\"');localStorage.setItem('poeira_tela3','p')}catch(e){}");await g.goto('http://localhost:8765/poeira/index.html')
      for _ in range(60):
        await g.wait_for_timeout(2000)
        if await g.evaluate("!document.getElementById('ab')"): break
      r=await g.evaluate(VE);ok(n+': menu deitado, sem botão de virar',bom(r),r);await g.screenshot(path=f'{P}/dt-{n}.png')
      if w<h:
        for q,be,ga in(('segura em pé',70,0),('vira para a esquerda',0,-70),('vira para a direita',0,70)):
          await g.evaluate(VIRA,[be,ga]);await g.wait_for_timeout(5000);r=await g.evaluate(VE);ok(f'{n}: {q}',bom(r) and abs(r['graus'])==90,r)
      await g.evaluate("GIRA.muda()");await g.wait_for_timeout(1500);r=await g.evaluate(VE);ok(n+': continua deitado se algum arquivo mandar virar',bom(r),r)
      await g.evaluate("document.getElementById('lCfg').click()");await g.wait_for_timeout(2500);r=await g.evaluate(VE);ok(n+': ajustes',bom(r),r)
      await g.evaluate("JOGO.sel=11;JOGO.largar(0)");await g.wait_for_timeout(9000);r=await g.evaluate(VE);ok(n+': corrida',bom(r),r)
      await g.evaluate("document.getElementById('bPausa').click()");await g.wait_for_timeout(2500);r=await g.evaluate(VE);ok(n+': pausa',bom(r),r);await g.screenshot(path=f'{P}/dt-{n}-pausa.png')
      ok(n+': sem erro na página',not er,er);await c.close()
    await b.close()
  print('problemas:',ruim)
asyncio.run(main())
