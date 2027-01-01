# A nitidez sobe quando sobra folga a 30 quadros e nunca fica presa no quadriculado. python3 -m http.server 8765 na raiz; python3 testes/poeira-nitidez.py
import asyncio
from playwright.async_api import async_playwright
ruim=0
def ok(n,c,x=''):
    global ruim
    if not c: ruim+=1
    print('ok  ' if c else 'ERRO',n,x,flush=True)
# relógio falso e desenho desligado: cada volta vale 1/f segundo
RODA="""([f,seg])=>{let n=Math.round(f*seg);for(let i=0;i<n;i++){window.REL+=1000/f;NITIDEZ.roda(Math.min(.05,1/f));if(window.AV!==undefined){const a=document.getElementById('aviso').textContent;if(!AV.endsWith(a))AV+=' | '+a}}return NITIDEZ()}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=await b.new_context(viewport={'width':932,'height':430},device_scale_factor=3,reduced_motion='reduce',has_touch=True,is_mobile=True,service_workers='block');g=await c.new_page();g.set_default_timeout(280000);er=[];g.on('pageerror',lambda e:er.append(str(e)))
    # quem ficou preso na versão antiga: modo mínimo guardado
    await g.add_init_script("try{if(!localStorage.getItem('ja')){localStorage.setItem('ja','1');localStorage.setItem('poeira_fraco','1');localStorage.setItem('poeira_nivel','0')}}catch(e){}");await g.goto('http://localhost:8765/poeira/index.html')
    for _ in range(90):
      await g.wait_for_timeout(2000)
      if await g.evaluate("!document.getElementById('ab')"): break
    r=await g.evaluate("[...NITIDEZ(),localStorage.getItem('poeira_fraco')]");ok('quem estava preso no quadriculado volta nítido',r[1]>=1.8 and r[3]=='0',r)
    for _ in range(6):
      await g.evaluate("JOGO.sel=14;JOGO.largar(0)");await g.wait_for_timeout(9000)
      if await g.evaluate("!!JOGO.J&&JOGO.est=='corrida'"): break
    await g.evaluate("()=>{window.PARADO=true;JOGO.ren.render=()=>{};JOGO.pos.desenha=()=>{};window.REL=performance.now();performance.now=()=>window.REL;JOGO.ir(700);GRAF.poe(3);GRAF.poe('auto')}")
    r=await g.evaluate(RODA,[30,8]);ok('30 cravado por 8 s: ainda não mexe',r[0]==3,r)
    r=await g.evaluate(RODA,[30,22]);ok('30 cravado: sobe para o máximo',r[0]==4,r)
    r=await g.evaluate(RODA,[20,3.5]);ok('engasgo de 3 s não baixa',r[0]==4,r)
    r=await g.evaluate(RODA,[30,10]);r=await g.evaluate(RODA,[21,10]);ok('pesado de verdade: desce',r[0]<4,r);d=r[0]
    r=await g.evaluate(RODA,[30,60]);ok('não fica subindo e descendo na mesma corrida',r[0]<=r[2] and r[0]>=d,r)
    r=await g.evaluate(RODA,[10,60]);ok('celular muito fraco: chega ao mínimo',r[0]==0,r)
    r=await g.evaluate(RODA,[30,30]);ok('e sai do mínimo quando folga',r[0]>=1,r)
    # nível escolhido na mão: ninguém muda sozinho
    r=await g.evaluate("()=>{GRAF.poe(5);return[GRAF.nivel,GRAF.auto,NITIDEZ()[1],FRIO()]}");ok('Ultra: nitidez total da tela e máquina fina',r==[5,False,3,False],r)
    await g.evaluate("window.AV=''")
    r=await g.evaluate(RODA,[18,40]);ok('Ultra pesado: fica onde a pessoa deixou',r[0]==5,r);r=await g.evaluate("AV");ok('e avisa que está pesado','pesado' in r,r)
    r=await g.evaluate("()=>{GRAF.poe(1);const a=NITIDEZ()[1];GRAF.poe('auto');return[a,GRAF.auto,GRAF.nivel]}");ok('Leve e volta ao automático',r[0]==1.2 and r[1],r)
    ok('sem erro na página',not er,er);await b.close()
  print('problemas:',ruim)
asyncio.run(main())
