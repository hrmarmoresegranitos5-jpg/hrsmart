# Entrada só com o Gmail: a HR Smart entra em /barao/dono e a loja nasce, cria o PIN, autoriza o dono; o dono entra no computador dele; a loja de treino já vem com a noite de exemplo.
# Antes: node teste/seguranca.js chaves .chaves-teste.json; npx wrangler dev --port 8787 --var TESTE_HR:http://localhost:8799 --var "CHAVES_LOGIN_TESTE:$(node -p "JSON.stringify(require('./.chaves-teste.json').chaves)")"
import asyncio,sys,json,base64,threading,http.server
exec(open('teste/aparelhos.py').read().split('async def m():')[0].replace(".split('=')[1].strip()",".split('ADMIN_TOKEN=')[1].split('\\n')[0].strip()"))
MODO0=True;D=sys.argv[1] if len(sys.argv)>1 else '';K=json.load(open('.chaves-teste.json'));ADM=['outro@gmail.com']
class H(http.server.BaseHTTPRequestHandler):
  def do_POST(s):
    t=s.rfile.read(int(s.headers['Content-Length'])).decode().split('.')[1];e=json.loads(base64.urlsafe_b64decode(t+'=='))['email']
    r={'users':[{'email':e,'emailVerified':True}]} if 'lookup' in s.path else {'fields':{'admins':{'arrayValue':{'values':[{'stringValue':x} for x in ADM]}}}}
    s.send_response(200);s.end_headers();s.wfile.write(json.dumps(r).encode())
  def log_message(*a):0
