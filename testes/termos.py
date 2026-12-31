# Aceite dos termos (kit/termos) na barbearia: versão certa, tela, "Agora não", prova guardada, atendente não vê, sem regra não pergunta. Servidor na raiz, porta 8765. Uso: python3 testes/termos.py [pasta dos prints]
import sys, re
from playwright.sync_api import sync_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp'; B = 'http://localhost:8765/barbearia/index.html?demo'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:400])
V = re.search(r"VERSAO = '(\d+)-(\d+)-(\d+)'", open('kit/termos/termos.js').read()).groups()
ok('a versão é a data de site/termos.html', f'Atualizado em {V[2]}/{V[1]}/{V[0]}' in open('site/termos.html').read(), V)
V = '-'.join(V)
FALSO = """const S=window.__fs||={doc:null,erro:null,n:0};export const getApp=()=>({}),initializeApp=()=>({}),getApps=()=>[{}],getFirestore=()=>({}),doc=(f,...p)=>p.join('/'),serverTimestamp=()=>({t:1});
const e=c=>Object.assign(new Error(c),{code:c});export const getDocFromServer=async p=>{S.n++;S.p=p;if(S.erro)throw e(S.erro);return{exists:()=>!!S.doc,data:()=>S.doc}};
export const setDoc=async(p,d)=>{if(S.grava)throw e(S.grava);if(S.doc)throw e('permission-denied');S.mandou=d;S.doc={...d,em:{toMillis:()=>1798757000000}}}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, w, h, tema in (('cel', 390, 844, 'dark'), ('note', 1366, 768, 'light')):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 500, is_mobile=w < 500, color_scheme=tema, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce', device_scale_factor=2 if w < 500 else 1)
        g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.add_init_script("try{sessionStorage.setItem('bb_admin','1')}catch{}")
        g.goto(B); g.locator('#login button').first.click(timeout=20000); g.wait_for_timeout(5000)
        g.evaluate("[...document.querySelectorAll('button')].find(x=>x.textContent.trim()=='Explorar')?.click()"); g.wait_for_timeout(500)
        ok(nome + ': demonstração não pergunta sozinha', not g.locator('.tm-l').count())
        # atendente
        if w > 500:
            g.evaluate("sessionStorage.removeItem('bb_admin')"); g.evaluate('window.__pedeTermos()'); g.wait_for_timeout(700); ok(nome + ': tela do atendente não pergunta', not g.locator('.tm-l').count()); g.evaluate("sessionStorage.setItem('bb_admin','1')")
        g.evaluate('window.__pedeTermos()'); g.wait_for_timeout(900); ok(nome + ': pergunta ao dono', g.locator('.tm-l').is_visible())
        ok(nome + ': nada sai da janela', g.evaluate("(()=>{const s=document.querySelector('.sheet:has(.tm-l)');return s.scrollWidth-s.clientWidth})()") <= 0)
        ok(nome + ': botões de pelo menos 44 px', all(x >= 44 for x in g.evaluate("[...document.querySelectorAll('[data-act=termosAceita],[data-act=termosDepois]')].map(x=>x.getBoundingClientRect().height)")), g.evaluate("[...document.querySelectorAll('[data-act=termosAceita],[data-act=termosDepois]')].map(x=>x.getBoundingClientRect().height)"))
        g.screenshot(path=f'{P}/termos-{nome}.png')
        g.locator('[data-act=termosDepois]').click(); g.wait_for_timeout(500); g.evaluate('window.__pedeTermos()'); g.wait_for_timeout(700); ok(nome + ': "Agora não" espera o outro dia', not g.locator('.tm-l').count())
        act = lambda n, v='': g.evaluate("([n,v])=>{const e=document.createElement('button');e.dataset.act=n;if(v)e.dataset.v=v;e.hidden=true;document.body.append(e);e.click();e.remove()}", [n, v])
        act('ir', 'mais'); g.wait_for_timeout(700); g.locator('[data-act=verTermos]').click(); g.wait_for_timeout(500); g.locator('[data-act=termosAceita]').click(); g.wait_for_timeout(900)
        l = g.locator('[data-act=verTermos]'); ok(nome + ': Ajustes mostra a data', 'Aceitos em' in l.inner_text(), l.inner_text()); l.scroll_into_view_if_needed(); g.wait_for_timeout(1800); g.screenshot(path=f'{P}/termos-ajustes-{nome}.png')
        l.click(); g.wait_for_timeout(500); ok(nome + ': aberto de novo, só mostra', not g.locator('[data-act=termosAceita]').count() and g.locator('.tm-l').count() == 1); g.screenshot(path=f'{P}/termos-aceito-{nome}.png'); ok(nome + ': sem erro', not er, er); c.close()
    # mercadinho e padaria
    for nome, tipo, w, h, tema in (('padaria-cel', 'padaria', 390, 844, 'dark'), ('mercadinho-note', '', 1366, 768, 'light')):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 500, is_mobile=w < 500, color_scheme=tema, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce', device_scale_factor=2 if w < 500 else 1)
        g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(f'http://localhost:8765/mercadinho/index.html?demo&tipo={tipo}'); g.get_by_text('Entrar e testar o sistema').click(timeout=20000); g.wait_for_timeout(10000)
        ok(nome + ': demonstração não pergunta sozinha', not g.locator('.tm-l').count())
        g.evaluate("[...document.querySelectorAll('button')].find(x=>/^(Explorar|Agora não|Pular)/.test(x.textContent.trim()))?.click()"); g.wait_for_timeout(600)
        if w > 500:
            g.evaluate('window.__pedeTermos()'); g.wait_for_timeout(700); ok(nome + ': tela do caixa não pergunta', not g.locator('.tm-l').count())
            g.evaluate("sessionStorage.setItem('mc_admin','1');sessionStorage.setItem('mc_pdv_pausa','1')")
        g.evaluate("__S.tour=null;window.__carr=__S.carrinho;__S.carrinho=[{k:1}];void window.__pedeTermos()"); g.wait_for_timeout(900); ok(nome + ': espera a venda acabar', not g.locator('.tm-l').count())
        g.evaluate("__S.carrinho=[]")
        for _ in range(24):
            if g.locator(".tm-l").count(): break
            g.wait_for_timeout(500)
        ok(nome + ': pergunta ao dono', g.locator('.tm-l').count() == 1, g.evaluate("[document.activeElement?.value,__S.tour,__S.carrinho,__S._termosVendo,sessionStorage.mc_admin,document.hidden,document.querySelector('#modais').innerText.slice(0,90)]"))
        ok(nome + ': nada sai da janela', g.evaluate("(()=>{const s=document.querySelector('.modal:has(.tm-l)');return s.scrollWidth-s.clientWidth})()") <= 0); hs = g.evaluate("['tmDepois','tmAceita'].map(i=>document.getElementById(i).getBoundingClientRect().height)"); ok(nome + ': botões de pelo menos 44 px', min(hs) >= 44, hs)
        g.screenshot(path=f'{P}/termos-{nome}.png'); g.locator('#tmDepois').click(); g.wait_for_timeout(300); g.evaluate('window.__pedeTermos()'); g.wait_for_timeout(600); ok(nome + ': "Agora não" espera o outro dia', not g.locator('.tm-l').count())
        g.evaluate("localStorage.removeItem('hr_termos_depois')"); g.evaluate('void window.__pedeTermos()'); g.wait_for_timeout(800); g.locator('#tmAceita').click(); g.wait_for_timeout(700)
        ok(nome + ': aceite guardado', g.evaluate("!!__S.termos?.em && !document.querySelector('.tm-l')")); g.evaluate('window.__pedeTermos()'); g.wait_for_timeout(500); ok(nome + ': não pergunta de novo', not g.locator('.tm-l').count()); ok(nome + ': sem erro', not er, er); c.close()
    # os que usam kit/termos/pede.js
    for nome, url, w, h, tema in (('unhas', 'unhas/index.html?demo', 390, 844, 'dark'), ('marmoraria', 'marmoraria/index.html?demo', 1366, 768, 'light'), ('atelie', 'atelie/index.html?demo', 390, 844, 'light'), ('fotos', 'fotos/index.html?demo', 390, 844, 'dark'), ('dono', 'mercadinho/dono/index.html?demo&tipo=padaria', 390, 844, 'dark')):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 500, is_mobile=w < 500, color_scheme=tema, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce', device_scale_factor=2 if w < 500 else 1)
        g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto('http://localhost:8765/' + url); g.wait_for_timeout(5000)
        if nome == 'dono': g.get_by_text('Ver com dados de exemplo').click(); g.wait_for_selector('.dono', timeout=30000)
        g.evaluate("[...document.querySelectorAll('button')].find(x=>/^(Explorar|Agora não|Pular)/.test(x.textContent.trim()))?.click()"); g.wait_for_timeout(9000)
        ok(nome + ': demonstração não pergunta sozinha', not g.locator('.tm-l').count()); g.evaluate('void window.__pedeTermos()'); g.wait_for_timeout(1200); ok(nome + ': pergunta ao dono', g.locator('.tm-l').is_visible() if g.locator('.tm-l').count() else False)
        ok(nome + ': nada sai da janela', g.evaluate("(()=>{let e=document.querySelector('.tm-l'),r=0;for(;e&&e!==document.body;e=e.parentElement)r=Math.max(r,e.scrollWidth-e.clientWidth);return r})()") <= 1); hs = g.evaluate("[...document.querySelectorAll('[data-tm]')].map(x=>x.getBoundingClientRect().height)"); ok(nome + ': botões de pelo menos 48 px', len(hs) == 2 and min(hs) >= 47.9, hs)
        g.screenshot(path=f'{P}/termos-{nome}.png'); g.locator('[data-tm=depois]').click(); g.wait_for_timeout(700); ok(nome + ': "Agora não" fecha', not g.locator('.tm-l').count()); g.evaluate('void window.__pedeTermos()'); g.wait_for_timeout(700); ok(nome + ': e espera o outro dia', not g.locator('.tm-l').count())
        g.evaluate("localStorage.removeItem('hr_termos_depois');void window.__pedeTermos()"); g.wait_for_timeout(900); g.locator('[data-tm=aceita]').click(); g.wait_for_timeout(900); ok(nome + ': aceitou e fechou', not g.locator('.tm-l').count() and g.evaluate("Object.keys(localStorage).some(k=>k.startsWith('hr_termos_')&&localStorage[k].includes('versao'))"))
        if nome == 'dono': g.locator('#dTermos').click()
        else: g.evaluate("(()=>{const e=document.createElement('button');e.dataset.a='ir';e.dataset.v='ajustes';e.hidden=true;document.querySelector('#app').append(e);e.click();e.remove()})()"); g.wait_for_timeout(700); l = g.locator('[data-a=termosHR]').first; ok(nome + ': Ajustes mostra a data', 'Aceitos em' in (l.text_content() or ''), l.text_content()); l.evaluate('e=>e.click()')
        g.wait_for_timeout(700); ok(nome + ': aberto de novo, só mostra', g.locator('.tm-ok').count() == 1 and not g.locator('[data-tm]').count()); ok(nome + ': sem erro', not er, er); c.close()
    # nuvem de mentira: o que a peça faz em cada resposta do banco
    c = b.new_context(service_workers='block'); c.route('**/firebasejs/**', lambda r: r.fulfill(content_type='text/javascript', body=FALSO, headers={'Access-Control-Allow-Origin': '*'}))
    g = c.new_page(); g.goto('http://localhost:8765/site/termos.html')
    f = lambda pre, nome: g.evaluate("async([pre,n])=>{window.__fs=window.__fs||{n:0};Object.assign(window.__fs,{doc:null,erro:null,grava:null,mandou:null},pre);localStorage.clear();const m=await import('/kit/termos/termos.js?v=3');try{return {r:await m[n]({colecao:'barbearias',loja:'l1',sistema:'barbearia',user:{email:'a@x.com',nome:'Ana'}}),fs:{p:__fs.p,mandou:__fs.mandou}}}catch(e){return {erro:e.code}}}", [pre, nome])
    x = f({}, 'le'); ok('nunca aceitou: null, no lugar certo', x['r'] is None and x['fs']['p'] == 'barbearias/l1/termos/' + V, x)
    x = g.evaluate("async()=>{Object.assign(__fs,{doc:null,erro:null,grava:null});localStorage.clear();const m=await import('/kit/termos/termos.js?v=3');await m.aceita({loja:'l2',sistema:'padaria',user:{email:'b@x.com',nome:'Bia'}});return {p:__fs.p,m:__fs.mandou}}"); ok('outros sistemas: vai para aceites, com a loja', x['p'] == 'aceites/l2_' + V and x['m']['bid'] == 'l2', x)
    ok('regra ainda não publicada: não pergunta', f({'erro': 'permission-denied'}, 'le')['r'] == 'sem-regra'); ok('sem internet: não pergunta', f({'erro': 'unavailable'}, 'le')['r'] == 'sem-leitura')
    x = f({}, 'aceita'); ok('grava nome, e-mail, versão e hora do servidor', x['r']['em'] == 1798757000000 and x['fs']['mandou'] == {'versao': V, 'sistema': 'barbearia', 'email': 'a@x.com', 'nome': 'Ana', 'em': {'t': 1}}, x)
    ok('gravação recusada: não diz que aceitou', f({'grava': 'permission-denied'}, 'aceita').get('erro') == 'permission-denied'); ok('internet caiu: não diz que aceitou', f({'grava': 'unavailable'}, 'aceita').get('erro') == 'unavailable'); b.close()
print('problemas:', mal); sys.exit(1 if mal else 0)
