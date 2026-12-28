# Ateliê no modo Só fotos (?demo&so=fotos): câmera, galeria, ligar e desligar. Uso: python3 -m http.server 8765 e python3 testes/so-fotos.py [pasta dos prints]
import asyncio, sys, os, io
from PIL import Image
from playwright.async_api import async_playwright
P = sys.argv[1] if len(sys.argv) > 1 else ''; ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += (not c); print('ok  ' if c else 'ERRO', n, x if not c else '')
def jpg(n): b = io.BytesIO(); Image.effect_noise((100, 130), 60).convert('RGB').resize((900, 1200)).save(b, 'JPEG'); return {'name': n, 'mimeType': 'image/jpeg', 'buffer': b.getvalue()}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**({'executable_path': '/usr/bin/google-chrome'} if os.path.exists('/usr/bin/google-chrome') else {}))
        for W, H, T in ((390, 844, 'dark'), (360, 740, 'light'), (1366, 768, 'light')):
            print('---', W, T); c = await b.new_context(viewport={'width': W, 'height': H}, color_scheme=T, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce', device_scale_factor=2)
            g = await c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); ck = lambda s: g.locator(s).locator('visible=true').first.click(); t = lambda ms=400: g.wait_for_timeout(ms)
            async def foto(n): P and await g.screenshot(path=f'{P}/{n}-{W}.png')
            largo = lambda: g.evaluate('document.documentElement.scrollWidth-innerWidth'); menu = '#barra' if W < 900 else '#lado'
            await g.goto('http://localhost:8765/atelie/index.html?demo&quieto&so=fotos'); await g.wait_for_selector('#app:not([hidden])', timeout=30000); await t(2000); await foto('fotos')
            x = await g.inner_text('body'); ok('abre direto nas fotos', await g.locator('.v-fotos').count() == 1); ok('sem encomenda, cliente, tecido nem caixa', not any(k in x for k in ('Encomendas', 'Clientes', 'Caixa', 'Peças prontas', 'Nova encomenda')), x[:300]); ok('cabe na tela', await largo() <= 0, await largo())
            n = await g.locator('.gal button').count(); cam = '#barra [data-cam]' if W < 900 else '#ftB [data-cam]'
            for i in range(2): await g.locator(cam).set_input_files(jpg(f'{i}.jpg')); await t(1300)
            ok('duas fotos seguidas, sem pergunta', await g.locator('#folha:not([hidden])').count() == 0 and await g.locator('.gal button').count() == n + 2)
            await g.locator('.gal button').nth(3).click(); await t(700); await foto('uma-foto'); await ck('#folha footer .b'); await t(500); await ck('.gal button'); await t(700); x = await g.inner_text('#folha'); ok('foto simples', 'Mandar' in x and 'Divulgar' not in x and 'Tipo' not in x, x); await g.fill('#folha [name=legenda]', 'Vestido azul'); await ck('#folha footer .pri'); await t(700); ok('nome guardado', await g.locator('.gal img[alt="Vestido azul"]').count() == 1)
            await ck('.gal button'); await t(600); e = g.locator('[data-seg=apagaFoto]'); await e.scroll_into_view_if_needed(); r = await e.bounding_box(); await g.mouse.move(r['x'] + 60, r['y'] + 20); await g.mouse.down(); await t(1400); await g.mouse.up(); await t(600); ok('apagar segurando', await g.locator('.gal button').count() == n + 1)
            await ck('#ftB [data-a=libera]'); await t(400); await g.locator('#folha [data-gal]').set_input_files([jpg('a.jpg'), jpg('b.jpg'), jpg('c.jpg')]); await t(2500); await ck('#folha footer .pri'); await t(600); ok('três da galeria', await g.locator('.gal button').count() == n + 4)
            # mandar e baixar: sempre a original, byte por byte
            import hashlib; grande = {'name': 'IMG.JPG', 'mimeType': 'image/jpeg', 'buffer': (lambda b: (Image.effect_noise((378, 504), 70).convert('RGB').resize((3024, 4032)).save(b, 'JPEG', quality=95), b.getvalue())[1])(io.BytesIO())}; h = hashlib.sha256(grande['buffer']).hexdigest()
            await g.locator(cam).set_input_files(grande); await t(2500); await ck('.gal button'); await t(700)
            async with g.expect_download() as d: await ck('#folha [data-a=baixaFoto]')
            ok('baixar traz a original de 12 megapixels, idêntica', hashlib.sha256(open(await (await d.value).path(), 'rb').read()).hexdigest() == h)
            await g.evaluate("()=>{window.__m=[];navigator.canShare=()=>true;navigator.share=async d=>{const r=[];for(const f of d.files){const b=await crypto.subtle.digest('SHA-256',await f.arrayBuffer());r.push([f.name,[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')])}__m.push(r)}}")
            await ck('#folha [data-a=mandaFoto]'); await t(900); m = await g.evaluate('__m'); ok('mandar leva a original, idêntica', m and m[0][0][1] == h, m); await ck('#folha [data-a=quali]'); await t(400); await foto('qualidade'); await ck('#folha footer .b'); await t(500); ok('volta para a foto', await g.locator('#folha [data-a=mandaFoto]').count() == 1); await ck('#folha [data-a=fecha]'); await t(500)
            await ck('[data-a=escolhe]'); await t(300)
            for i in range(3): await g.locator('.gal button').nth(i).click(); await t(200)
            await foto('escolher'); ok('escolher cabe na tela', await largo() <= 0); await ck('[data-a=escManda]'); await t(1500); m = await g.evaluate('__m'); ok('três de uma vez, com nomes diferentes', len(m[-1]) == 3 and len({x[0] for x in m[-1]}) == 3 and h in [x[1] for x in m[-1]], m[-1]); ok('terminou, sai da escolha', await g.locator('.selb').count() == 0 and await g.locator('#folha:not([hidden])').count() == 0)
            await g.evaluate("()=>{let n=0;const s=navigator.share;navigator.share=async d=>{if(!n++)throw new DOMException('x','NotAllowedError');return s(d)}}"); await ck('.gal button'); await t(500); await ck('#folha [data-a=mandaFoto]'); await t(700); ok('demorou para buscar: pede mais um toque', 'Mandar agora' in await g.inner_text('#folha')); await ck('[data-a=levaJa]'); await t(900); ok('e manda', (await g.evaluate('__m.length')) == 3 and await g.locator('#folha:not([hidden])').count() == 0)
            await ck(f'{menu} [data-v=ajustes]'); await t(600); await foto('ajustes'); x = await g.inner_text('#tela'); ok('ajustes curto', 'Maquininha' not in x and 'Roupas prontas' not in x and 'Só fotos' in x); ok('ajustes cabe', await largo() <= 0)
            await g.locator('[data-sof]').click(); await t(700); x = await g.inner_text(menu); ok('desligou, volta o completo', 'Encomendas' in x, x); await ck(f'{menu} [data-v=hoje]'); await t(600); ok('tela Hoje com os dados', await g.locator('.kpis').count() == 1); await foto('completo')
            await g.evaluate("()=>{const b=document.createElement('button');b.dataset.a='ir';b.dataset.v='ajustes';document.body.append(b);b.click();b.remove()}"); await t(500); await g.locator('[data-sof]').click(); await t(600); await g.go_back(); await t(500); ok('ligou de novo; voltar não abre tela escondida', await g.locator('.v-fotos').count() == 1); ok('sem erro de página', not er, er); await c.close()
        await b.close(); sys.exit(1 if ruim else 0)
asyncio.run(main())
