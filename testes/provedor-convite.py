# Provedor: convite de um uso, tela de instalar, limite de aparelhos por pessoa, troca, desconectar à distância e aviso ao dono.
# Uso: WRANGLER=/caminho/wrangler python3 testes/provedor-convite.py [pasta dos prints]
import sys,os,http.server,threading,functools,subprocess,time,json,shutil,tempfile,urllib.request
from playwright.sync_api import sync_playwright
RZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PR=sys.argv[1] if len(sys.argv)>1 else None;W='http://127.0.0.1:8799'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        if s.path.split('?')[0]=='/provedor/sistema/':   # a política de segurança só libera o servidor de verdade: troca pelo de teste
            t=open(RZ+'/provedor/sistema/index.html').read().replace("connect-src 'self'","connect-src 'self' "+W+' '+W.replace('http','ws')).encode();s.send_response(200);s.send_header('content-type','text/html; charset=utf-8');s.send_header('content-length',str(len(t)));s.end_headers();s.wfile.write(t);return
        super().do_GET()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=RZ));threading.Thread(target=srv.serve_forever,daemon=True).start();O=f'http://127.0.0.1:{srv.server_port}';U=O+'/provedor/sistema/'
tmp=tempfile.mkdtemp();wr=subprocess.Popen([os.environ.get('WRANGLER','wrangler'),'dev','--port','8799','--inspector-port','9339','--persist-to',tmp,'--var','ORIGENS:'+O,'--var','TESTE_LOGIN:sim'],cwd=RZ+'/provedor-worker',stdout=open('/tmp/prov-c.log','w'),stderr=subprocess.STDOUT)
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def post(u,d):
    try:r=op.open(urllib.request.Request(W+u,json.dumps(d).encode(),{'content-type':'application/json','origin':O}));return r.status,json.loads(r.read())
    except urllib.error.HTTPError as e:return e.code,json.loads(e.read() or b'{}')
for _ in range(80):
    try:op.open(W+'/',timeout=2);break
    except urllib.error.HTTPError:break
    except Exception:time.sleep(.5)
