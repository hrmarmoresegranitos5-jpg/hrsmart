# Convite aberto no celular, em ateliê, marmoraria e estúdio: nome da cliente na tela de instalar, convite que não se perde no aplicativo (Android e iPhone) e ícone do iPhone que abre sem internet.
# Uso: python3 -m http.server 8765 e python3 testes/convite-instala.py [pasta dos prints]
import sys, os, json
from urllib.parse import quote
from playwright.sync_api import sync_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; os.makedirs(P, exist_ok=True); U = 'http://localhost:8765/'; ruim = 0
AND = 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'; IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
APP = "const mm=window.matchMedia.bind(window);window.matchMedia=q=>/standalone/.test(q)?{matches:true,media:q,addEventListener(){},addListener(){}}:mm(q);"
AU = "export const getAuth=()=>({currentUser:null}),initializeAuth=getAuth,onAuthStateChanged=(a,cb)=>setTimeout(()=>cb(null),30),signOut=async()=>{},setPersistence=async()=>{};export class GoogleAuthProvider{setCustomParameters(){}};export class OAuthProvider{};export const indexedDBLocalPersistence=0,browserLocalPersistence=0,browserPopupRedirectResolver=0,getRedirectResult=async()=>null;"
CONTRASTE = r"""()=>{const l=e=>{const m=(getComputedStyle(e).backgroundColor.match(/[\d.]+/g)||[]).map(Number);if(m.length<3||m[3]===0)return null;return m.slice(0,3).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((t,v,i)=>t+v*[.2126,.7152,.0722][i],0)};const b=l(document.querySelector('#hrin .in-g'));let e=document.querySelector('#hrin .in-g').parentElement,f=null;while(e&&f===null){f=l(e);e=e.parentElement}f=f??0;return b===null?0:(Math.max(b,f)+.05)/(Math.min(b,f)+.05)}"""
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
def fb(c):
    c.route('**/firebase-app.js', lambda r: r.fulfill(body='export const initializeApp=()=>({})', content_type='text/javascript', headers={'access-control-allow-origin': '*'}))
    c.route('**/firebase-auth.js', lambda r: r.fulfill(body=AU, content_type='text/javascript', headers={'access-control-allow-origin': '*'}))
    c.route('**/firebase-firestore.js', lambda r: r.fulfill(body='export const initializeFirestore=()=>({}),getFirestore=()=>({}),persistentLocalCache=()=>0,persistentMultipleTabManager=()=>0,persistentSingleTabManager=()=>0;', content_type='text/javascript', headers={'access-control-allow-origin': '*'}))
with sync_playwright() as p:
    b = p.chromium.launch()
    for pasta, pre, nome in (('atelie', 'atl', 'Ateliê da Praça & Cia'), ('marmoraria', 'marm', 'Pedra Forte'), ('unhas', 'unhas', 'Estúdio Aurora')):
        q = f'?convite=abc123' + ('&e=estudio-aurora' if pasta == 'unhas' else '') + '&n=' + quote(nome)
        for ap, ua in (('android', AND), ('iphone', IOS)):
            c = b.new_context(viewport={'width': 390, 'height': 844}, user_agent=ua, is_mobile=True, has_touch=True, color_scheme='dark', locale='pt-BR', service_workers='block'); fb(c); er = []
            g = c.new_page(); g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(U + pasta + '/convite.html' + q); g.wait_for_selector('#hrin', timeout=15000); g.wait_for_timeout(1500); g.screenshot(path=f'{P}/in-{pasta}-{ap}.png')
            ok(f'{pasta} {ap}: nome da cliente', g.inner_text('#hrin h1') == nome, g.inner_text('#hrin h1')); m = g.evaluate("fetch(document.querySelector('link[rel=manifest]').href).then(r=>r.json())")
            if ap == 'android':
                ok('legenda e foto no lugar', g.locator('.in-fotos figure').count() >= 3 or pasta == 'unhas', ''); ok('Android abre pelo início do sistema', m.get('start_url'), m)
                ct = g.evaluate(CONTRASTE); ok('botão Instalar se destaca do fundo', ct >= 3, ct)
                url = U + pasta + '/index.html'
            else: ok('iPhone: ícone guarda o endereço do convite', 'start_url' not in m and 'convite=abc123' in g.url, (m, g.url)); ok('iPhone: nome embaixo do ícone', g.evaluate("[...document.querySelectorAll('meta[name=apple-mobile-web-app-title]')].at(-1).content") == nome[:24]); url = g.url
            st = g.evaluate('JSON.stringify(localStorage)'); c.close()
            c = b.new_context(viewport={'width': 390, 'height': 844}, user_agent=ua, is_mobile=True, has_touch=True, color_scheme='dark', locale='pt-BR', service_workers='block'); fb(c); c.add_init_script(APP + ("if(!sessionStorage.x){sessionStorage.x=1;Object.entries(%s).forEach(([k,v])=>localStorage.setItem(k,v))}" % st if ap == 'android' else ''))  # no iPhone o aplicativo começa vazio
            g = c.new_page(); g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(url); g.wait_for_selector('#loginCard [data-en=google]', timeout=15000); g.wait_for_timeout(1800); g.screenshot(path=f'{P}/app-{pasta}-{ap}.png')
            ok('aplicativo abre no convite, não no teste grátis', g.get_attribute('#loginCard', 'data-t') == 'criar' and 'convite=abc123' in g.url and 'n=' in g.url, g.url); ok('sem instalar de novo', g.locator('#hrin').count() == 0)
            if ap == 'android': g.evaluate("k=>{const o=JSON.parse(localStorage[k]);o.em=Date.now()-30*864e5;localStorage[k]=JSON.stringify(o)}", pre + '_conv'); g.goto(url); g.wait_for_selector('#loginCard [data-en=google]', timeout=15000); ok('30 dias depois ainda vale', 'convite=abc123' in g.url, g.url)
            g.evaluate("k=>{localStorage.setItem(k+'_usado','abc123');localStorage.removeItem(k+'_conv')}", pre); g.goto(url); g.wait_for_selector('#loginCard [data-en=google]', timeout=15000); ok('convite usado: abre em Entrar', g.get_attribute('#loginCard', 'data-t') == 'entrar'); ok('sem erro de código', not er, er); c.close()
        # ícone do iPhone (endereço com o convite) sem internet: abre pela cópia do aparelho, e o convite não fica guardado
        c = b.new_context(viewport={'width': 390, 'height': 844}, user_agent=IOS, is_mobile=True, locale='pt-BR'); g = c.new_page(); g.goto(U + pasta + '/index.html' + q); g.evaluate('navigator.serviceWorker.ready'); g.wait_for_timeout(3500); g.reload(); g.wait_for_timeout(1500); g.context.set_offline(True)
        try: g.goto(U + pasta + '/index.html' + q); ok(f'{pasta}: ícone do iPhone abre sem internet', g.locator('#abertura,#loginCard').count() > 0)
        except Exception as x: ok(f'{pasta}: ícone do iPhone abre sem internet', False, x)
        ok('convite não fica guardado', not g.evaluate("caches.keys().then(async k=>{for(const n of k)for(const r of await(await caches.open(n)).keys())if(/convite=/.test(r.url))return r.url;return ''})")); c.close()
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
