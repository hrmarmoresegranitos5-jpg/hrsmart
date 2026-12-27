# Login do Google com a janelinha bloqueada, nos cinco sistemas, com um Firebase de mentira (não usa conta nem internet). Uso, na raiz: python3 testes/login-volta.py
import asyncio, sys, os, mimetypes
from playwright.async_api import async_playwright
ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += (not c); print('ok  ' if c else 'ERRO', n, x if not c else '')
APP = "const A=(globalThis.__apps=globalThis.__apps||[]);export const initializeApp=(o,n='[DEFAULT]')=>{const a={name:n||'[DEFAULT]',options:o};A.push(a);return a};export const getApps=()=>A;"
FS = "const f=()=>({});" + ''.join(f"export const {n}=f;" for n in 'initializeFirestore getFirestore persistentLocalCache persistentMultipleTabManager memoryLocalCache doc onSnapshot getDocFromServer deleteDoc'.split())
AUTH = """const L=(...a)=>{const l=JSON.parse(localStorage.log||'[]');l.push(a);localStorage.log=JSON.stringify(l)};const M=()=>localStorage.modo||'bloqueia';
export class GoogleAuthProvider{setCustomParameters(){}static credentialFromResult(r){return r.c}} export class OAuthProvider{addScope(){}}
export const getAuth=a=>({app:a.name,dom:a.options.authDomain});
export const signInWithPopup=async(a)=>{L('popup',a.app,a.dom);if(M()=='ok')return{};throw Object.assign(new Error('x'),{code:M()=='fecha'?'auth/popup-closed-by-user':'auth/popup-blocked'})};
export const signInWithRedirect=async a=>{L('vai',a.app,a.dom)};export const getRedirectResult=async a=>{L('volta',a.app,a.dom);if(M()=='trava')return new Promise(()=>{});return M()=='negou'?null:{c:'credencial'}};
export const signInWithCredential=async(a,c)=>{L('entra',a.app,c)};export const signOut=async a=>{L('sai',a.app)};export const onAuthStateChanged=()=>{};"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**({'executable_path': '/usr/bin/google-chrome'} if os.path.exists('/usr/bin/google-chrome') else {}))
        for host in ('hrsmart.app.br', 'hrmarmoresegranitos5-jpg.github.io'):
            for s in ('barbearia', 'mercadinho', 'atelie', 'unhas', 'marmoraria'):
                c = await b.new_context(service_workers='block'); g = await c.new_page(); er = []; pediu = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); base = '' if host == 'hrsmart.app.br' else '/hrsmart'
                async def serve(r):
                    u = r.request.url.split('?')[0]
                    if 'gstatic' in u: return await r.fulfill(body=APP if 'app.js' in u else AUTH if 'auth.js' in u else FS, content_type='text/javascript', headers={'access-control-allow-origin': '*'})
                    q = u.split(host)[1][len(base):].lstrip('/'); pediu.append(q)
                    if q == s + '/x': return await r.fulfill(body=f'<!doctype html><script src="firebase-config.js"></script><body>', content_type='text/html')
                    if not os.path.isfile(q): return await r.fulfill(status=404)
                    await r.fulfill(body=open(q, 'rb').read(), content_type=mimetypes.guess_type(q)[0] or 'text/plain')
                await c.route('**/*', serve); url = f'https://{host}{base}/{s}/x'
                abre = lambda: g.evaluate("async()=>{const {DB}=await import('./js/db.js?v=1');await DB.init();window.DB=DB}"); entra = lambda: g.evaluate("async()=>{try{await(DB.entrar?DB.entrar('google'):DB.login());return''}catch(e){return e.code||e.message}}")
                log = lambda: g.evaluate("JSON.parse(localStorage.log||'[]')"); zera = lambda m: g.evaluate("m=>{localStorage.log='[]';localStorage.modo=m}", m); av = lambda: g.evaluate("document.getElementById('hr-login-av')?.textContent||''")
                await g.goto(url); await abre(); n = f'{s} em {host[:12]}'
                ok(n + ': abertura normal não carrega o caminho reserva', 'kit/login/volta.js' not in pediu and await log() == [], await log())
                await zera('ok'); await entra(); ok(n + ': janelinha normal, com o nosso endereço na tela do Google', [(x[0], x[1] != 'volta', x[2]) for x in await log()] == [('popup', True, 'hr-smart-barbearia.firebaseapp.com' if base else 'hrsmart.app.br')] and 'kit/login/volta.js' not in pediu, await log())
                await zera('fecha'); ok(n + ': fechou a janelinha, nada acontece', await entra() == '' and len(await log()) == 1 and await av() == '')
                await zera('bloqueia'); r = await entra(); l = await log()
                if base: ok(n + ': bloqueada, explica o que fazer', r == '' and len(l) == 1 and 'Libere' in await av(), [r, l]); await c.close(); continue
                ok(n + ': bloqueada, vai pelo nosso endereço', l[-1] == ['vai', 'volta', 'hrsmart.app.br'], [r, l])
                await g.goto(url); await abre(); l = await log(); ok(n + ': voltou e entrou no sistema', any(x[0] == 'entra' and x[1] != 'volta' and x[2] == 'credencial' for x in l) and l[-1] == ['sai', 'volta'] and await av() == '', l)
                await zera('bloqueia'); await g.goto(url); await abre(); ok(n + ': só na volta, uma vez', await log() == [])
                await entra(); await g.evaluate("localStorage.modo='negou'"); await g.goto(url); await abre(); ok(n + ': cancelou no Google, avisa', 'não confirmou' in await av() and not any(x[0] == 'entra' for x in await log()))
                if s == 'atelie':
                    await g.evaluate("localStorage.modo='bloqueia'"); await entra(); await g.evaluate("localStorage.modo='trava'"); await g.goto(url); t = asyncio.get_event_loop().time(); await abre(); d = asyncio.get_event_loop().time() - t; ok(f'Google mudo não trava a abertura ({d:.0f} s)', 11 < d < 14 and 'não confirmou' in await av())
                ok(n + ': sem erro', not er, er); await c.close()
        await b.close(); print(f'{ruim} erro(s)' if ruim else 'Tudo certo'); sys.exit(1 if ruim else 0)
asyncio.run(main())
