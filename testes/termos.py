# Aceite dos termos (kit/termos) na barbearia: versão certa, tela, "Agora não", prova guardada, atendente não vê, sem regra não pergunta. Servidor na raiz, porta 8765. Uso: python3 testes/termos.py [pasta dos prints]
import sys, re
from playwright.sync_api import sync_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp'; B = 'http://localhost:8765/barbearia/index.html?demo'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:400])
V = re.search(r"VERSAO = '(\d+)-(\d+)-(\d+)'", open('kit/termos/termos.js').read()).groups()
ok('a versão é a data de site/termos.html', f'Atualizado em {V[2]}/{V[1]}/{V[0]}' in open('site/termos.html').read(), V)
V = '-'.join(V)
FALSO = """const S=window.__fs||={doc:null,erro:null,n:0};export const getApp=()=>({}),initializeApp=()=>({}),getFirestore=()=>({}),doc=(f,...p)=>p.join('/'),serverTimestamp=()=>({t:1});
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
    # nuvem de mentira: o que a peça faz em cada resposta do banco
    c = b.new_context(service_workers='block'); c.route('**/firebasejs/**', lambda r: r.fulfill(content_type='text/javascript', body=FALSO, headers={'Access-Control-Allow-Origin': '*'}))
    g = c.new_page(); g.goto('http://localhost:8765/site/termos.html')
    f = lambda pre, nome: g.evaluate("async([pre,n])=>{window.__fs=window.__fs||{n:0};Object.assign(window.__fs,{doc:null,erro:null,grava:null,mandou:null},pre);localStorage.clear();const m=await import('/kit/termos/termos.js?v=1');try{return {r:await m[n]({colecao:'barbearias',loja:'l1',sistema:'barbearia',user:{email:'a@x.com',nome:'Ana'}}),fs:{p:__fs.p,mandou:__fs.mandou}}}catch(e){return {erro:e.code}}}", [pre, nome])
    x = f({}, 'le'); ok('nunca aceitou: null, no lugar certo', x['r'] is None and x['fs']['p'] == 'barbearias/l1/termos/' + V, x)
    ok('regra ainda não publicada: não pergunta', f({'erro': 'permission-denied'}, 'le')['r'] == 'sem-regra'); ok('sem internet: não pergunta', f({'erro': 'unavailable'}, 'le')['r'] == 'sem-leitura')
    x = f({}, 'aceita'); ok('grava nome, e-mail, versão e hora do servidor', x['r']['em'] == 1798757000000 and x['fs']['mandou'] == {'versao': V, 'sistema': 'barbearia', 'email': 'a@x.com', 'nome': 'Ana', 'em': {'t': 1}}, x)
    ok('gravação recusada: não diz que aceitou', f({'grava': 'permission-denied'}, 'aceita').get('erro') == 'permission-denied'); ok('internet caiu: não diz que aceitou', f({'grava': 'unavailable'}, 'aceita').get('erro') == 'unavailable'); b.close()
print('problemas:', mal); sys.exit(1 if mal else 0)
