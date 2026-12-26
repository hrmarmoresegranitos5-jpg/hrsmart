# Painel (?demo): criar o convite de um ateliê, com plano grátis, e conferir link, licença e mensagem. Uso: python3 -m http.server 8765 e python3 testes/painel-atelie.py [pasta dos prints]
import asyncio, sys, os
from playwright.async_api import async_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; ruim = 0; LOGO = sys.argv[2] if len(sys.argv) > 2 else 'kit/marca/apps/atelie-192.png'
def ok(n, c, x=''):
    global ruim; ruim += (not c); print('ok  ' if c else 'ERRO', n, x if not c else '')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**({'executable_path': '/usr/bin/google-chrome'} if os.path.exists('/usr/bin/google-chrome') else {}))
        for W, H, T in ((390, 844, 'dark'), (1366, 768, 'light')):
            c = await b.new_context(viewport={'width': W, 'height': H}, color_scheme=T, locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); await c.add_init_script("window.__z=[];window.open=u=>{__z.push(String(u));return null}")
            g = await c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); await g.goto('http://localhost:8765/painel/index.html?demo'); await g.wait_for_selector('#nav [data-v=apps], #lado [data-v=apps]', state='attached'); await g.wait_for_timeout(2500)
            ler = lambda col: g.evaluate("k=>{const s=Object.keys(localStorage).find(x=>x.endsWith('root_'+k));return JSON.parse(localStorage.getItem(s)||'{}')}", col)
            cl = lambda s: g.evaluate("s=>{const e=document.querySelector(s);if(!e)throw Error('faltou '+s);e.click()}", s)
            await g.evaluate("v=>[...document.querySelectorAll('[data-act=ir]')].find(x=>x.dataset.v===v).click()", 'apps'); await g.wait_for_timeout(400); await cl('[data-act=novoSistema]'); await g.wait_for_timeout(400); await cl('#sheet [data-act=novoLinkAtl]'); await g.wait_for_timeout(400)
            await g.fill('#sheet [data-k=empresa]', 'Ateliê da Praça'); ok('código sai do nome', await g.input_value('#sheet [data-k=bid]') == 'atelie-da-praca', await g.input_value('#sheet [data-k=bid]')); await g.fill('#sheet [data-k=whatsapp]', '74 99999 0001')
            await g.fill('#sheet [data-k=instagram]', 'https://www.instagram.com/atelie.praca?igsh=1'); await g.set_input_files('[data-atl-logo]', LOGO); await g.wait_for_selector('#atlLogo img'); ok('continua com o que já foi escrito', await g.input_value('#sheet [data-k=empresa]') == 'Ateliê da Praça')
            await g.locator('#sheet .pl label:has-text("De graça")').click()
            await g.screenshot(path=f'{P}/atl-novo-{W}.png'); await cl('#sheet [data-act=criarLinkAtl]'); await g.wait_for_timeout(700); await g.screenshot(path=f'{P}/atl-link-{W}.png')
            cv = [(k, x) for k, x in (await ler('convites')).items() if x.get('tipo') == 'atelie']; ok('um convite do tipo ateliê', len(cv) == 1 and cv[0][1]['bid'] == 'atelie-da-praca'); lk = await g.inner_text('#sheet code'); ok('link abre o convite do ateliê', '/atelie/convite.html?convite=' in lk, lk)
            m = cv[0][1]; ok('convite leva logo, cor e Instagram', m['marca']['logo'].startswith('data:image/') and m['marca']['cor'].startswith('#') and m['instagram'] == 'atelie.praca', str(m)[:200]); ok('convite cabe no banco', len(str(m)) < 500000, len(str(m)))
            l = (await ler('licencas')).get('atelie-da-praca', {}); ok('licença de graça', l.get('plano') == 'gratis' and l.get('valorMes') == 0, l); await cl('#sheet [data-act=enviarLink]'); await g.wait_for_timeout(400); z = await g.evaluate('__z'); ok('mensagem do WhatsApp com o link', z and '5574999990001' in z[-1] and 'atelie' in z[-1], z)
            ok('lista mostra Ateliê', '· Ateliê' in await g.evaluate("[...document.querySelectorAll('.lc')].find(x=>x.textContent.includes('Ateliê da Praça')).innerText"))
            ok('largura', await g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0); ok('sem erro de página', not er, er); await c.close()
        await b.close(); sys.exit(1 if ruim else 0)
asyncio.run(main())
