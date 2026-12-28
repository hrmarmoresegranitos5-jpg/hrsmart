# Detalhes do aplicativo: abertura com a marca do cliente, som e animação escolhidos em Ajustes. Uso: servidor na raiz (8765) e python3 testes/detalhes-app.py [pasta dos prints]
import sys, os, json
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/dt'; os.makedirs(D, exist_ok=True); U = 'http://localhost:8765/'; ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
ESPIA = "window.__s=[];{let v;Object.defineProperty(window,'HRSom',{configurable:true,get:()=>v,set:x=>{const a=x.abre,t=x.toca;x.abre=(m,q)=>{__s.push('abre:'+q);return a(m,q)};x.toca=(m,q)=>{__s.push('toca:'+q);return t(m,q)};v=x}})}"
LOGO = 'data:image/svg+xml,' + "%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'%3E%3Crect width='96' height='96' fill='%23222'/%3E%3Ccircle cx='48' cy='48' r='30' fill='%23d8b35c'/%3E%3C/svg%3E"
SIS = {'atelie': ('atl_marca', 'costura', 'atelie', 'forte'), 'marmoraria': ('marm_marca', 'serra', 'marmoraria', 'delicado'), 'unhas': ('unhas_marca', 'esmalte', 'unhas', 'forte'), 'barbearia': ('bb_marca', 'navalha', 'barbearia', 'delicado')}
def abre_det(g, s):
    if s == 'unhas': g.evaluate("(()=>{const x=document.createElement('button');x.dataset.a='ir';x.dataset.v='ajustes';document.body.append(x);x.click();x.remove()})()"); g.wait_for_timeout(700); g.evaluate("document.querySelector('details[data-id=detalhes] summary').click()")
    elif s == 'barbearia':
        e = g.get_by_text('Entrar e testar o sistema')
        if e.count() and e.is_visible(): e.click(); g.wait_for_timeout(1800)
        g.evaluate("document.querySelectorAll('#sheets .sheet-bg').forEach(x=>x.remove())"); g.evaluate("(()=>{const x=document.createElement('button');x.dataset.act='cfgDetalhes';document.body.append(x);x.click();x.remove()})()")
    else: g.evaluate("(()=>{const x=document.createElement('button');x.dataset.a='ajDetalhes';document.body.append(x);x.click();x.remove()})()")
    g.wait_for_timeout(700)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    def nova(u, antes='', w=390, h=844, tema='dark', espera=0, **k):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=tema, locale='pt-BR', service_workers='block', **k); c.route('**/firebase-*.js', lambda r: r.abort() if 'gstatic' in r.request.url else r.continue_()); c.add_init_script(ESPIA + antes); g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)[:200])); g.goto(U + u); g.wait_for_timeout(espera); return g
    for s, (k, som, tema_, outro) in SIS.items():
        m = lambda **x: f"localStorage.setItem('{k}',JSON.stringify({json.dumps({'bid': 'x', 'nome': 'Casa Exemplo', 'logo': LOGO, 'cor': '#d8b35c', 'amb': '#222222', **x})}));"
        g = nova(s + '/index.html', m(), espera=500); r = g.evaluate("t=>[__s.join(), !!document.querySelector('.av-tema.av-t-'+t), document.querySelectorAll('.ab-viva').length]", tema_); ok(f'{s}: a marca do cliente abre com o som e a animação do modelo', r == ['abre:' + som, True, 1], r); g.wait_for_timeout(250); g.screenshot(path=f'{D}/{s}-abre-1.png'); g.wait_for_timeout(900); g.screenshot(path=f'{D}/{s}-abre-2.png'); g.context.close()
        g = nova(s + '/index.html', m(som='seda', anim='forte'), espera=500); r = g.evaluate("[__s.join(), !!document.querySelector('.av-forte')]"); ok(f'{s}: respeita a escolha guardada', r == ['abre:seda', True], r); g.context.close()
        g = nova(s + '/index.html', m() + "localStorage.hr_anim_abre='0';", espera=500); r = g.evaluate("[__s.join(), document.querySelectorAll('.av-parada').length, document.querySelectorAll('.ab-viva canvas').length, getComputedStyle(document.querySelector('.av-parada .ab-logo')).opacity]"); ok(f'{s}: animação desligada abre parada, com som', r == ['abre:' + som, 1, 0, '1'], r); g.context.close()
        g = nova(s + '/index.html', m(som='<img onerror=alert(1)>', anim='constructor'), espera=900); ok(f'{s}: escolha estranha não quebra', g.locator('.ab-viva').count() == 1 and not [e for e in g.er if 'irebase' not in e], g.er); g.context.close()
        for tema in ('dark', 'light'):
            g = nova(s + '/index.html?demo', tema=tema, espera=4500); g.er.clear(); abre_det(g, s); ok(f'{s} {tema}: tela abre', g.locator('.hrd').is_visible()); n = g.locator('.hrd-l:visible [data-hrd-som]').count(); ok(f'{s}: o da loja e os 4 do estilo primeiro', n == 5, n); ok(f'{s}: começa no de fábrica', g.evaluate("document.querySelector('[data-hrd-som][aria-checked=true]').dataset.hrdSom") == som)
            ok(f'{s} {tema}: nada passa da largura', g.evaluate("[...document.querySelectorAll('.hrd,.hrd *')].every(x=>{const r=x.getBoundingClientRect();return !r.width||r.right<=innerWidth+1})")); g.locator('.hrd').evaluate("x=>x.scrollIntoView({block:'start'})"); g.wait_for_timeout(300); g.screenshot(path=f'{D}/{s}-detalhes-{tema}.png')
            if tema == 'light': g.context.close(); continue
            g.evaluate('__s.length=0'); g.locator('[data-hrd-mais]').click(); ok(f'{s}: os outros 4 aparecem', g.locator('.hrd-l:visible [data-hrd-som]').count() == 9); alvo = 'caixinha' if outro == 'delicado' else 'noite'; g.locator(f'[data-hrd-som={alvo}]').click(); g.wait_for_timeout(700); ok(f'{s}: tocar já faz ouvir', g.evaluate('__s.join()') == 'toca:' + alvo, g.evaluate('__s.join()')); ok(f'{s}: fica marcado', g.evaluate("[...document.querySelectorAll('[data-hrd-som][aria-checked=true]')].map(x=>x.dataset.hrdSom).join()") == alvo)
            ok(f'{s}: três animações, a da loja marcada', g.locator('[data-hrd-anim]').count() == 3 and g.locator('[data-hrd-anim=tema]').get_attribute('aria-checked') == 'true'); novo = 'delicada' if s != 'unhas' else 'forte'; g.locator(f'[data-hrd-anim={novo}]').click(); g.wait_for_timeout(500); ok(f'{s}: animação mostra a prévia', g.locator('.ab-avulsa.av-' + novo).count() == 1 and g.evaluate("__s.at(-1)") == 'toca:' + alvo, g.evaluate('__s.join()')); g.wait_for_timeout(700); g.screenshot(path=f'{D}/{s}-previa.png'); g.wait_for_timeout(3400); ok(f'{s}: a prévia sai sozinha', g.locator('.ab-avulsa').count() == 0)
            if s != 'barbearia': g.reload(); g.wait_for_timeout(4500)   # a demonstração da barbearia recomeça ao atualizar
            abre_det(g, s); r = g.evaluate("['som','anim'].map(k=>document.querySelector('[data-hrd-'+k+'][aria-checked=true]').getAttribute('data-hrd-'+k)).join()"); ok(f'{s}: fica salvo', r == alvo + ',' + novo, r); g.locator('[data-hrd-liga]').click(); g.wait_for_timeout(500); ok(f'{s}: desligar a animação mostra a logo parada', g.locator('.ab-avulsa.av-parada').count() == 1 and g.locator('.ab-avulsa canvas').count() == 0 and not g.locator('[data-hrd-anim=forte]').is_visible()); g.wait_for_timeout(2200); g.locator('[data-hrsom]').click(); g.wait_for_timeout(200); ok(f'{s}: sem som, a lista some', not g.locator(f'[data-hrd-som={som}]').is_visible()); g.locator('.hrd').evaluate("x=>x.scrollIntoView({block:'start'})"); g.screenshot(path=f'{D}/{s}-desligado.png'); ok(f'{s}: a chave desliga', g.evaluate('localStorage.hr_som_abre') == '0'); ok(f'{s}: sem erro', not g.er, g.er); g.context.close()
    g = nova('unhas/index.html?demo&ramo=olhar&marca=suellen', espera=700); ok('sobrancelhas e cílios: tema do olhar', g.locator('.av-t-olhar').count() == 1); g.screenshot(path=f'{D}/olhar.png'); g.context.close()
    # segunda leva: mercadinho, padaria, celulares e Pedido Certo (um tema por tipo de loja)
    ABRE = {'mercadinho': ("(()=>{location.hash='ajustes'})()", '#aDet'), 'celulares': ("(()=>{location.hash='ajustes'})()", '#ajDet')}
    for nome, u, cl, som in [('mercadinho', 'mercadinho/index.html?demo', 'mercadinho', 'caixa'), ('padaria', 'mercadinho/index.html?demo&tipo=padaria', 'padaria', 'forno'), ('celulares', 'celulares/index.html?demo', 'celulares', 'digital')] + [('pc-' + r, 'pedidocerto/index.html?ramo=' + r + '#v=caixa', c, z) for r, c, z in (('lanchonete', 'lanche', 'chapa'), ('pizzaria', 'pizza', 'chapa'), ('hamburgueria', 'hamburguer', 'chapa'), ('bar', 'chopp', 'chopp'), ('acaiteria', 'acai', 'cristal'), ('churrascaria', 'brasa', 'chapa'), ('padaria', 'padaria', 'forno'))]:
        g = nova(u, espera=900, tema='dark'); r = g.evaluate("c=>[__s.join(), document.querySelectorAll('.ab-viva').length, !!document.querySelector('.av-t-'+c)]", cl); ok(f'{nome}: abre com o tema e o som', r == ['abre:' + som, 1, True], r); g.screenshot(path=f'{D}/{nome}-abre.png'); g.wait_for_timeout(2900); ok(f'{nome}: a abertura sai', g.locator('.ab-viva').count() == 0)
        if nome in ('mercadinho', 'padaria', 'celulares', 'pc-lanchonete'):
            if nome[:2] == 'pc': g.evaluate("detalhesApp()")
            else:
                js, bt = ABRE['celulares' if nome == 'celulares' else 'mercadinho']
                if nome == 'celulares': g.evaluate(js)
                else:
                    e = g.locator('button:has-text("Entrar e testar")')
                    if e.count(): e.first.click(); g.wait_for_timeout(3500)
                    g.locator('[data-adm=entrar]').first.evaluate('e=>e.click()'); g.wait_for_timeout(700); g.fill('#f_pin', '1234'); g.keyboard.press('Enter'); g.wait_for_timeout(1500); g.locator('[data-pag=ajustes]').first.evaluate('e=>e.click()')
                g.wait_for_timeout(1500); g.evaluate("document.querySelector('#tour')?.remove()"); ok(f'{nome}: botão em Ajustes', g.locator(bt).count() == 1); g.evaluate("b=>document.querySelector(b)?.click()", bt)
            g.wait_for_timeout(800); g.evaluate("document.querySelector('#tour')?.remove()"); ok(f'{nome}: tela abre', g.locator('.hrd').count() == 1 and g.locator('.hrd-l:visible [data-hrd-som]').count() == 5, g.locator('.hrd-l:visible [data-hrd-som]').count()); g.screenshot(path=f'{D}/{nome}-detalhes.png')
            g.locator('[data-hrd-som]:visible').nth(2).click(); g.wait_for_timeout(900); esc = g.evaluate("document.querySelector('[data-hrd-som][aria-checked=true]').dataset.hrdSom"); ok(f'{nome}: escolheu outro', esc != som); r = g.evaluate("n=>n=='pc'?S.loja.somAb:n=='ce'?__D.cfg.somAb:Object.keys(localStorage).some(k=>(localStorage[k]||'').includes('somAb'))&&JSON.parse(localStorage.mc_marca).som", nome[:2]); ok(f'{nome}: fica salvo', r == esc, r)
        ok(f'{nome}: sem erro', not [e for e in g.er if 'irebase' not in e], g.er); g.context.close()
    for u in ('pedidocerto/index.html#cardapio', 'mercadinho/cliente.html', 'celulares/vitrine.html'):
        g = nova(u, espera=1500); ok(f'{u}: página do cliente sem som', not g.evaluate('__s.length')); g.context.close()
    import filecmp
    ok('Pedido Certo: cópia da abertura igual ao kit', all(filecmp.cmp(f'kit/abertura/{f}', f'pedidocerto/abertura/{f}', False) for f in os.listdir('pedidocerto/abertura')))
    g = nova('barbearia/agendar.html?demo', espera=2500); ok('página do cliente: sem som', g.evaluate("__s.length") == 0 and g.locator('.ab-viva').count() == 0); g.context.close()
    g = nova('marmoraria/index.html?demo', espera=1500, reduced_motion='reduce'); ok('reduzir movimento: a logo aparece parada e sem som', g.evaluate("__s.length") == 0 and not g.er, g.er); g.context.close()
    g = nova('marmoraria/index.html?demo', w=1366, h=768, espera=4500); abre_det(g, 'marmoraria'); g.screenshot(path=f'{D}/notebook.png'); b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
