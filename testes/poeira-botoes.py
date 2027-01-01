# Botões do Sertão Bruto: som e vibração do toque, e se respeitam os ajustes. python3 -m http.server 8765 na raiz; python3 testes/poeira-botoes.py. Certo: oscilador 2 e depois 4; com tudo desligado os números não mudam.
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    for w,h in((844,390),):
      c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=1.5,reduced_motion='reduce',has_touch=True,is_mobile=True,service_workers='block');g=await c.new_page();g.set_default_timeout(150000);g.on('pageerror',lambda e:print('ERRO',e))
      await g.add_init_script("try{localStorage.setItem('poeira_graf','\"leve\"')}catch(e){};window.OSC=0;window.VIB=[];const c0=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){if(/liga_botoes/.test(new Error().stack))OSC++;return c0.call(this)};Navigator.prototype.vibrate=v=>{VIB.push(v);return true}");await g.goto('http://localhost:8765/poeira/index.html')
      for _ in range(60):
        await g.wait_for_timeout(2000)
        if await g.evaluate("!document.getElementById('ab')"): break
      if w<h: await g.evaluate("document.getElementById('lGira').click()");await g.wait_for_timeout(2500)
      if w>h:
        t=lambda s:g.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect(),o={bubbles:true,cancelable:true,pointerType:'touch',pointerId:5,clientX:r.x+9,clientY:r.y+9};document.querySelector(s).dispatchEvent(new PointerEvent('pointerdown',o));document.querySelector(s).dispatchEvent(new PointerEvent('pointerup',o))}",s)
        await g.touchscreen.tap(700,350);await g.wait_for_timeout(1500);await g.evaluate("iJogar.click();document.querySelectorAll('.topo button').forEach(b=>b.offsetParent&&b.click())");await g.wait_for_timeout(2500)
        await t('#lGar');await g.wait_for_timeout(300);a=await g.evaluate("[typeof Som,Som.ac?.state,OSC,VIB]");await t('#lGo');await g.wait_for_timeout(300);print('toque comum e forte',a,await g.evaluate("[OSC,VIB]"))
        await g.evaluate("localStorage.setItem('poeira_op',JSON.stringify({som:false,vib:false}))");await t('#lGar');await g.wait_for_timeout(200);print('som e vibração desligados',await g.evaluate("[OSC,VIB]"));await g.evaluate("localStorage.removeItem('poeira_op')")
      await c.close()
    await b.close()
asyncio.run(main())
