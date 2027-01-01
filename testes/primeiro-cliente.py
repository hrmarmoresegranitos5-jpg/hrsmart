# Promoção de primeiro cliente da área no painel (vender) e no Sexta-feira (proposta): conta certa, liga e desliga, 2º do ramo sem promoção.
# Uso: python3 -m http.server 8765 (na raiz) e python3 testes/primeiro-cliente.py [pasta]
import sys, os, json
from datetime import date
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/pc1'; os.makedirs(D, exist_ok=True); ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:400])
h = date.today(); mes = lambda k: f'{h.year + (h.month - 1 + k) // 12}-{(h.month - 1 + k) % 12 + 1:02d}'
with sync_playwright() as p:
    b = p.chromium.launch()
    for W, H, T in ((390, 844, 'dark'), (1366, 768, 'light')):
        c = b.new_context(viewport={'width': W, 'height': H}, color_scheme=T, locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); c.add_init_script("localStorage.setItem('hr_cv_flut','[\"a\"]');window.__z=[];window.open=u=>{__z.push(String(u));return null}")
        g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto('http://localhost:8765/painel/index.html?demo'); g.wait_for_selector('#nav [data-v=apps], #lado [data-v=apps]', state='attached'); g.wait_for_timeout(2500)
        txt = lambda: g.inner_text('#sheet').replace('\xa0', ' ')
        def toca(s): g.locator(s).first.click(); g.wait_for_timeout(450)
        ler = lambda k: g.evaluate("k=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(x=>x.endsWith('root_'+k)))||'{}')", k)
        g.evaluate("[...document.querySelectorAll('[data-act=ir]')].find(x=>x.dataset.v==='vendas').click()"); g.wait_for_timeout(300); toca('[data-act=vColar]'); g.fill('#vcT', 'Bar Exemplo; bar; 74 99999-0001\nBar Segundo; bar; 74 99999-0002'); toca('[data-act=vColarOk]')
        ficha = lambda n: toca(f'.v-r:has-text("{n}")')
        ficha('Bar Exemplo'); toca('#sheet [data-act=vProposta]'); ok(f'{W}: 1º do ramo já vem marcado, com o valor da tabela', g.is_checked('#vpPr') and g.input_value('#vpI') == '249' and g.input_value('#vpM') == '119.9', txt()); ok(f'{W}: resumo na hora', 'R$ 124,50' in txt() and 'R$ 119,90' in txt(), txt()); ok(f'{W}: teste de 7 dias some com a promoção', not g.is_visible('#vpT')); g.screenshot(path=f'{D}/painel-valores-{W}.png')
        g.uncheck('#vpPr'); ok(f'{W}: desligou, volta ao normal', 'Valores normais' in txt() and g.is_visible('#vpT')); g.check('#vpPr'); toca('[data-act=vPropVer]'); t = txt(); ok(f'{W}: proposta com a promoção', all(x in t for x in ('Primeiro cliente da área', 'R$ 124,50', 'Grátis', '4º mês', 'R$ 119,90')) and '7 dias' not in t and '249' not in t, t); ok(f'{W}: não sobra para os lados', g.evaluate('document.documentElement.scrollWidth<=innerWidth')); g.screenshot(path=f'{D}/painel-proposta-{W}.png')
        toca('[data-act=vPropZap]'); from urllib.parse import unquote; z = unquote(g.evaluate('__z')[-1]).replace('\xa0', ' '); print(z) if W == 390 else 0; ok(f'{W}: texto do WhatsApp', 'primeiro cliente da área' in z and 'R$ 124,50' in z and '3 primeiros meses: grátis' in z and 'Depois: R$ 119,90' in z and 'garçom' in z, z)
        ficha('Bar Exemplo'); toca('#sheet [data-act=vFechar]'); ok(f'{W}: 1ª mensalidade 3 meses depois', g.input_value('#vfM') == mes(3), g.input_value('#vfM')); g.uncheck('#vpPr'); a = g.input_value('#vfM'); g.check('#vpPr'); ok(f'{W}: desligar volta para o mês que vem', a == mes(1) and g.input_value('#vfM') == mes(3), a); g.screenshot(path=f'{D}/painel-fechou-{W}.png'); toca('[data-act=vFecharOk]'); g.wait_for_timeout(700)
        cl = [(k, x) for k, x in ler('hrsm_clientes').items() if x['empresa'] == 'Bar Exemplo']; cob = [x for x in ler('hrsm_cobrancas').values() if cl and x['cliente'] == cl[0][0]]; ok(f'{W}: cliente com mensalidade cheia, começando no mês certo', len(cl) == 1 and cl[0][1]['inicio'] == mes(3) and cl[0][1]['plano']['valor'] == 119.9 and 'primeiro cliente' in cl[0][1]['implantacao'], cl); ok(f'{W}: só cobra a metade da implantação', len(cob) == 1 and cob[0]['valor'] == 124.5, cob); toca('#sheet .ib[data-act=fechar]')
        ficha('Bar Segundo'); toca('#sheet [data-act=vProposta]'); ok(f'{W}: 2º do ramo vem sem promoção', not g.is_checked('#vpPr') and 'já tem cliente' in txt(), txt()); ok(f'{W}: sem erro no painel', not er, er)
        # Sexta-feira
        er.clear(); g.goto('http://localhost:8765/sexta/index.html?demo'); g.wait_for_selector('#txt', timeout=15000); g.wait_for_timeout(700); g.evaluate("document.querySelector((innerWidth<900?'#nav':'#lado')+' [data-v=proposta]')?.click()"); g.wait_for_timeout(300); g.fill('#txt', 'Faz a proposta do ateliê para o Ateliê Modelo') if g.locator('#txt').is_visible() else None
        if not g.locator('#ppN').count(): g.press('#txt', 'Enter'); g.wait_for_selector('#ppN')
        g.fill('#ppN', 'Casa Aurora'); g.click('[data-act=ppRamo][data-k=bar]'); g.wait_for_timeout(300); on = g.locator('[data-pp-sw=prim]').is_checked(); r = g.inner_text('.pp-res').replace('\xa0', ' '); print('   bar na demonstração começa', on, r)
        if not on: g.locator('[data-pp-sw=prim]').evaluate('e=>e.click()'); g.wait_for_timeout(300); r = g.inner_text('.pp-res').replace('\xa0', ' ')
        ok(f'{W}: Sexta soma certo', 'R$ 124,50' in r and 'R$ 119,90' in r, r); ok(f'{W}: teste some', not g.locator('[data-pp-sw=teste]').count()); g.fill('#ppImp', '300'); ok(f'{W}: muda junto com o valor', 'R$ 150' in g.inner_text('.pp-res').replace('\xa0', ' ')); g.fill('#ppImp', '249')
        g.wait_for_timeout(1200); g.wait_for_function("!document.querySelector('[data-act=ppBaixa]').disabled", timeout=15000); g.locator('.pp-ver canvas').last.evaluate("e=>{window.__p=e.toDataURL('image/jpeg',.85)}"); import base64; open(f'{D}/sexta-pdf-{W}.jpg', 'wb').write(base64.b64decode(g.evaluate('__p').split(',')[1])); g.locator('[data-pp-sw=prim]').evaluate("e=>e.closest('.card').scrollIntoView()"); g.screenshot(path=f'{D}/sexta-{W}.png')
        g.locator('[data-pp-sw=prim]').evaluate('e=>e.click()'); g.wait_for_timeout(300); ok(f'{W}: Sexta sem a promoção', 'R$ 249' in g.inner_text('.pp-res').replace('\xa0', ' ') and g.locator('[data-pp-sw=teste]').count() == 1); ok(f'{W}: sem erro na Sexta', not er, er); c.close()
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
