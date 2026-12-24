# Botões HR em todos os sistemas: python3 -m http.server 8765 na raiz; mkdir -p /tmp/s; python3 testes/botoes.py
import asyncio
from playwright.async_api import async_playwright
B='http://localhost:8765/';L=['unhas/index.html?demo','unhas/completo.html','unhas/agendar.html?demo','barbearia/index.html?demo','barbearia/agendar.html?demo','mercadinho/index.html?demo','mercadinho/padaria.html','celulares/index.html?demo','celulares/vitrine.html','pedidocerto/index.html','painel/index.html','italo/index.html','sexta/index.html','site/index.html']
JS="""async()=>{const H=window.HRBotao;if(!H)return 'SEM KIT';const w=t=>new Promise(k=>setTimeout(k,t)),l=[...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();return r.width>70&&r.height>30&&r.top>=0&&r.bottom<innerHeight&&!b.disabled&&b.matches(':not(.seg)')&&(e=>e&&(e===b||b.contains(e)))(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))});if(!l.length)return 'sem botao a vista';const b=l.at(-1),t=b.textContent.trim().slice(0,22),r0=b.getBoundingClientRect();let g;const p=H.espera(b,new Promise(k=>g=k));await w(480);const gira=b.classList.contains('hrb-vai'),an=getComputedStyle(b,'::after').animationName,tam=Math.abs(b.getBoundingClientRect().width-r0.width)<1;g();await p;await w(60);const limpo=!b.classList.contains('hrb-vai');H.treme(b);await w(60);const tr=getComputedStyle(b).translate!=='none'?'hrb-treme':'none';await w(600);b.disabled=true;b.dataset.porque='Motivo de teste';const r=b.getBoundingClientRect();window._p=[r.left+r.width/2,r.top+r.height/2];window._b=b;return [t,gira&&/hrb-gira/.test(an),tam,limpo,tr]}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for W,H,T in ((390,844,'dark'),(1366,768,'light')):
      for u in L:
        c=await b.new_context(viewport={'width':W,'height':H},color_scheme=T,locale='pt-BR',timezone_id='America/Bahia',service_workers='block');g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:140]))
        await g.goto(B+u);await g.wait_for_timeout(5200);await g.evaluate("document.querySelectorAll('#hrt,[class*=hrap],.hrv').forEach(e=>e.remove())")
        try: r=await g.evaluate(JS)
        except Exception as e: r='FALHA '+str(e)[:160]
        x=''
        if isinstance(r,list):
          q=await g.evaluate("window._p");await g.mouse.click(*q);await g.wait_for_timeout(300);x=await g.evaluate("document.querySelector('.hrb-bal')?.textContent||'SEM BALAO'")
        ok=isinstance(r,list) and r[1] and r[2] and r[3] and r[4]=='hrb-treme' and x=='Motivo de teste'
        print('ok ' if ok and not er else '?? ',W,u,r,x,er or '');await c.close()
    await b.close()
asyncio.run(main())
