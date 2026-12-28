# O sistema consegue se guardar no aparelho (abrir sem internet e receber aviso)? Um arquivo repetido ou faltando na lista do sw.js derruba tudo em silêncio.
# Confere todos os sistemas e abre a barbearia com a internet cortada. Uso, na raiz: python3 -m http.server 8765 e python3 testes/sw-instala.py
import asyncio, os, re, sys, collections, subprocess
from playwright.async_api import async_playwright
ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
SW = [f for f in subprocess.check_output(['git', 'ls-files', '*sw.js'], text=True).split() if f.count('/') and not f.startswith(('desktop-', 'kit/', 'testes/'))]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for f in SW:
            t = open(f, encoding='utf-8').read(); l = [u for a in re.findall(r"(?:const|,) *\w+ = \[(.*?)\]", t, re.S) for u in re.findall(r"""['"]((?:\.{1,2}/)[^'"]+)['"]""", a)]
            rep = [u for u, n in collections.Counter(l).items() if n > 1]; ok(f'{f}: nada repetido na lista', not rep, rep)
            c = await b.new_context(); g = await c.new_page(); await g.goto('http://localhost:8765/AGENTS.md')
            r = await g.evaluate("""async f=>{try{const r=await navigator.serviceWorker.register('/'+f),w=r.installing||r.waiting||r.active;if(w.state!=='activated')await Promise.race([new Promise(k=>w.onstatechange=()=>['activated','redundant'].includes(w.state)&&k()),new Promise(k=>setTimeout(k,30000))]);return w.state}catch(e){return String(e)}}""", f)
            ok(f'{f}: instala', r == 'activated', r); await c.close()
        c = await b.new_context(viewport={'width': 390, 'height': 844}); g = await c.new_page(); await g.goto('http://localhost:8765/barbearia/index.html?demo', wait_until='domcontentloaded'); await g.evaluate("navigator.serviceWorker.register('sw.js').then(()=>Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(r,15000))])).then(()=>1)")
        await g.reload(wait_until='domcontentloaded'); await g.wait_for_timeout(5000); await c.set_offline(True)
        try: await g.reload(wait_until='domcontentloaded'); await g.wait_for_timeout(4000); t = await g.inner_text('body')
        except Exception as e: t = ''
        ok('barbearia abre sem internet', len(t.strip()) > 20, t); await b.close()
    print('problemas:', ruim); sys.exit(1 if ruim else 0)
asyncio.run(main())
