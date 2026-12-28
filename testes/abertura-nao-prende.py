# A abertura nunca prende: login ou leitura que não responde → abre de novo sozinha; se parar outra vez, mostra botão e onde parou. E o som: toca uma vez, desliga na chave, fica quieto sem permissão.
# Uso: python3 -m http.server 8765 e python3 testes/abertura-nao-prende.py [pasta dos prints]
import sys, os
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; os.makedirs(D, exist_ok=True); U = 'http://localhost:8765/'; ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
APP = "export const initializeApp=()=>({})"
def au(preso): return "const u={uid:'u1',email:'dona@x.com',displayName:'Dona',emailVerified:true,getIdToken:async()=>'t',providerData:[]};const n=(+localStorage.n||0)+1;localStorage.n=n;export const browserLocalPersistence=1,browserPopupRedirectResolver=1,getAuth=()=>({currentUser:u}),initializeAuth=()=>({currentUser:u,b:1}),signOut=async()=>{},onAuthStateChanged=(a,cb)=>{if(%s)return;setTimeout(()=>cb(u),30)};export class GoogleAuthProvider{setCustomParameters(){}};export class OAuthProvider{};" % preso
def fs(preso): return "export const memoryLocalCache=()=>'mem',persistentLocalCache=()=>'disco',persistentMultipleTabManager=()=>0,initializeFirestore=(a,o)=>{window.__c=o.localCache;return{}},getFirestore=()=>({}),doc=(f,c,i)=>({p:c+'/'+i}),collection=()=>0,query=()=>0,where=()=>0,onSnapshot=()=>()=>{},writeBatch=()=>({}),terminate=async()=>{},clearIndexedDbPersistence=async()=>{};export const getDoc=r=>%s?new Promise(()=>{}):Promise.resolve({id:'x',exists:()=>false,data:()=>undefined,metadata:{fromCache:false}});" % preso
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    def abre(d, a, f, nuvem=True):
        c = b.new_context(viewport={'width': 390, 'height': 844}, color_scheme='dark', locale='pt-BR', service_workers='block')
        for n, x in (('app', APP), ('auth', au(a)), ('firestore', fs(f))): c.route(f'**/firebase-{n}.js', (lambda x: lambda r: r.fulfill(body=x, content_type='text/javascript', headers={'access-control-allow-origin': '*'}))(x))
        c.route('https://firestore.googleapis.com/**', lambda r: r.fulfill(status=404, json={}, headers={'access-control-allow-origin': '*'}) if nuvem else r.abort()); c.route('https://*.workers.dev/**', lambda r: r.fulfill(json={}))
        c.add_init_script("window.__som=0;const A=window.AudioContext;window.AudioContext=class extends A{constructor(){super();window.__ctx=1}createConvolver(){window.__som++;return super.createConvolver()}}")
        g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)[:200])); g.goto(U + d + '/index.html'); return g
    for d in ('atelie', 'marmoraria', 'unhas'):
        g = abre(d, "localStorage.n<2", "false"); g.wait_for_selector('.hrt form', timeout=25000); ok(f'{d}: login travou uma vez, abriu sozinho', g.locator('.ab-presa').count() == 0 and not g.er, g.er); g.context.close()
        g = abre(d, "false", "window.__c==='disco'"); g.wait_for_selector('.hrt form', timeout=25000); ok(f'{d}: leitura travou, abriu pela nuvem', not g.er, g.er); g.context.close()
        g = abre(d, "true", "false"); g.wait_for_selector('.ab-presa button', timeout=30000); ok(f'{d}: travou de vez, mostra botão e onde parou', 'login' in g.inner_text('.ab-presa'), g.inner_text('.ab-presa')); g.screenshot(path=f'{D}/presa-{d}.png'); g.context.close()
        g = abre(d, "true", "false", False); g.wait_for_selector('.ab-presa button', timeout=40000); ok(f'{d}: internet ruim, não larga a cópia do aparelho', 'internet' in g.inner_text('.ab-presa') and not g.evaluate("sessionStorage.getItem('hr_destrava')"), g.inner_text('.ab-presa')); g.context.close()
        g = abre(d, "false", "false"); g.wait_for_timeout(1800); ok(f'{d}: som tocou', g.evaluate('__som') == 1, g.evaluate('[__som,window.__ctx]')); g.reload(); g.wait_for_timeout(1500); ok('não repete ao recarregar', g.evaluate('__som') == 0)
        g.evaluate("sessionStorage.clear();localStorage.hr_som_abre='0'"); g.reload(); g.wait_for_timeout(1500); ok('desligado: silêncio', g.evaluate('__som') == 0); g.context.close()
    g = abre('atelie', "false", "false"); g.context.add_init_script("Object.defineProperty(window.AudioContext.prototype,'state',{get:()=>'suspended'})"); g.evaluate('sessionStorage.clear()'); g.reload(); g.wait_for_selector('.hrt form', timeout=15000); ok('sem permissão de som: abre igual, em silêncio', g.evaluate('__som') == 0 and not g.er, g.er)
    c = b.new_context(viewport={'width': 390, 'height': 844}, color_scheme='dark', service_workers='block'); g = c.new_page()
    for d in ('atelie', 'marmoraria'): g.goto(U + d + '/index.html?demo&quieto'); g.wait_for_timeout(3500); g.evaluate("v=>{const x=document.createElement('button');x.dataset.a='ir';x.dataset.v=v;document.body.append(x);x.click();x.remove()}", 'ajustes'); g.wait_for_timeout(700); g.locator('[data-a=ajDetalhes]').click(); g.wait_for_timeout(600); i = g.locator('[data-hrsom]'); ok(f'{d}: chave em Ajustes', i.count() == 1 and i.is_checked()); i.scroll_into_view_if_needed(); g.screenshot(path=f'{D}/som-{d}.png'); i.click(); ok('desligou neste aparelho', g.evaluate("localStorage.hr_som_abre") == '0'); g.evaluate("localStorage.removeItem('hr_som_abre')")
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