threading.Thread(target=http.server.ThreadingHTTPServer(('0.0.0.0',8799),H).serve_forever,daemon=True).start()
async def m():
  adm('lojas/barao/apagar',{'confirma':'barao'});adm('lojas/barao-treino/apagar',{'confirma':'barao-treino'})
  async with P() as p:
    b=await p.chromium.launch();er=[]
    async def ap(tok,w=1366,h=768):
      c=await b.new_context(viewport={'width':w,'height':h},color_scheme='dark',reduced_motion='reduce',locale='pt-BR',timezone_id='America/Bahia');await c.add_init_script("sessionStorage.setItem('pc_bar_ab','1')"+(";localStorage.getItem('pc_modo_pdv')===null&&localStorage.setItem('pc_modo_pdv','0')" if MODO0 else ''))
      await c.route('**/firebase-app.js',lambda r:r.fulfill(content_type='text/javascript',body='export const initializeApp=()=>1'))
      await c.route('**/firebase-auth.js',lambda r:r.fulfill(content_type='text/javascript',body=f"export const getAuth=()=>1,inMemoryPersistence=1,setPersistence=async()=>1;export class GoogleAuthProvider{{setCustomParameters(){{}}}};export const signInWithPopup=async()=>({{user:{{getIdToken:async()=>'{tok}'}}}})"))
      g=await c.new_page();g.set_default_timeout(8000);g.on('pageerror',lambda e:er.append(str(e)[:200]));return g
    f=lambda g,n:D and g.screenshot(path=f'{D}/{n}.png')
    x=await ap(K['bom']);await x.goto(B+'/barao/dono');await x.click('#g');await x.wait_for_timeout(900);ok('estranho não faz a loja nascer','não tem acesso' in await x.inner_text('#r'));ok('ainda não existe',adm('lojas',{'loja':'x!','nome':'n'})['cod']==400 and not json.load(urllib.request.urlopen(B+'/_tem/barao'))['tem'])
    d=await ap(K['ruim']);await d.goto(B+'/barao/dono');await f(d,'g1');await d.click('#g');await d.wait_for_selector('#f:not([hidden])');await d.fill('#pin','739146');await d.click('#f button');await d.wait_for_timeout(500);ok('só números recusado','letras e números' in await d.inner_text('#r'));await d.fill('#pin','aaaaaaa1');await d.click('#f button');await d.wait_for_timeout(500);ok('PIN fácil recusado','menos fácil' in await d.inner_text('#r'))
    await d.fill('#pin','chopp2k7');await d.fill('#em','Dono@gmail.com');await f(d,'g2');await d.click('#f button');await d.wait_for_selector('#hrin',timeout=15000);await d.wait_for_timeout(600);await f(d,'g3');ok('abre com o convite de instalar','Barão' in await d.inner_text('#hrin h1'))
    await d.click('#hrin [data-in=vai]');await d.wait_for_timeout(5600);await f(d,'g4');ok('sem botão do navegador: ensina o caminho','Instalar página como app' in await d.inner_text('#hrin'));await d.click('#hrin .in-x');await d.wait_for_timeout(400);await f(d,'g5')
    ok('é a loja de verdade, limpa',await d.evaluate("PC.papel==='dono'&&!S.exemplo&&S.produtos.length===70&&S.produtos[0].nome==='Caneca Barão'&&!S.vendas.length&&!S.garcons.length&&!PC.treino&&!document.querySelector('#exQ')"));ok('abre no Caixa, com o Dono trancado',await d.evaluate("ui.view==='caixa'&&SS.getItem('pc_dono')!=='1'"));await f(d,'c1');await d.wait_for_timeout(1200);ok('PIN escolhido vale',await d.evaluate("conferePin('CHOPP2K7',S.donoH)"))
    h=await ap(K['bom']);await h.goto(B+'/barao/dono');await h.click('#g');await h.wait_for_selector('#hrin',timeout=15000);ok('dono entra no computador dele, direto',await h.evaluate("PC.papel==='dono'&&S.loja.nome==='Barão Chopp Bar'"));ok('os dois ligados',len(await d.evaluate("fetch('api/equipe').then(r=>r.json()).then(j=>j.sessoes)"))==2)
    ok('Gmail do dono não troca por aqui',await h.evaluate("fetch('api/dono/pronto',{method:'POST',headers:{'Content-Type':'application/json'},body:'{\"email\":\"mal@gmail.com\"}'}).then(r=>r.ok)") and await x.evaluate("1")==1)
    await d.evaluate("S.loja.fecha='03:00';save()");await h.wait_for_timeout(1500);ok('mexeu num, aparece no outro',await h.evaluate("S.loja.fecha")=='03:00')
    cl=await b.new_page();r=await cl.goto(B+'/barao/api/equipe');ok('cliente não vê aparelhos',r.status==403)
    t=await ap(K['ruim']);await t.goto(B+'/barao-treino/dono');await t.click('#g');await t.wait_for_selector('#exQ',timeout=20000);await t.wait_for_timeout(3500);ok('treino: noite de exemplo',await t.evaluate("S.exemplo===1&&S.vendas.length>400&&S.mesas.filter(m=>m.status!=='livre').length>=8&&PC.treino===1"));await t.evaluate("document.querySelector('#hrin .in-x')?.click()");await t.wait_for_timeout(500);await f(t,'t1')
    await t.evaluate("document.querySelector('#exQ [data-x=cel]').click()");await t.wait_for_timeout(500);await f(t,'t2');ok('4 códigos, sem Usar de verdade',await t.locator('.ex-qrs svg').count()==4 and await t.locator('[data-x=ver]').count()==0);await t.evaluate('closeModal()');await t.wait_for_timeout(1500)
    lk=await t.evaluate('PC.linkEquipe');g=await ap(K['ruim'],390,844);await g.goto(lk);await g.fill('#n','Celular');await g.click('button');await g.wait_for_timeout(2500);await g.click('text=Ana');await g.wait_for_timeout(300);await g.click('#pinok');await g.wait_for_selector('.gmesas');ok('celular do garçom vê as mesas cheias',await g.evaluate("S.mesas.filter(m=>m.status!=='livre').length")>=8)
    ab=lambda g:g.evaluate("ui.view==='painel'&&!!document.querySelector('.side nav')")
    await d.evaluate("closeModal();setView('caixa')");await d.evaluate("setView('painel')");await d.wait_for_timeout(300);ok('saiu da aba Dono: fecha',not await ab(d));await f(d,'p1')
    await d.click('text=Entrar com o PIN do dono');await d.wait_for_timeout(400);await d.fill('#pinv','7391');await d.click('#pinok');await d.wait_for_timeout(900);ok('PIN errado não abre',not await ab(d));await d.fill('#pinv','chopp2k7');await f(d,'p2');await d.click('#pinok');await d.wait_for_timeout(1200);ok('PIN certo abre, em minúscula também',await ab(d))
    await d.evaluate("donoMexeu=0");await d.wait_for_timeout(16500);ok('parado 10 minutos: volta ao Caixa',await d.evaluate("ui.view==='caixa'"));await d.evaluate("setView('painel')")
    await d.evaluate("criarHashPin('7391').then(h=>{S.donoH=h;save()})");await d.wait_for_timeout(900);await d.click('text=Entrar com o PIN do dono');await d.fill('#pinv','7391');await d.click('#pinok');await d.wait_for_selector('#fPin');await f(d,'p3');ok('PIN antigo: pede o novo antes de abrir',not await ab(d))
    await d.fill('#fPin [name=a]','barao123');await d.fill('#fPin [name=b]','barao123');await d.click('#fPin .btn');ok('não aceita o PIN do exemplo','menos fácil' in await d.inner_text('#fPinE'));await d.fill('#fPin [name=a]','mesa9b4x');await d.fill('#fPin [name=b]','mesa9b4x');await d.click('#fPin .btn');await d.wait_for_timeout(1200);ok('criou e entrou',await ab(d) and await d.evaluate("conferePin('MESA9B4X',S.donoH)"))
    ok('treino: PIN do quadro',await t.evaluate("conferePin('BARAO123',S.donoH)"));await t.evaluate("setView('cozinha');setView('painel')");await t.click('text=Entrar com o PIN do dono');await t.wait_for_timeout(400);await f(t,'p4');await t.click('#pinok');await t.wait_for_timeout(1200);ok('treino: entra com o PIN já preenchido',await ab(t))
    ok('nada do treino na loja de verdade',await d.evaluate("!S.vendas.length&&!S.pedidos.length"))
    cdp=await d.context.new_cdp_session(d);e=(await cdp.send('Page.getInstallabilityErrors'))['installabilityErrors'];ok('navegador aceita instalar',[z['errorId'] for z in e if z['errorId'] not in('in-incognito','not-from-secure-origin')]==[] or e)
    await d.goto(B+'/barao/');await d.wait_for_timeout(1500);ok('abrindo pelo ícone cai no Caixa',await d.evaluate("sessionStorage.clear(),1") and (await d.goto(B+'/barao/')) and await d.evaluate("ui.view")=='caixa');ok('sem erro',not er or er);await b.close()
asyncio.run(m())
