# (o navegador de teste não mostra notificação: showNotification é anotado no lugar)
# Lembrete de manutenção com a logo do estúdio: aviso flutuante (uma vez por dia, só depois das 9h) e notificação do celular pelo sw.js de verdade. Servidor na raiz, porta 8765.
import asyncio, json, sys
from playwright.async_api import async_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else x)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for W, H, T, hora in ((390, 844, 'dark', 9), (1366, 768, 'light', 10), (360, 740, 'light', 7)):
            c = await b.new_context(viewport={'width': W, 'height': H}, color_scheme=T, locale='pt-BR', timezone_id='America/Bahia'); await c.grant_permissions(['notifications'], origin='http://localhost:8765'); g = await c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:300]))
            await g.add_init_script(f"const _h=Date.prototype.getHours;Date.prototype.getHours=function(){{return Math.abs(this-Date.now())<5000?{hora}:_h.call(this)}}")
            async def troca(r):
                t = await (await r.fetch()).text(); await r.fulfill(content_type='text/javascript', body=t.replace('real = () => !DB.demo', 'real = () => true').replace('await DB.token()', "'t'").replace("if (!DB.demo && 'serviceWorker'", "if ('serviceWorker'"))
            async def nada(r): await r.fulfill(status=200, headers={'access-control-allow-origin': '*'}, body='{}')
            await g.route('**/js/avisos.js*', troca); await g.route('**/js/app.js*', troca); await g.route('**/hrsmart-avisos**', nada)
            await g.goto('http://localhost:8765/unhas/index.html?demo'); await g.wait_for_timeout(5000); await g.evaluate("window.HRTour?.fechar?.();document.querySelectorAll('.apr,#apr,.hrap').forEach(e=>e.remove());document.getElementById('hrt')?.remove()"); await g.wait_for_timeout(3500); av = g.locator('#hrav .hrav.on')
            print('==', W, T, f'{hora}h')
            if hora < 9: ok('antes das 9h não aparece', await av.count() == 0, await g.inner_text('#hrav') if await g.locator('#hrav').count() else ''); await c.close(); continue
            ok('flutuante apareceu', await av.count() == 1); t = await av.inner_text(); ok('texto', 'na hora da manutenção' in t and 'Ver mensagens' in t, t); ok('logo do estúdio, não a da HR', await g.evaluate("document.querySelector('.hrav-i.logo img')?.src.startsWith('data:image')")); ok('nome do estúdio', 'HR Smart' not in t, t); await g.screenshot(path=f'{P}/lembrete-{W}.png')
            sw = c.service_workers[0]; m = await sw.evaluate("caches.open('hr-marca-estudio').then(c=>c.match('./__marca')).then(r=>r.json())"); ok('logo guardada no aparelho', m['logo'].startswith('data:image/png') and m['nome'], str(m)[:80])
            await av.locator('text=Ver mensagens').click(); await g.wait_for_timeout(900); ok('abre a atendente', await g.locator('.on[data-v=atendente]').count() >= 1)
            manda = "async d=>{const N=self.__n=[];self.registration.showNotification=async(t,o)=>{N.push({title:t,...o})};const e=new PushEvent('push',{data:JSON.stringify(d)});let p;e.waitUntil=x=>p=x;self.dispatchEvent(e);await p;return N.map(n=>({t:n.title,b:n.body,i:n.icon.slice(0,22),a:n.actions.map(a=>a.title),s:n.badge.split('/').pop()}))}"; d = {'tipo': 'lembrete', 'titulo': 'Lembrete', 'texto': '3 clientes na hora da manutenção', 'tag': 'manut-1', 'url': './#atendente'}
            r = await sw.evaluate(manda, d); await g.wait_for_timeout(700); ok('aplicativo aberto: só o flutuante', r == [] and await av.count() == 1, r); await g.locator('.hrav-x').click(); await g.wait_for_timeout(500)
            await g.goto('about:blank'); r = await sw.evaluate(manda, d); ok('fechado: notificação com a logo dela', len(r) == 1 and r[0]['i'].startswith('data:image/png') and r[0]['a'] == ['Ver mensagens', 'Depois'] and r[0]['s'] == 'selo-mensagem.png', r)
            r = await sw.evaluate(manda, {'titulo': 'Pedido de horário novo', 'texto': 'Ana', 'tag': 'x'}); ok('os outros avisos também', any(x['t'].startswith('Pedido') and x['i'].startswith('data:image') and not x['a'] for x in r), r)
            await g.goto('http://localhost:8765/unhas/index.html?demo'); await g.wait_for_timeout(9500); ok('uma vez por dia', await av.count() == 0); ok('sem erro', not er, er); await c.close()
        await b.close()
asyncio.run(main()); print('problemas:', mal); sys.exit(bool(mal))