er=[]
def ok(c,t,x=''):print('ok ' if c else 'ERRO',t,'' if c else str(x)[:300],flush=True);er.append(t) if not c else None
IP='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';AN='Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36';WI='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36 Edg/140.0'
HR='teste:hr@teste.com'
try:
  with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def ap(mail,ua=WI,rota='',inst=0,escuro=0):
        m=ua!=WI;c=b.new_context(user_agent=ua,viewport={'width':390,'height':844} if m else {'width':1366,'height':768},is_mobile=m,has_touch=m,locale='pt-BR',timezone_id='America/Bahia',service_workers='block',color_scheme='dark' if escuro else 'light')
        c.route('**/hrsmart-avisos*/**',lambda r:r.fulfill(status=200,body='{}'));c.add_init_script(f"window.PROV_TESTE={{srv:'{W}',token:'teste:{mail}',instala:{inst}}}");p=c.new_page();p.on('pageerror',lambda e:er.append(mail+': '+str(e)[:200]));p.on('console',lambda m:er.append('CSP: '+m.text[:200]) if 'Content Security' in m.text else None);p.goto(U+rota);return p
    def espera(p,js,t=10000):
        t0=time.time()
        while time.time()-t0<t/1000:
            try:
                if p.evaluate('()=>!!('+js+')'):return True
            except Exception:pass
            p.wait_for_timeout(60)
        return False
    def foto(p,n):
        if PR:p.wait_for_timeout(700);p.screenshot(path=f'{PR}/{n}.png')
    tem=lambda p,t:espera(p,f"document.body.innerText.includes({json.dumps(t)})");dentro=lambda p:espera(p,"window.PROV&&PROVR_BASE.no()&&!document.querySelector('#en')",15000)
    # painel cria o convite, com logo
    h=ap('hr@teste.com',AN,'?hr');h.wait_for_selector('[data-hrf]');h.fill('[name=nome]','Net do Povo');h.fill('[name=dono]','Rita Alves');h.fill('[name=zap]','74 99999-0001');h.set_input_files('[name=logo]',RZ+'/provedor/img/cactusnet.png');foto(h,'c0-novo');h.click('[data-hrf] .b.p');ok(tem(h,'Convite de Net do Povo pronto'),'painel cria o convite',h.inner_text('#en')[:300]);foto(h,'c1-convite')
    z=urllib.parse.unquote(h.locator('a[href*="convite"]').first.get_attribute('href'));cod=z.split('#convite=')[1][:22];ok('5574999990001' in z and 'Rita' in z,'mensagem pronta para o WhatsApp certo')
    ok(post('/hr',{'k':'teste:rita@x.com','ac':'convida','nome':'Xis Net','dono':'Zé'})[0]==403,'só a HR Smart convida');i=post('/convite',{'c':cod});ok(i[0]==200 and set(i[1])=={'nome','dono','dias','logo'},'link sem login só mostra nome e logo',i[1].keys());ok(post('/convite',{'c':'A'*22})[0]==410 and post('/convite',{'c':cod,'aceite':True})[0]==401,'código errado ou sem login não vale')
    # abre no iPhone
    f=ap('rita@x.com',IP,'#convite='+cod,1);ok(tem(f,'O dono do sistema vai ser') and 'convite' not in f.url,'convite abre com o nome do cliente e some do endereço',f.url);ok(f.locator('.en>img').get_attribute('src').startswith('data:image'),'com a logo dele');foto(f,'c2-abriu');f.click('[data-en=aceita]');ok(tem(f,'Instale o aplicativo') and 'rita@x.com' in f.inner_text('.en'),'depois oferece instalar');foto(f,'c3-instala');f.click('[data-en=instala]');ok(f.locator('#hrin').count()==1 and 'Tela de Início' in f.inner_text('#hrin'),'passo a passo do iPhone');foto(f,'c4-passos')
    ok(post('/hr',{'k':HR})[1]['l'][0]['ap']==0,'instalar pelo Safari não gasta aparelho');f.keyboard.press('Escape');f.click('[data-en=aquimesmo]');ok(dentro(f) and f.evaluate("DADOS.B.empresa.nome")=='Net do Povo' and f.evaluate("DADOS.B.empresa.logo").startswith('data:'),'entra com nome e logo do cliente');foto(f,'c5-dentro')
    ok(post('/convite',{'c':cod})[1].get('erro')=='usado' and post('/convite',{'c':cod,'k':'teste:outro@x.com','aceite':True})[0]==410,'convite vale uma vez');g=ap('intruso@x.com',WI,'#convite='+cod);ok(tem(g,'Teste grátis por 7 dias'),'quem abre um convite usado não entra no sistema do outro');g.context.close()
    c2=post('/hr',{'k':HR,'ac':'convida','nome':'Outra Net','dono':'Zeca','fixo':True})[1]['c'];g=ap('zeca@x.com',WI,'#convite='+c2);tem(g,'O dono do sistema');g.click('[data-en=aceita]');ok(dentro(g) and g.locator('#prazo').count()==0,'convite de quem já é cliente não tem prazo');g.context.close()
    c3=post('/hr',{'k':HR,'ac':'convida','nome':'Cancelada','dono':'Zeca'})[1]['c'];post('/hr',{'k':HR,'ac':'cancela','c':c3});g=ap('w@x.com',WI,'#convite='+c3);ok(tem(g,'Convite não encontrado'),'convite cancelado não abre');g.context.close()
    # aparelhos
    a2=ap('rita@x.com',WI);ok(dentro(a2),'segundo aparelho entra');ok(tem(f,'Aparelho novo entrou'),'dono é avisado na hora')
    a3=ap('rita@x.com',AN);ok(dentro(a3),'terceiro entra');a4=ap('rita@x.com',WI,escuro=1);ok(tem(a4,'Limite de aparelhos') and a4.locator('[data-en=troca]').count()==3,'quarto para no limite, com a lista para trocar');foto(a4,'c6-limite')
    a4.locator('.en-p',has_text='Android').locator('[data-en=troca]').click();ok(dentro(a4) and tem(a3,'Aparelho desconectado'),'trocou: o novo entra e o antigo sai');ok(a3.evaluate("localStorage.getItem('provr')")is None and 'provr-net-do-povo' not in str(a3.evaluate("indexedDB.databases().then(l=>l.map(d=>d.name).join())")),'os dados saem do aparelho antigo',a3.evaluate("indexedDB.databases().then(l=>l.map(d=>d.name).join())"));foto(a3,'c7-saiu')
    # dono desconecta à distância
    a2.evaluate("PROV.fecha();location.hash='#/p/equipe'");ok(espera(a2,"document.querySelectorAll('#aps .li').length==3"),'Equipe mostra os 3 aparelhos',a2.inner_text('#aps') if a2.locator('#aps').count() else '');a2.locator('#aps').scroll_into_view_if_needed();foto(a2,'c8-aparelhos')
    a2.locator('#aps .li',has_text='iPhone').locator('[data-a=apfora]').click();a2.click('[data-a=apfora1]');ok(tem(f,'Aparelho desconectado') and espera(a2,"document.querySelectorAll('#aps .li').length==2"),'dono desconecta o iPhone à distância');ok(f.evaluate("localStorage.getItem('provr')")is None,'e o iPhone esquece a conta')
    # funcionário só mexe no que é dele
    a2.evaluate("PROVR_BASE.envia({t:'membro',ac:'poe',email:'bia@x.com',nome:'Bia',ve:{cob:1}})");a2.wait_for_timeout(500);q=ap('bia@x.com',AN);ok(dentro(q),'funcionária entra');idd=a2.evaluate("JSON.parse(localStorage.getItem('provr-ap1'))");q.evaluate(f"PROVR_BASE.envia({{t:'apfora',id:'{idd}'}})");q.wait_for_timeout(700);ok(dentro(a2),'funcionária não desconecta o dono')
    # limite pelo painel
    ok(post('/hr',{'k':HR,'ac':'lim','slug':'net-do-povo','n':1})[1].get('lim')==1 and post('/hr',{'k':'teste:rita@x.com','ac':'lim','slug':'net-do-povo','n':9})[0]==403,'só o painel muda o limite');q2=ap('bia@x.com',WI);ok(tem(q2,'Você já usa 1 aparelho'),'limite novo vale na hora');h.reload();h.wait_for_selector('[data-hr=lim]');ok('2 na equipe, 3 aparelhos' in h.inner_text('#en'),'painel mostra quantos aparelhos',h.inner_text('#en')[:400]);foto(h,'c9-painel')
    for p,n in((h,'painel'),(a4,'limite')):ok(p.evaluate('document.documentElement.scrollWidth<=innerWidth'),n+' cabe na tela')
    b.close()
except Exception as e:print('parou',str(e)[:600]);er.append('parou')
finally:wr.terminate();shutil.rmtree(tmp,ignore_errors=True)
print('TUDO CERTO' if not er else 'COM ERRO: '+' | '.join(er));sys.exit(1 if er else 0)
