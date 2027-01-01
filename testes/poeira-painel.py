# Painel da corrida do Sertão Bruto: ponteiro igual ao visor, luzes e nada por cima de nada. python3 -m http.server 8765 na raiz; python3 testes/poeira-painel.py [pasta]
import asyncio,sys,os
from playwright.async_api import async_playwright
P=sys.argv[1] if len(sys.argv)>1 else '/tmp/s';os.makedirs(P,exist_ok=True);ruim=0
def ok(n,c,x=''):
    global ruim
    if not c: ruim+=1
    print('ok  ' if c else 'ERRO',n,x,flush=True)
BATE="""()=>{const v=s=>{const e=document.querySelector(s);if(!e||e.hidden)return null;const c=getComputedStyle(e);if(c.display=='none'||c.visibility=='hidden'||+c.opacity<.05)return null;const r=e.getBoundingClientRect();return r.width>2?r:null},L=['#hud .hTopo>div:first-child','#plan','#plDep','#aviso','#dicaC','#mg','#bPneu','#bCons','#fps','#cFre','#cGas','#cMao','#bPausa','#bCam','#bBuz','#bMapa','#volta_','#cEsq','#cDir'].map(s=>[s,v(s)]).filter(a=>a[1]),o=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i][1],b=L[j][1],x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(x>3&&y>3)o.push(L[i][0]+' × '+L[j][0]+' '+Math.round(x)+'x'+Math.round(y))}return o}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for k,w,h,t,d,a,l in(('deitado',844,390,True,'Deslizar','Sozinho','Esquerda'),('volante',844,390,True,'Volante','Pedal','Esquerda'),('canhoto',844,390,True,'Setas','Pedal','Direita'),('pequeno',640,360,True,'Volante','Pedal','Esquerda'),('em-pe',390,844,True,'Deslizar','Sozinho','Esquerda'),('notebook',1366,768,False,'','','')):
      if len(sys.argv)>2 and k not in sys.argv[2].split(','): continue
      c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=1.5 if t else 1,reduced_motion='reduce',has_touch=t,is_mobile=t,service_workers='block');g=await c.new_page();g.set_default_timeout(150000);er=[];g.on('pageerror',lambda e:er.append(str(e)))
      await g.add_init_script("try{localStorage.setItem('poeira_graf','\"leve\"')}catch(e){}");await g.goto('http://localhost:8765/poeira/index.html')
      for _ in range(60):
        await g.wait_for_timeout(2000)
        if await g.evaluate("!document.getElementById('ab')"): break
      if t: await g.evaluate("([d,a,l])=>{document.getElementById('iCtl').click();const q=(i,t)=>[...document.querySelectorAll('#ct-'+i+' button')].find(e=>e.textContent.trim()==t)?.click();q('dir',d);q('acel',a);q('lado',l);document.getElementById('ctSai').click()}",[d,a,l])
      await g.wait_for_timeout(2500)
      for _ in range(3):
        await g.evaluate("JOGO.sel=11;JOGO.largar(0)");await g.wait_for_timeout(5000)
        if await g.evaluate("!!JOGO.J"): break
      await g.evaluate("()=>{const f=document.getElementById('o-fps');if(!f.checked)f.click();JOGO.ir(3200);window.T_=setInterval(()=>{const J=JOGO.J;J.comb=16;J.vida=64;J.temp=101;J.rotG=.9;document.getElementById('bCons').hidden=false},30)}");await g.wait_for_timeout(6000);await g.screenshot(path=f'{P}/pn-{k}.png',timeout=120000)
      r=await g.evaluate("()=>{const v=document.getElementById('vel');Object.defineProperty(v,'textContent',{get:()=>'120',set(){},configurable:true});return 1}");await g.wait_for_timeout(5000)
      r=await g.evaluate("[document.querySelector('#pRa').getAttribute('transform'),document.querySelector('#pRt').classList.contains('mal'),document.querySelector('#pRm').classList.contains('mal'),document.querySelector('#pRq').classList.contains('mal'),[...document.querySelectorAll('#pR .l')].filter(e=>e.style.fill).length,[...document.querySelectorAll('#pRt>circle')].every(e=>getComputedStyle(e).stroke=='none'),document.querySelector('#pRt .n').getAttribute('stroke-dasharray').split(' ')[0]]")
      ok(k+': ponteiro em 120, tanque e motor acesos, máquina apagada',r[0].startswith('rotate(45') and r[1] and not r[2] and r[3] and r[4]>=7 and r[5] and int(r[6])==16,r);o=await g.evaluate(BATE);ok(k+': nada por cima de nada',not o,o);ok(k+': sem erro',not er,er);await c.close()
    await b.close()
  print('problemas:',ruim)
asyncio.run(main())
