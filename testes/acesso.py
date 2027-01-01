# Registro de acesso na tela: painel (motivo obrigatório, lista), o que o aparelho manda, e demonstração que não manda nada. Servidor na raiz, porta 8765. Uso: python3 testes/acesso.py [pasta dos prints]
import sys, json
from playwright.sync_api import sync_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, w, h, tema in (('cel', 390, 844, 'dark'), ('note', 1366, 768, 'light')):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 500, is_mobile=w < 500, color_scheme=tema, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce', device_scale_factor=2 if w < 500 else 1)
        g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto('http://localhost:8765/painel/index.html?demo'); g.wait_for_timeout(5000)
        act = lambda n, d={}: g.evaluate("([n,d])=>{const e=document.createElement('button');e.dataset.act=n;Object.assign(e.dataset,d);e.hidden=true;document.body.append(e);e.click();e.remove()}", [n, d])
        if g.get_by_text('Entrar', exact=False).count() and not g.locator('#view').inner_text().strip(): g.get_by_text('Entrar', exact=False).first.click(); g.wait_for_timeout(2500)
        act('ir', {'v': 'clientes'}); g.wait_for_timeout(700); n = g.locator('[data-act=abrirCli]').count(); achou = False
        for i in range(n):
            g.locator('[data-act=abrirCli]').nth(i).evaluate('e=>e.click()'); g.wait_for_timeout(500)
            if g.locator('[data-act=acVer]').count(): achou = True; break
            act('fechar'); g.wait_for_timeout(400)
        ok(nome + ': botão na ficha do cliente', achou, n); g.locator('[data-act=acVer]').first.click(); g.wait_for_timeout(600); g.screenshot(path=f'{P}/acesso-motivo-{nome}.png')
        g.locator('[data-act=acBusca]').click(); g.wait_for_timeout(300); ok(nome + ': sem motivo não busca', not g.locator('.ac').count())
        g.select_option('#acM', 'justica'); g.locator('[data-act=acBusca]').click(); g.wait_for_timeout(300); ok(nome + ': Justiça pede o processo', not g.locator('.ac').count())
        g.select_option('#acM', 'conferencia'); g.locator('[data-act=acBusca]').click(); g.wait_for_timeout(700); ok(nome + ': mostra os acessos', g.locator('.ac').count() == 5, g.locator('.ac').count())
        ok(nome + ': nada sai da janela', g.evaluate("(()=>{const s=document.querySelector('#sheet .sh');return s.scrollWidth-s.clientWidth})()") <= 1); g.wait_for_timeout(3500); g.screenshot(path=f'{P}/acesso-lista-{nome}.png'); act('fechar'); g.wait_for_timeout(400)
        g.evaluate("([n])=>{const e=document.createElement('button');e.dataset.act='acVer';Object.assign(e.dataset,{bid:'barao',nome:'Bar Modelo',pc:'1'});e.hidden=true;document.body.append(e);e.click();e.remove()}", ['x']); g.wait_for_timeout(500); g.screenshot(path=f'{P}/acesso-pc-motivo-{nome}.png')
        g.fill('#acL', 'x y'); g.select_option('#acM', 'dono'); g.locator('[data-act=acBusca]').click(); g.wait_for_timeout(300); ok(nome + ': Pedido Certo confere o endereço da loja', not g.locator('.ac').count())
        g.fill('#acL', 'https://hrsmart.app.br/Barao/'); g.locator('[data-act=acBusca]').click(); g.wait_for_timeout(600); ok(nome + ': e mostra os aparelhos', 'Celular da Ana' in g.inner_text('#sheet'), g.inner_text('#sheet')[:200]); g.wait_for_timeout(3500); g.screenshot(path=f'{P}/acesso-pc-lista-{nome}.png')
        ok(nome + ': sem erro', not er, er); c.close()
    # cada sistema aberto de verdade (fora da demonstração), já logado, com um Firebase de mentira: o aviso sai com o nome certo
    FF = """const D=__DADOS__,cam=x=>x.join('/'),sn=p=>{const d=D[p];return{exists:()=>!!d,data:()=>d,id:p.split('/').pop(),metadata:{fromCache:false}}},ls=()=>({docs:[],empty:true,size:0,forEach(){},metadata:{fromCache:false},docChanges:()=>[1]});
export const getApp=()=>({}),getApps=()=>[{}],initializeApp=()=>({}),initializeFirestore=()=>({}),getFirestore=()=>({}),memoryLocalCache=()=>0,persistentLocalCache=()=>0,persistentMultipleTabManager=()=>0,serverTimestamp=()=>0,increment=()=>0,deleteField=()=>0;
export const doc=(f,...p)=>({p:cam(p)}),collection=(f,...p)=>({c:cam(p)}),query=c=>c,where=()=>0,orderBy=()=>0,limit=()=>0,getDoc=async r=>sn(r.p),getDocFromServer=getDoc,getDocs=async()=>ls(),getDocsFromServer=getDocs,setDoc=async()=>{},updateDoc=setDoc,deleteDoc=setDoc,terminate=setDoc,waitForPendingWrites=setDoc,clearIndexedDbPersistence=setDoc,runTransaction=async()=>{},writeBatch=()=>({set(){},update(){},delete(){},commit:async()=>{}});
export const onSnapshot=(r,...a)=>{const f=a.find(x=>typeof x==='function');setTimeout(()=>f(r.p?sn(r.p):ls()),30);return()=>{}};
const u={uid:'u1',email:'dono@x.com',emailVerified:true,displayName:'Ana',providerData:[],getIdToken:async()=>'TOK'};export const browserLocalPersistence=0,browserPopupRedirectResolver=0,initializeAuth=()=>({currentUser:u}),getAuth=()=>({currentUser:u}),onAuthStateChanged=(a,cb)=>{setTimeout(()=>cb(u),30);return()=>{}},signOut=async()=>{};export class GoogleAuthProvider{setCustomParameters(){}};export class OAuthProvider{};"""
    for url, col, sis, extra in (('barbearia/index.html', 'barbearias', 'barbearia', {}), ('mercadinho/index.html', 'mercadinhos', 'mercadinho', {}), ('mercadinho/index.html', 'mercadinhos', 'padaria', {'config': {'segmento': 'padaria'}}), ('mercadinho/dono/index.html', 'mercadinhos', 'padaria', {'config': {'segmento': 'padaria'}}), ('unhas/index.html', 'estudios', 'unhas', {'ramo': 'unhas', 'modulos': {}, 'fidelidade': {'meta': 10}}), ('marmoraria/index.html', 'marmorarias', 'marmoraria', {}), ('atelie/index.html', 'atelies', 'atelie', {}), ('fotos/index.html', 'atelies', 'fotos', {'soFotos': True})):
        dados = json.dumps({'acessos/dono@x.com': {'bid': 'l1', 'papel': 'dono', 'nome': 'Ana'}, col + '/l1': {'nome': 'Loja Teste', 'criadoEm': '2026-12-01T10:00:00.000Z', **extra}}); c = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, service_workers='block', locale='pt-BR'); ped = []
        c.route('**/firebasejs/**', (lambda d: lambda r: r.fulfill(content_type='text/javascript', body=FF.replace('__DADOS__', d), headers={'Access-Control-Allow-Origin': '*'}))(dados)); c.route('https://hrsmart-acesso.giliardhangel18.workers.dev/**', (lambda l: lambda r: (l.append((r.request.method, r.request.post_data, r.request.headers.get('authorization'))), r.fulfill(status=200, body='{"ok":true}', headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}))[-1])(ped))
        g = c.new_page(); g.goto('http://localhost:8765/' + url); g.wait_for_timeout(9000); pp = [x for x in ped if x[0] == 'POST']
        ok(f'{url} logado: avisa como {sis}', len(pp) == 1 and json.loads(pp[0][1]) == {'sistema': sis} and pp[0][2] == 'Bearer TOK', (pp, g.inner_text('body')[:150])); c.close()
    for url in ('mercadinho/index.html?demo&tipo=padaria', 'unhas/index.html?demo', 'marmoraria/index.html?demo', 'atelie/index.html?demo', 'fotos/index.html?demo'):
        c = b.new_context(service_workers='block'); ped = []; c.on('request', (lambda l: lambda r: l.append(r.url) if 'hrsmart-acesso' in r.url else None)(ped)); g = c.new_page(); g.goto('http://localhost:8765/' + url); g.wait_for_timeout(1500)
        if 'mercadinho' in url: g.get_by_text('Entrar e testar o sistema').click()
        g.wait_for_timeout(5500); ok(url + ': demonstração não manda', not ped, ped); c.close()
    c = b.new_context(service_workers='block'); ped = []
    def rec(r): ped.append((r.request.method, r.request.post_data, r.request.headers.get('authorization'))); r.fulfill(status=200, body='{"ok":true}', headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'})
    c.route('https://hrsmart-acesso.giliardhangel18.workers.dev/**', rec); g = c.new_page(); g.goto('http://localhost:8765/barbearia/index.html?demo'); g.locator('#login button').first.click(timeout=20000); g.wait_for_timeout(9000); ok('demonstração não manda nada', not ped, ped)
    g.goto('http://localhost:8765/site/termos.html'); g.evaluate("import('/kit/acesso/acesso.js?v=1').then(m=>{m.registraAcesso({sistema:'barbearia',token:async()=>'TOK'});m.registraAcesso({sistema:'barbearia',token:async()=>'TOK'})})"); g.wait_for_timeout(5000); g.evaluate("document.dispatchEvent(new Event('visibilitychange'));dispatchEvent(new Event('online'))"); g.wait_for_timeout(800)
    pp = [x for x in ped if x[0] == 'POST']; ok('manda uma vez, só o nome do sistema e o login', len(pp) == 1 and json.loads(pp[0][1]) == {'sistema': 'barbearia'} and pp[0][2] == 'Bearer TOK', pp); b.close()
print('problemas:', mal); sys.exit(1 if mal else 0)
