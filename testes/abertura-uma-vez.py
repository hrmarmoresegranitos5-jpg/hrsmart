# A abertura do painel toca uma vez só, também quando saiu versão nova. Servidor na raiz, porta 8765.
import asyncio, re, sys
from playwright.async_api import async_playwright
ARQ = 'painel/sw.js'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else x)
async def main():
    orig = open(ARQ).read()
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(); c = await b.new_context(viewport={'width': 390, 'height': 844}, locale='pt-BR'); log = []
            await c.add_init_script("let v;Object.defineProperty(window,'HRLogo',{configurable:true,get:()=>v,set:x=>{const m=x.monta;x.monta=(...a)=>{console.log('LOGO');return m.apply(x,a)};v=x}})")
            async def abre():
                g = await c.new_page(); log.clear(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.on('console', lambda m: log.append(1) if m.text == 'LOGO' else None); await g.goto('http://localhost:8765/painel/index.html?demo'); await g.wait_for_timeout(6000); n = len(log), er, await g.evaluate("caches.keys().then(k=>k.join())"); await g.close(); return n
            ok('primeira vez', (await abre())[0] == 1); ok('dia normal', (await abre())[0] == 1)
            open(ARQ, 'w').write(re.sub(r'painel-v(\d+)', 'painel-v99999', orig, count=1)); n = await abre(); ok('com versão nova', n[0] == 1 and not n[1], n); ok('a versão antiga saiu', re.search(r'painel-v\d+', orig)[0] not in n[2], n); ok('depois dela', (await abre())[0] == 1); await b.close()
    finally: open(ARQ, 'w').write(orig)
asyncio.run(main()); print('problemas:', mal); sys.exit(bool(mal))
