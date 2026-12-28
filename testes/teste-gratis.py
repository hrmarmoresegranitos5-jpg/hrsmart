# Caminho inteiro do teste grátis nas telas de verdade, com um Firebase de mentira no lugar do Google:
# a pessoa entra sem acesso, pede; o painel libera ou não; a tela dela abre sozinha e a loja nasce.
# Uso, na raiz: python3 -m http.server 8765 e python3 testes/teste-gratis.py [pasta dos prints]
import json, re, sys, time
from playwright.sync_api import sync_playwright
U = 'http://localhost:8765/'; D = sys.argv[1] if len(sys.argv) > 1 else ''; ruim = 0
def diz(ok, *a):
    global ruim; ruim += 0 if ok else 1; print('ok  ' if ok else 'ERRO', *a)
BANCO = {'hrsm/config': {'admins': ['hr@x.com'], 'whatsapp': '5574999998888', 'nome': 'Hangel', 'pix': {}, 'diasAviso': 5}}; QUEM = {}
FS = r'''
const rpc=(o)=>{const x=new XMLHttpRequest();x.open('POST','/__banco',false);x.send(JSON.stringify(o));return JSON.parse(x.responseText)};
const cam=(...a)=>a.map(x=>typeof x==='string'?x:x&&x.p||'').filter(Boolean).join('/');
const snap=(p,d)=>({id:p.split('/').pop(),ref:{p},exists:()=>!!d,data:()=>d||undefined,metadata:{fromCache:false,hasPendingWrites:false}});
export const initializeFirestore=()=>({}),getFirestore=()=>({}),persistentLocalCache=()=>({}),persistentMultipleTabManager=()=>({}),memoryLocalCache=()=>({}),terminate=async()=>{},clearIndexedDbPersistence=async()=>{},increment=n=>({__inc:n}),where=(c,o,v)=>({c,o,v}),orderBy=()=>({}),limit=()=>({});
export const doc=(...a)=>({p:cam(...a)}),collection=(...a)=>({p:cam(...a),col:1}),query=(c,...f)=>({...c,f:f.filter(x=>x.c)});
export const getDoc=async r=>snap(r.p,rpc({g:r.p}));export const getDocFromServer=getDoc;
const lista=q=>{const o=rpc({l:q.p});let ds=Object.entries(o).map(([p,d])=>snap(p,d));for(const f of q.f||[])ds=ds.filter(d=>{const v=d.data()[f.c];return f.o==='=='?v===f.v:f.o==='>='?v>=f.v:f.o==='<='?v<=f.v:true});return{docs:ds,forEach:c=>ds.forEach(c),size:ds.length,empty:!ds.length,metadata:{fromCache:false,hasPendingWrites:false},docChanges:()=>[1]}};
export const getDocs=async q=>lista(q);
export const setDoc=async(r,d,o)=>{rpc({s:[[r.p,d,!!(o&&o.merge)]]})};export const deleteDoc=async r=>{rpc({s:[[r.p,null]]})};
export const writeBatch=()=>{const l=[];return{set:(r,d,o)=>l.push([r.p,d,!!(o&&o.merge)]),update:(r,d)=>l.push([r.p,d,true]),delete:r=>l.push([r.p,null]),commit:async()=>{rpc({s:l})}}};
export const runTransaction=async(f,g)=>{const b=writeBatch();const r=await g({get:getDoc,set:b.set,update:b.update,delete:b.delete});await b.commit();return r};
export const onSnapshot=(r,...a)=>{const cb=a.find(x=>typeof x==='function')||a[0].next;let ant=null;const f=()=>{const s=r.col?lista(r):snap(r.p,rpc({g:r.p})),k=JSON.stringify(r.col?s.docs.map(d=>[d.id,d.data()]):s.data()||null);if(k!==ant){ant=k;cb(s)}};setTimeout(f,0);const t=setInterval(f,700);return()=>clearInterval(t)};
'''
FA = r'''
const u=window.__U?{...window.__U,emailVerified:true,isAnonymous:false,photoURL:'',getIdToken:async()=>'t',providerData:[]}:null,A={currentUser:u};
export const getAuth=()=>A,initializeAuth=()=>A,onAuthStateChanged=(a,c)=>{setTimeout(()=>c(u),0);return()=>{}},getRedirectResult=async()=>null,signOut=async()=>{},setPersistence=async()=>{},reload=async()=>{},useDeviceLanguage=()=>{};
export class GoogleAuthProvider{setCustomParameters(){}addScope(){}}export class OAuthProvider extends GoogleAuthProvider{}export const EmailAuthProvider={},browserLocalPersistence={},indexedDBLocalPersistence={},browserPopupRedirectResolver={},signInAnonymously=async()=>{},signInWithPopup=async()=>{},signInWithRedirect=async()=>{},signInWithCredential=async()=>{},createUserWithEmailAndPassword=async()=>{},signInWithEmailAndPassword=async()=>{},sendEmailVerification=async()=>{},sendPasswordResetEmail=async()=>{},linkWithCredential=async()=>{},reauthenticateWithPopup=async()=>{};
'''
def rota(r):
    u = r.request.url
    if u.endswith('/__banco'):
        o = json.loads(r.request.post_data); out = {}
        if 'g' in o: out = BANCO.get(o['g'])
        elif 'l' in o: out = {k: v for k, v in BANCO.items() if k.startswith(o['l'] + '/') and '/' not in k[len(o['l']) + 1:]}
        else:
            for x in o['s']:
                if x[1] is None: BANCO.pop(x[0], None)
                else: BANCO[x[0]] = {**(BANCO.get(x[0], {}) if x[2] else {}), **x[1]}
        return r.fulfill(content_type='application/json', body=json.dumps(out))
    if 'gstatic.com/firebasejs' in u:
        return r.fulfill(content_type='text/javascript', body='export const initializeApp=()=>({}),getApp=()=>({}),getApps=()=>[];' if 'app.js' in u else FA if 'auth.js' in u else FS)
    if '/hr/pedido' in u: AVISOS.append(json.loads(r.request.post_data)['id']); return r.fulfill(json={'ok': True, 'enviados': 0 if len(AVISOS) == 1 else 1})   # o 1º aviso não sai: tem de tentar de novo
    if 'firestore.googleapis.com' in u and '/hrsm_pedidos/' in u:
        d = BANCO.get('hrsm_pedidos/' + u.split('/')[-1]); LIDAS.append(1); return r.fulfill(json={'fields': {k: {'stringValue': str(v)} for k, v in d.items()}}) if d else r.fulfill(status=404, json={})
    if 'localhost:8765' in u: return r.continue_()
    return r.abort()
