# A logo do cliente nos avisos: flutuante e notificação do celular (sw.js de verdade; showNotification é anotado). Servidor na raiz, porta 8765.
import asyncio, re, sys
from playwright.async_api import async_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else x)
MANDA = "async d=>{const N=[];self.registration.showNotification=async(t,o)=>{N.push({t,i:(o.icon||'').slice(0,14),b:(o.badge||'').split('/').pop(),u:o.data.url})};const e=new PushEvent('push',{data:JSON.stringify(d)});let p;e.waitUntil=x=>p=x;self.dispatchEvent(e);await p;return N}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for sis, url, push in (('barbearia', 'barbearia/index.html?demo', 1), ('mercadinho', 'mercadinho/padaria.html?loja=Padaria%20Modelo', 0), ('atelie', 'atelie/index.html?demo', 1)):
            for W, H, T in ((390, 844, 'dark'), (1366, 768, 'light')):
                c = await b.new_context(viewport={'width': W, 'height': H}, color_scheme=T, locale='pt-BR', timezone_id='America/Bahia'); g = await c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200]))
                await g.goto('http://localhost:8765/' + url); await g.wait_for_timeout(5000)
                e = g.locator('button:visible', has_text=re.compile('^\\s*(Entrar|Testar|Começar)')).first
                if sis != 'atelie': await e.click(); await g.wait_for_timeout(4500)
                if sis == 'atelie': await g.evaluate("HRAviso.marca({sistema:'atelie',nome:'Ateliê Modelo',logo:'../kit/marca/hr-icone-192.png'})")   # o ateliê de exemplo não tem logo
                await g.evaluate("HRAviso.espera=null;HRAviso.fecha();HRAviso.mostra({id:'t',tipo:'ok',titulo:'Atendemos seu pedido',texto:'O fiado agora pode ser desligado em Ajustes.',tempo:0,acoes:[{t:'Ver agora',pri:1},{t:'Entendi'}]})"); await g.wait_for_timeout(1200)
                k = f'{sis} {W}'; m = await g.evaluate("s=>caches.open('hr-marca-'+s).then(c=>c.match('./__marca')).then(r=>r&&r.json())", sis); ok(k + ' marca guardada', m and m['nome'] and m['logo'].startswith('data:image/png'), str(m)[:90])
                ok(k + ' flutuante com a logo', await g.locator('.hrav.on .hrav-i.logo img').count() == 1); await g.screenshot(path=f'{P}/marca-{sis}-{W}.png')
                if push:
                    await g.evaluate("navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>1)"); await g.wait_for_timeout(1500); r = await c.service_workers[0].evaluate(MANDA, {'titulo': 'Cliente novo', 'texto': 'Hoje às 15:00', 'tag': 'a', 'url': './#x'})
                    ok(k + ' notificação com a logo', len(r) == 1 and r[0]['i'] == 'data:image/png' and r[0]['b'] == 'selo-aviso.png' and r[0]['u'] == './#x', r)
                ok(k + ' sem erro', not er, er); await c.close()
        await b.close()
asyncio.run(main()); print('problemas:', mal); sys.exit(bool(mal))
