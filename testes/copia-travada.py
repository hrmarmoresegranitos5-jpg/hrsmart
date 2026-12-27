# Internet boa e cópia do aparelho travada (outro sistema da HR Smart aberto por trás no mesmo celular): o sistema abre lendo da nuvem, sem a tela "Sem conexão". Sem internet de verdade, a tela aparece.
# Uso: python3 -m http.server 8765 e python3 testes/copia-travada.py
import sys
from playwright.sync_api import sync_playwright
U = 'http://localhost:8765/'; ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
APP = "export const initializeApp=(c,n)=>{window.__gaveta=n||'';return{}}"
AU = "const u={uid:'u1',email:'dona@x.com',displayName:'Dona',emailVerified:true,getIdToken:async()=>'t',providerData:[]};export const getAuth=()=>({currentUser:u}),onAuthStateChanged=(a,cb)=>setTimeout(()=>cb(u),30),signOut=async()=>{},getRedirectResult=async()=>null;export class GoogleAuthProvider{setCustomParameters(){}};export class OAuthProvider{};"
FS = """export const memoryLocalCache=()=>'mem',persistentLocalCache=()=>'disco',persistentMultipleTabManager=()=>0,initializeFirestore=(a,o)=>{window.__copia=o.localCache;return{}},getFirestore=()=>({}),doc=(f,c,i)=>({p:c+'/'+i}),collection=(f,c)=>({c}),query=c=>c,where=()=>0,onSnapshot=()=>()=>{},writeBatch=()=>({set(){},delete(){},commit:async()=>{}}),terminate=async()=>{},clearIndexedDbPersistence=async()=>{};
export const getDoc=async r=>({id:r.p.split('/').pop(),exists:()=>false,data:()=>undefined,metadata:{fromCache:window.__copia!=='mem'}});"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for d, pre in (('atelie', 'atl'), ('marmoraria', 'marm'), ('unhas', 'unhas')):
        for caso in ('travada', 'sem internet'):
            c = b.new_context(viewport={'width': 390, 'height': 844}, locale='pt-BR', service_workers='block'); er = []
            for n, x in (('app', APP), ('auth', AU), ('firestore', FS)): c.route(f'**/firebase-{n}.js', (lambda x: lambda r: r.fulfill(body=x, content_type='text/javascript', headers={'access-control-allow-origin': '*'}))(x))
            c.route('https://firestore.googleapis.com/**', (lambda r: r.fulfill(status=404, json={}, headers={'access-control-allow-origin': '*'})) if caso == 'travada' else (lambda r: r.abort()))
            c.route('https://*.workers.dev/**', lambda r: r.fulfill(json={})); g = c.new_page(); g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(U + d + '/index.html')
            if caso == 'travada':
                try: g.wait_for_selector('.hrt form', timeout=25000); ok(f'{d}: cópia travada, abre pela nuvem', True)
                except Exception: ok(f'{d}: cópia travada, abre pela nuvem', False, g.inner_text('body'))
                ok('gaveta própria', g.evaluate('__gaveta') == d, g.evaluate('__gaveta')); ok('sem tela de conexão', g.locator('#hrsc').count() == 0)
                g.evaluate("k=>{localStorage.removeItem(k+'_gaveta');localStorage.setItem(k+'_marca',JSON.stringify({bid:'x',nome:'Loja Antiga'}))}", pre); g.reload(); g.wait_for_timeout(1500); ok('quem já usava fica na gaveta antiga', g.evaluate('__gaveta') == '')
            else:
                try: g.wait_for_selector('#hrsc', timeout=20000); ok(f'{d}: sem internet, avisa e não fica recarregando', g.evaluate("k=>!sessionStorage.getItem('hr_destrava')&&!sessionStorage.getItem(k+'_sem_copia')", pre))
                except Exception: ok(f'{d}: sem internet, avisa', False, g.inner_text('body'))
            ok('sem erro de código', not er, er); c.close()
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
