# Sertão Bruto Rally: cor da máquina no menu e abertura com "reduzir movimento". python3 -m http.server 8765 na raiz; python3 testes/poeira-cor.py [pasta]
import asyncio,sys,os
from playwright.async_api import async_playwright
P=sys.argv[1] if len(sys.argv)>1 else '/tmp/s';os.makedirs(P,exist_ok=True);ruim=0
def ok(n,c,x=''):
    global ruim
    if not c: ruim+=1
    print('ok  ' if c else 'ERRO',n,x,flush=True)
COR="getComputedStyle(document.documentElement).getPropertyValue('--vc')"
async def carregou(g):
    for _ in range(40):
        await g.wait_for_timeout(1000)
        if await g.evaluate("document.getElementById('carrega').hidden"): break
    await g.wait_for_timeout(4000)
async def main():
  async with async_playwright() as p:
    for n,w,h,toque in(('em-pe',390,844,True),('notebook',1366,768,False)):
      b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
      c=await b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',has_touch=toque,is_mobile=toque,service_workers='block');g=await c.new_page();g.set_default_timeout(150000);er=[];g.on('pageerror',lambda e:er.append(str(e)))
      await g.add_init_script("try{localStorage.setItem('poeira_graf','\"leve\"')}catch(e){}");await g.goto('http://localhost:8765/poeira/index.html')
      for _ in range(60):
        await g.wait_for_timeout(2000)
        if await g.evaluate("!document.getElementById('ab')"): break
      ok(n+': abre com reduzir movimento',await g.evaluate("!document.getElementById('ab')"))
      await g.evaluate("()=>{const D=CAR.D,a=Object.keys(CAR.LOJA_);D.maqs.length=0;for(const[n,cor]of[[3,'orig'],[205,'orig'],[278,'ros']]){const m={k:a.find(k=>PILOTOS[CAR.LOJA_[k].s].num==n),pn:{},est:100,lv:{}};CAR.arr(m);CAR.viz(m).cor=cor;D.maqs.push(m)}D.at=0;CAR.salva()}")
      for num,cor in((205,'#7ed321'),(278,'#f0348c'),(3,'#d81f26')):
        await g.evaluate("document.getElementById('lPro').click()");await carregou(g);r=await g.evaluate("[CAR.vit.num_,"+COR+"]");ok(f'{n}: máquina {num}',r==[num,cor],r)
        if num==205: await g.screenshot(path=f'{P}/rc-{n}-menu.png')
      await g.evaluate("CAR.abre('cLoja')");await carregou(g);await g.screenshot(path=f'{P}/rc-{n}-loja.png')
      if n=='em-pe':
        r=await g.evaluate("PILOTOS.map(p=>{const c=CORV.escolhe(p),l=CORV.letra(c);return[p.num,CORV.con(c,'#1b1a18')>=3.15&&CORV.con(c,l=='#fff'?'#ffffff':l)>=4.5]}).filter(x=>!x[1])");ok('todas as cores aparecem e a letra se lê',not r,r)
      else:
        await g.evaluate("document.getElementById('eVer').click()");await g.wait_for_timeout(5000);await g.screenshot(path=f'{P}/rc-palco.png');await g.evaluate("document.querySelector('#eTela .sai').click()");await g.wait_for_timeout(600)
        await g.evaluate("JOGO.largar(0)");await g.wait_for_timeout(9000);a=await g.evaluate("JOGO.est");c0=await g.evaluate(COR);await g.screenshot(path=f'{P}/rc-corrida.png');ok('a corrida larga normal',a!='menu',a)
      ok(n+': sem erro na página',not er,er);await b.close()
  print('problemas:',ruim)
asyncio.run(main())
