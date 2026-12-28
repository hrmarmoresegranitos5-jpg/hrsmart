# Painel (?demo): link do aplicativo na ficha do cliente (gerar, mandar, copiar, renovar, já em uso). Uso: python3 -m http.server 8765 e python3 testes/painel-link-app.py [pasta dos prints]
import asyncio, sys, os
from playwright.async_api import async_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; os.makedirs(P, exist_ok=True); ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += (not c); print('ok  ' if c else 'ERRO', n, x if not c else '')
TIPOS = [('Ateliê de costura', 'Ateliê Modelo', 'atelie', 'atelies'), ('Marmoraria', 'Marmoraria Modelo', 'marmoraria', 'marmorarias'), ('Estúdio completo', 'Estúdio Modelo', 'unhas', 'estudios')]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**({'executable_path': '/usr/bin/google-chrome'} if os.path.exists('/usr/bin/google-chrome') else {}))
        for W, H, T in ((390, 844, 'dark'), (360, 740, 'light'), (1366, 768, 'dark')):
            c = await b.new_context(viewport={'width': W, 'height': H}, color_scheme=T, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', permissions=['clipboard-read', 'clipboard-write'])
            await c.add_init_script("window.__z=[];window.open=u=>{__z.push(u);return null}"); g = await c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200]))
            async def abre():
                await g.goto('http://localhost:8765/painel/index.html?demo'); await g.wait_for_selector('#nav [data-v=apps], #lado [data-v=apps]', state='attached'); await g.wait_for_timeout(900)
            poe = lambda col, i, d: g.evaluate("async([k,i,d])=>{const {DB}=await import('/barbearia/js/'+(await(await fetch('js/painel.js')).text()).match(/db\\.js\\?v=\\d+/)[0]);await DB.set('/'+k,i,d,true);await new Promise(r=>setTimeout(r,300))}", [col, i, d])
            ler = lambda col: g.evaluate("k=>{const s=Object.keys(localStorage).find(x=>x.endsWith('root_'+k));return JSON.parse(localStorage.getItem(s)||'{}')}", col)
            async def ficha(i):
                await g.add_style_tag(content='.hrav,#hrav,[class^=hrav]{display:none!important}')
                await g.evaluate("i=>{const b=document.createElement('button');b.dataset.act='abrirCli';b.dataset.id=i;document.body.append(b);b.click();b.remove()}", i); await g.wait_for_timeout(500)
            cl = lambda s: g.evaluate("s=>{const e=document.querySelector(s);if(!e)throw Error('faltou '+s);e.click()}", s)
            await abre()
            for n, (sis, emp, tipo, col) in enumerate(TIPOS): await poe('hrsm_clientes', f't{n}', {'empresa': emp, 'nome': 'Maria Exemplo', 'whatsapp': '5574999990000', 'email': 'maria@exemplo.com', 'cidade': 'Pilão Arcado', 'sistema': sis, 'status': 'ativo', 'inicio': '2026-12', 'bid': '', 'plano': {'valor': 0, 'dia': 10, 'permuta': '', 'permutaValor': 0, 'permutaUnit': 0}, 'links': []})
            for n, (sis, emp, tipo, col) in enumerate(TIPOS):
                await ficha(f't{n}'); ok(f'{W} {tipo}: botão de gerar', await g.locator('#sheet [data-act=appGera]').count() == 1)
                if n == 0: await g.screenshot(path=f'{P}/ap-1-{W}.png')
                await cl('#sheet [data-act=appGera]'); await g.wait_for_timeout(1000)
                if n == 0: await g.screenshot(path=f'{P}/ap-2-{W}.png')
                cv = [(k, x) for k, x in (await ler('convites')).items() if x.get('empresa') == emp]; ok('um convite só, do tipo certo e com o e-mail', len(cv) == 1 and cv[0][1]['tipo'] == tipo and cv[0][1]['email'] == 'maria@exemplo.com', cv)
                if not cv: continue
                bid = cv[0][1]['bid']; ok('ficha ligada', (await ler('hrsm_clientes'))[f't{n}'].get('bid') == bid); ok('de graça', (await ler('licencas')).get(bid, {}).get('plano') == 'gratis', (await ler('licencas')).get(bid))
                await ficha(f't{n}'); ok('mostra esperando', 'esperando' in (await g.inner_text('#sheet .ap-cx')).lower()); 
                if n == 0: await g.screenshot(path=f'{P}/ap-3-{W}.png')
                await cl('#sheet .ap-cx [data-act=enviarLink]'); z = await g.evaluate('__z.at(-1)'); ok('WhatsApp dela com o convite', '5574999990000' in z and cv[0][0] in z, z[:200])
                await cl('#sheet .ap-cx [data-act=appCopia]'); await g.wait_for_timeout(150); ok('copiou o convite', cv[0][0] in await g.evaluate('navigator.clipboard.readText()'))
                await poe('convites', cv[0][0], {'validoAte': '2026-01-01'}); await ficha(f't{n}'); ok('vencido', 'venceu' in (await g.inner_text('#sheet .ap-cx')).lower())
                await cl('#sheet [data-act=appRenova]'); await g.wait_for_timeout(700); ok('renovou', (await ler('convites'))[cv[0][0]]['validoAte'] > '2026-12-27' and 'esperando' in (await g.inner_text('#sheet .ap-cx')).lower())
                await poe('convites', cv[0][0], {'usado': True}); await poe(col, bid, {'nome': emp}); await ficha(f't{n}'); tx = await g.inner_text('#sheet .ap-cx'); ok('em uso, com o link de instalar', 'em uso' in (tx).lower() and 'convite' not in tx, tx)
                if n == 0: await g.screenshot(path=f'{P}/ap-4-{W}.png')
                await cl('#sheet [data-act=appZap]'); z = await g.evaluate('__z.at(-1)'); ok('mensagem de instalar', 'instalar' in z and '5574999990000' in z, z[:200])
            ok('nada cortado', await g.evaluate("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.ap-cx *')].every(e=>e.getBoundingClientRect().right<=document.querySelector('.ap-cx').getBoundingClientRect().right+1)")); ok('sem erro de página', not er, er); await c.close()
        await b.close(); print('problemas:', ruim); sys.exit(1 if ruim else 0)
asyncio.run(main())
