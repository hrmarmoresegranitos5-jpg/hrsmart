# Avisos do estúdio com o servidor e o celular simulados: cartão na tela Hoje, ligar, teste, renovar ao abrir, erro, bloqueado e desligar. Servidor na raiz, porta 8765.
import asyncio, json, sys
from playwright.async_api import async_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else x)
SIM = """(perm)=>{ let p = localStorage.getItem('t_perm') || perm; window.PushManager = window.PushManager || function(){};
 const N = function(){}; Object.defineProperty(N,'permission',{get:()=>p}); N.requestPermission = async()=>{ if(p==='default'){p='granted';localStorage.setItem('t_perm',p);} return p; }; Object.defineProperty(window,'Notification',{value:N,configurable:true});
 let s=null; const novo=()=>s={endpoint:'https://push/x',toJSON:()=>({endpoint:'https://push/x',keys:{p256dh:'a',auth:'b'}}),unsubscribe:async()=>{s=null}};
 Object.defineProperty(navigator,'serviceWorker',{value:{ready:Promise.resolve({pushManager:{getSubscription:async()=>s,subscribe:async()=>novo()}}),addEventListener(){},register:async()=>({addEventListener(){}, update(){} }),getRegistration:async()=>null,controller:null},configurable:true}); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for W, H, T in ((390, 844, 'dark'), (1366, 768, 'light')):
            for perm in ('default', 'denied'):
                c = await b.new_context(viewport={'width': W, 'height': H}, color_scheme=T, locale='pt-BR', timezone_id='America/Bahia'); await c.add_init_script(f'({SIM})({json.dumps(perm)})'); g = await c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); rotas = []; est = {'cai': False}
                async def serv(r):
                    if r.request.method == 'OPTIONS': return await r.fulfill(status=200, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'})
                    rotas.append(r.request.url.split('.dev')[-1]); await r.fulfill(status=500 if est['cai'] else 200, headers={'access-control-allow-origin': '*'}, content_type='application/json', body='{"ok":true,"enviados":1}')
                async def modulo(r): t = await (await r.fetch()).text(); await r.fulfill(content_type='text/javascript', body=t.replace('real = () => !DB.demo', 'real = () => true').replace('await DB.token()', "'t'"))
                await g.route('**/hrsmart-avisos**', serv); await g.route('**/js/avisos.js*', modulo)
                async def abre():
                    await g.goto('http://localhost:8765/unhas/index.html?demo'); await g.wait_for_timeout(5500); await g.evaluate("window.HRTour?.fechar?.();document.querySelectorAll('.apr,#apr,.hrap').forEach(e=>e.remove())")
                await abre(); ct = g.locator('.av-cx'); ok(f'{W} {perm} cartão na tela Hoje', await ct.count() == 1); await g.screenshot(path=f'{P}/av-{perm}-{W}.png')
                await ct.locator('[data-a=avLiga]').click(); await g.wait_for_timeout(1200); t = await g.inner_text('#folha')
                if perm == 'denied': ok('explica como desbloquear', 'Avisos bloqueados' in t, t); await g.screenshot(path=f'{P}/av-bloq-{W}.png'); ok('sem erro', not er, er); await c.close(); continue
                ok('inscreveu e mandou teste', rotas == ['/inscrever', '/teste'] and 'Teste enviado' in t, (rotas, t)); await g.evaluate("document.querySelector('.av-aj').open=true"); await g.wait_for_timeout(300); await g.screenshot(path=f'{P}/av-teste-{W}.png'); ok('largura', await g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0)
                await g.locator('#folha [data-a=fecha]').last.click(); await g.wait_for_timeout(500); ok('cartão some', await ct.count() == 0)
                rotas.clear(); await abre(); ok('renova sozinho ao abrir', rotas == ['/inscrever'] and await ct.count() == 0, rotas)
                est['cai'] = True; await abre(); ok('avisa quando parou', 'pararam' in await ct.inner_text() if await ct.count() else False); est['cai'] = False
                await abre(); await g.evaluate("(()=>{const b=document.createElement('button');b.dataset.a='avisos';document.querySelector('main').append(b);b.click()})()"); await g.wait_for_timeout(500); ok('Ajustes mostra ligado', 'Ligados' in await g.inner_text('#folha')); await g.locator('[data-a=avDesliga]').click(); await g.wait_for_timeout(900); ok('desliga', '/sair' in rotas, rotas)
                rotas.clear(); await abre(); ok('desligado não religa sozinho', rotas == [] and await ct.count() == 1, rotas); ok('sem erro', not er, er); await c.close()
        await b.close()
asyncio.run(main()); print('problemas:', mal); sys.exit(bool(mal))