AVISOS = []; LIDAS = []
AND = 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'
with sync_playwright() as p:
    b = p.chromium.launch(); vivos = []
    def abre(url, uid, mail, nome, w=390, h=844, cs='dark'):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=cs, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', device_scale_factor=2 if w < 500 else 1, **({'user_agent': AND, 'is_mobile': True, 'has_touch': True} if w < 500 else {})); c.route('**/*', rota); vivos.append(c)
        c.add_init_script('window.__U=' + json.dumps({'uid': uid, 'email': mail, 'displayName': nome})); g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)[:200])); g.on('dialog', lambda d: d.accept()); c.add_init_script("try{localStorage.setItem('hrin_nao',Date.now())}catch(e){}"); g.goto(U + url); return g
    foto = lambda g, n, **k: D and g.screenshot(path=f'{D}/tg-{n}.png', **k)
    painel = abre('painel/index.html', 'hr', 'hr@x.com', 'Hangel', 1366, 860, 'light'); painel.wait_for_timeout(4500)
    for sis, url, loja, col, seg in [('barbearia', 'barbearia/index.html', 'Barbearia Alfa', 'barbearias', '#cNome'), ('mercadinho', 'mercadinho/index.html', 'Mercado Beta', 'mercadinhos', '#fCriar'), ('padaria', 'mercadinho/index.html?app=padaria', 'Padaria Gama', 'mercadinhos', '#fCriar'), ('unhas', 'unhas/index.html', 'Estúdio Delta', 'estudios', '#aceTermos'), ('atelie', 'atelie/index.html', 'Ateliê Épsilon', 'atelies', '#aceTermos')]:
        mail = f'{sis}@x.com'; g = abre(url, 'u-' + sis, mail, 'Ana Lima'); g.wait_for_selector('.hrt form', timeout=20000); g.wait_for_timeout(4000)
        largo = g.evaluate("document.documentElement.scrollWidth>innerWidth"); diz(not largo, sis, 'tela de pedir cabe'); foto(g, sis + '-1-pedir', full_page=True)
        g.click('.hrt form button'); diz(g.locator('.hrt-e').is_visible(), sis, 'avisa campo vazio:', g.inner_text('.hrt-e'))
        g.fill('[name=loja]', loja); g.fill('[name=zap]', '(74) 99999-0001'); g.fill('[name=cidade]', 'Remanso')
        if sis == 'unhas': g.select_option('[name=ramo]', 'olhar')
        g.click('.hrt form button'); g.wait_for_selector('.hrt-l'); foto(g, sis + '-2-esperando')
        ped = next((k, v) for k, v in BANCO.items() if k.startswith('hrsm_pedidos/') and v['loja'] == loja); d = ped[1]
        diz(re.fullmatch(r'p[0-9a-f]{28}', ped[0].split('/')[1]) and d['sistema'] == sis and d['email'] == mail and d['whatsapp'] == '5574999990001', sis, 'pedido gravado'); g.wait_for_timeout(200); diz(ped[0].split('/')[1] in AVISOS, sis, 'celular da HR Smart avisado')
        if sis == 'barbearia': g.wait_for_timeout(9000); diz(AVISOS.count(ped[0].split('/')[1]) == 2, 'aviso que não saiu é mandado de novo, uma vez só', AVISOS)
        g.reload(); g.wait_for_selector('.hrt-l', timeout=15000); diz(True, sis, 'fechou e voltou: continua esperando')
        i = ped[0].split('/')[1]; painel.wait_for_selector(f'[data-act=testeLib][data-id={i}]', timeout=8000)
        if sis == 'barbearia': foto(painel, 'painel-1-pedido')
        painel.evaluate("document.querySelectorAll('#hrav,.hrav').forEach(e=>e.remove())")
        if sis == 'mercadinho':
            painel.click(f'[data-act=testeNao][data-id={i}]'); g.evaluate("document.dispatchEvent(new Event('x'))"); g.wait_for_function("document.body.innerText.includes('não foi liberado')", timeout=20000); diz('wa.me/5574999998888' in g.inner_html('.hrt'), sis, 'recusado mostra o WhatsApp da HR Smart'); foto(g, sis + '-recusado')
            painel.wait_for_timeout(900); painel.click('details:has([data-act=testeLib]) summary')
        painel.click(f'[data-act=testeLib][data-id={i}]'); painel.wait_for_selector('#tstV'); painel.click('[data-n="1"]'); painel.fill('#tstV', '59'); painel.wait_for_timeout(300)
        if sis == 'barbearia': foto(painel, 'painel-2-liberar')
        painel.click('[data-act=testeLibOk]'); painel.wait_for_selector('text=Teste liberado'); painel.click('#sheet .sh-foot [data-act=fechar]'); painel.wait_for_timeout(400)
        if sis == 'mercadinho': g.reload()
        t0 = time.time(); g.wait_for_selector(seg, timeout=25000); diz(time.time() - t0 < 12, sis, f'abriu sozinho para criar em {time.time() - t0:.1f} s'); foto(g, sis + '-3-criar')
        if sis == 'barbearia': g.click('[data-act=criarBar]')
        elif sis in ('unhas', 'atelie'):
            g.wait_for_selector('#hrin .in-x', timeout=15000); foto(g, sis + '-3b-instalar'); g.click('#hrin .in-x'); g.check('#aceTermos'); g.click('[data-a=criar]')
        else: g.click('#fCriar [type=submit]')
        g.wait_for_timeout(5500); cv = next(v for k, v in BANCO.items() if k.startswith('convites/') and v['empresa'] == loja); nova = BANCO.get(f"{col}/{cv['bid']}"); lic = BANCO.get('licencas/' + cv['bid']) or {}
        diz(nova and cv['usado'] and BANCO.get('acessos/' + mail, {}).get('bid') == cv['bid'], sis, 'loja criada:', cv['bid']); diz(lic.get('plano') == 'teste' and lic.get('testeDias') == 8 and lic.get('valorMes') == 59, sis, 'teste de 8 dias na licença')
        if sis == 'barbearia':
            g.evaluate("(()=>{const x=document.createElement('button');x.dataset.act='ir';x.dataset.v='mais';document.body.append(x);x.click();x.remove()})()"); g.wait_for_timeout(900); g.locator('[data-act=cfgDetalhes]').first.click(); g.wait_for_timeout(700); i = g.locator('.hrd [data-hrsom]'); diz(i.count() == 1, 'barbearia: Detalhes do aplicativo em Ajustes')
            if i.count(): foto(g, 'barbearia-som'); i.click(); diz(g.evaluate("localStorage.hr_som_abre") == '0', 'barbearia: desliga o som'); g.evaluate("document.querySelectorAll('#sheets .sheet-bg').forEach(x=>x.remove())")
        if sis == 'padaria': diz(nova['config'].get('segmento') == 'padaria', 'nasceu como padaria')
        if sis == 'unhas': diz(nova.get('ramo') == 'olhar', 'nasceu no ramo certo')
        diz(not g.locator('.hrt').count(), sis, 'entrou no sistema'); foto(g, sis + '-4-dentro'); diz(not g.er, sis, 'sem erro na tela', g.er[:2]); g.context.close()
    # Fim do teste: cada sistema pausa sozinho, sem depender do painel aberto; combinou, volta com os dados
    for sis, url, col in [('barbearia', 'barbearia/index.html', 'barbearias'), ('mercadinho', 'mercadinho/index.html', 'mercadinhos'), ('dono', 'mercadinho/dono/index.html', 'mercadinhos'), ('unhas', 'unhas/index.html', 'estudios')]:
        conta = 'mercadinho' if sis == 'dono' else sis; bid = BANCO['acessos/' + conta + '@x.com']['bid']; velha = dict(BANCO['licencas/' + bid]); criou = BANCO[col + '/' + bid]['criadoEm']
        BANCO[col + '/' + bid]['criadoEm'] = '2026-01-01T10:00:00.000Z'; painel_cala = BANCO['licencas/' + bid]; painel_cala['fimAvisado'] = painel_cala['testeDias']
        g = abre(url, 'u-' + conta, conta + '@x.com', 'Ana Lima'); g.wait_for_timeout(6500); tx = g.evaluate('document.body.innerText'); ok = 'teste gr' in tx.lower() and 'termin' in tx.lower() or 'pausado' in tx.lower()
        diz(ok, sis, 'pausou sozinho no fim do teste' if ok else tx[:200]); foto(g, sis + '-5-fim'); diz('wa.me/5574999998888' in g.content(), sis, 'mostra o WhatsApp da HR Smart')
        BANCO['licencas/' + bid] = {**velha, 'plano': 'mensal', 'bloqueado': False}; 
        if sis in ('barbearia', 'mercadinho'): g.wait_for_event('load', timeout=75000)   # volta sozinho
        elif sis == 'dono': g.reload()
        g.wait_for_timeout(6500); tx = g.evaluate('document.body.innerText').lower(); diz('teste grátis terminou' not in tx and 'pausado' not in tx and 'suspenso' not in tx and len(tx) > 80, sis, 'voltou depois de combinar'); diz(not g.er, sis, 'sem erro na tela', g.er[:2])
        BANCO['licencas/' + bid] = velha; BANCO[col + '/' + bid]['criadoEm'] = criou; g.context.close()
    # Instalou o aplicativo do dono antes do sistema do caixa
    g = abre('mercadinho/dono/index.html', 'u-novo', 'novo@x.com', 'Bia'); g.wait_for_selector('.hrt form', timeout=20000); g.wait_for_timeout(600); foto(g, 'dono-1-pedir'); g.fill('[name=loja]', 'Mercado Beta'); g.fill('[name=zap]', '74999990002'); g.fill('[name=cidade]', 'Remanso'); g.click('.hrt form button'); g.wait_for_selector('.hrt-l')
    i = next(k for k, v in BANCO.items() if k.startswith('hrsm_pedidos/') and v.get('email') == 'novo@x.com').split('/')[1]; cel = abre('painel/index.html', 'hr', 'hr@x.com', 'Hangel'); cel.wait_for_selector(f'[data-act=testeLib][data-id={i}]', timeout=15000); cel.wait_for_timeout(1500); diz(not cel.evaluate('document.documentElement.scrollWidth>innerWidth'), 'painel cabe no celular'); foto(cel, 'painel-cel-1')
    cel.click(f'[data-act=testeLib][data-id={i}]'); cel.wait_for_timeout(700); foto(cel, 'painel-cel-2'); cel.click('[data-act=testeLibOk]'); cel.wait_for_selector('text=Teste liberado'); g.wait_for_selector('#fCriar', timeout=25000); g.click('#fCriar [type=submit]'); g.wait_for_timeout(4500)
    diz(BANCO.get('acessos/novo@x.com', {}).get('bid') == 'mercado-beta-2' and 'mercadinhos/mercado-beta-2' in BANCO, 'dono: pediu pelo aplicativo dele e criou; nome repetido ganhou outro código'); cel.context.close(); g.context.close()
    BANCO['hrsm_pedidos/p' + '0' * 28] = {'tipo': 'teste', 'sistema': 'pedidocerto', 'bid': '', 'loja': 'Lanche Épsilon', 'nome': 'Rita', 'whatsapp': '5574999990009', 'cidade': 'Remanso', 'email': '', 'ramo': '', 'status': 'novo', 'texto': '', 'em': '2026-12-25T12:00:00Z'}
    K = 'hrsm_pedidos/p' + '0' * 28; x = f"[data-id=p{'0' * 28}]"; painel.click('[data-act=ir][data-v=inicio]') if painel.locator('#lado [data-v=inicio]').count() else None
    painel.click('[data-act=testeLib]' + x); painel.click('[data-act=testeLibOk]'); painel.wait_for_selector('text=Teste liberado'); painel.click('#sheet .sh-foot [data-act=fechar]'); painel.wait_for_timeout(1200); ate = BANCO[K]['ate']
    diz(BANCO[K]['status'] == 'liberado' and ate > '2026', 'Pedido Certo liberado até', ate); foto(painel, 'painel-3-testes', full_page=True)
    for k, f in [('mais', lambda: BANCO[K]['ate'] > ate), ('pausa', lambda: BANCO[K]['status'] == 'pausado'), ('volta', lambda: BANCO[K]['status'] == 'liberado'), ('sempre', lambda: BANCO[K]['ate'] == '')]:
        painel.click(f'[data-act=pcMuda]{x}[data-k={k}]'); painel.wait_for_timeout(1300); diz(f(), 'Pedido Certo:', k)
    diz(not painel.er, 'painel sem erro', painel.er[:2]); b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
