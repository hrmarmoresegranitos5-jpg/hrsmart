"""Refaz as 4 fotos da tela de instalar (kit/telas/poeira-c1,c2,c3,n1.jpg) com o jogo de verdade.
python3 -m http.server 8765 na raiz; python3 ferramentas/poeira/fotos-instalar.py pasta [c,n]"""
import asyncio,sys
from playwright.async_api import async_playwright
P=sys.argv[1];Q=sys.argv[2] if len(sys.argv)>2 else 'c,n'
ANDA="""([s,n])=>{const J=JOGO.J;for(let k=0;k<n;k++){s+=1.05;const q=naPista(s),v=34;Object.assign(J,{s,x:q.x,z:q.z,a:q.a+.07,vx:Math.sin(q.a)*v,vz:Math.cos(q.a)*v,v,vy:0,mar:Math.max(J.mar||1,4),temp:86,rotG:.8});if(Math.abs(J.y-q.y)>.6)J.y=q.y;JOGO.desenha(.03)}}"""
async def calma(g,t=12000):
    for _ in range(60):
        await g.wait_for_timeout(1000)
        if await g.evaluate("document.getElementById('carrega').hidden"): break
    await g.wait_for_timeout(t)
async def corre(g,nome,num,s,tempo):
    await g.evaluate(f"JOGO.sel=PILOTOS.findIndex(p=>p.num=={num});JOGO.largar(0)");await calma(g,9000)
    # largou direto no meio da etapa: o relógio e os pontos ficam como os de quem correu até ali
    for _ in range(40):
      await g.evaluate("()=>{if(JOGO.J.t<1000)JOGO.J.t=1000}");await g.wait_for_timeout(1500)
      if await g.evaluate("[...document.querySelectorAll('#hud *')].some(e=>/^\\d:\\d\\d:\\d\\d$/.test(e.textContent.trim())&&e.textContent.trim()>'0:01:00')"): break
    await g.evaluate("""([s,q])=>{const J=JOGO.J,e=[...document.querySelectorAll('#hud *')].find(e=>/^\\d:\\d\\d:\\d\\d$/.test(e.textContent.trim())),[h,m,x]=e.textContent.trim().split(':').map(Number),k=(h*3600+m*60+x)/J.t;
      if(J.pas){J.pas.ok=J.pas.l.filter(p=>p.s<s+5).map(p=>p.n);J.pas.pend=null}J.t=(q-62)/k;JOGO.ir(s)}""",[s,tempo])
    for i in range(2): await g.evaluate(ANDA,[s+i*26,24])
    await g.screenshot(path=f'{P}/{nome}.png',timeout=150000);print(nome,flush=True)
async def main():
  async with async_playwright() as p:
    for k,w,h,t in(('c',390,780,True),('n',1280,720,False)):
      if k not in Q.split(','): continue
      b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
      c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=1.5 if t else 1,reduced_motion='reduce',has_touch=t,is_mobile=t,service_workers='block');g=await c.new_page();g.set_default_timeout(200000);g.on('pageerror',lambda e:print('ERRO',e))
      await g.add_init_script("try{localStorage.setItem('poeira_graf','\"alto\"');localStorage.setItem('poeira_dicaC','1')}catch(e){}");await g.goto('http://localhost:8765/poeira/index.html')
      for _ in range(90):
        await g.wait_for_timeout(2000)
        if await g.evaluate("!document.getElementById('ab')"): break
      if t:
        await g.evaluate("()=>{const D=CAR.D,a=Object.keys(CAR.LOJA_);D.maqs.length=0;for(const n of[303,205]){const m={k:a.find(k=>PILOTOS[CAR.LOJA_[k].s].num==n),pn:{},est:100,lv:{}};if(!m.k)continue;CAR.arr(m);CAR.viz(m).cor='orig';D.maqs.push(m)}D.at=0;CAR.salva()}");await g.reload()
        for _ in range(90):
          await g.wait_for_timeout(2000)
          if await g.evaluate("!document.getElementById('ab')"): break
        await g.evaluate("document.getElementById('lGira').click()");await calma(g,25000);await g.screenshot(path=f'{P}/c1.png');print('c1',await g.evaluate("[CAR.vit.num_,CAR.D.maqs.length]"),flush=True)
        await g.evaluate("CAR.abre('cGar')");await calma(g,20000);await g.screenshot(path=f'{P}/c3.png');print('c3',flush=True)
        await g.evaluate("document.querySelector('#cGar .sai,#cGar .volta')?.click()");await g.wait_for_timeout(1500)
        await corre(g,'c2',303,2260,1539)
      else: await corre(g,'n1',205,2300,1677)
      await b.close()
asyncio.run(main())
