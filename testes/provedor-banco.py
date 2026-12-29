# Provedor: baixa automática pelo Mercado Pago, com um Mercado Pago DE MENTIRA (não move dinheiro nem prova a conta real).
# Uso: WRANGLER=/caminho/wrangler python3 testes/provedor-banco.py [pasta dos prints]
import sys,os,http.server,threading,functools,subprocess,time,json,shutil,tempfile,urllib.request,urllib.parse,hashlib,hmac,base64,sqlite3,glob
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
RZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PR=sys.argv[1] if len(sys.argv)>1 else None;W='http://127.0.0.1:8797';SEG='segredo-app-teste';AVI='segredo-aviso-teste'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        q=s.path.split('?')[0]
        if q in('/provedor/sistema/','/provedor/sistema/c/'):
            t=open(RZ+q+'index.html').read().replace("connect-src 'self'","connect-src 'self' "+W+' '+W.replace('http','ws')).encode();s.send_response(200);s.send_header('content-type','text/html; charset=utf-8');s.send_header('content-length',str(len(t)));s.end_headers();s.wfile.write(t);return
        super().do_GET()
M={'pg':{},'idem':{},'cod':{},'tk':{},'rf':{},'n':9000,'fora':0,'criou':[],'lk':threading.Lock(),'conta':'555','expira':15552000}
class MP(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def j(s,c,o):b=json.dumps(o).encode();s.send_response(c);s.send_header('content-type','application/json');s.send_header('content-length',str(len(b)));s.end_headers();s.wfile.write(b)
    def corpo(s):return json.loads(s.rfile.read(int(s.headers.get('content-length') or 0)) or b'{}')
    def dono(s):return M['tk'].get((s.headers.get('authorization') or '')[7:])
    def novo(s,u):
        M['n']+=1;a,r=f"APP_USR-{M['n']}",f"TG-{M['n']}";M['tk'][a]=u;M['rf'][r]=u;return {'access_token':a,'refresh_token':r,'expires_in':M['expira'],'user_id':int(u)}
    def do_GET(s):
        u=urllib.parse.urlparse(s.path);q=dict(urllib.parse.parse_qsl(u.query))
        if u.path=='/authorization':
            M['n']+=1;c=f"TG-cod{M['n']}";M['cod'][c]=q;s.send_response(302);s.send_header('location',q['redirect_uri']+'?'+urllib.parse.urlencode({'code':c,'state':q['state']}));s.end_headers();return
        if M['fora']:return s.j(500,{})
        d=s.dono()
        if not d:return s.j(401,{})
        if u.path=='/users/me':return s.j(200,{'id':int(d),'nickname':'NETDOPOVO'})
        p=M['pg'].get(u.path.split('/')[-1]);return s.j(200,p) if p and p['collector_id']==int(d) else s.j(404,{})
    def do_POST(s):
        b=s.corpo()
        if s.path=='/oauth/token':
            if b.get('client_id')!='123' or b.get('client_secret')!=SEG:return s.j(401,{})
            if b['grant_type']=='refresh_token':u=M['rf'].get(b['refresh_token']);return s.j(200,s.novo(u)) if u else s.j(400,{})
            q=M['cod'].pop(b['code'],None);v=base64.urlsafe_b64encode(hashlib.sha256(b.get('code_verifier','').encode()).digest()).decode().rstrip('=')
            return s.j(200,s.novo(M['conta'])) if q and v==q['code_challenge'] and b['redirect_uri']==q['redirect_uri'] else s.j(400,{})
        if M['fora']:return s.j(500,{})
        d=s.dono()
        if not d:return s.j(401,{})
        k=s.headers.get('x-idempotency-key')
        if not k:return s.j(400,{})
        with M['lk']:
            if k not in M['idem']:
                M['n']+=1;i=str(M['n']);M['pg'][i]={'id':int(i),'status':'pending','transaction_amount':b['transaction_amount'],'external_reference':b['external_reference'],'collector_id':int(d),'payer':{},'fee_details':[],'point_of_interaction':{'transaction_data':{'qr_code':'00020126580014br.gov.bcb.pix0136pix-de-mentira-'+i}}};M['idem'][k]=i;M['criou'].append({**b,'id':i})
        time.sleep(.15);s.j(201,M['pg'][M['idem'][k]])
    def do_PUT(s):
        b=s.corpo();p=M['pg'].get(s.path.split('/')[-1])
        if M['fora']:return s.j(500,{})
        if not s.dono():return s.j(401,{})
        if p['status']!='pending':return s.j(400,{})
        p['status']=b['status'];s.j(200,p)
def sobe(h):x=http.server.ThreadingHTTPServer(('127.0.0.1',0),h);threading.Thread(target=x.serve_forever,daemon=True).start();return f'http://127.0.0.1:{x.server_port}'
O=sobe(functools.partial(H,directory=RZ));A=sobe(MP);U=O+'/provedor/sistema/'
tmp=tempfile.mkdtemp();wr=subprocess.Popen([os.environ.get('WRANGLER','wrangler'),'dev','--port','8797','--inspector-port','9337','--persist-to',tmp]+[z for k,v in{'ORIGENS':O,'TESTE_LOGIN':'sim','MP_API':A,'MP_APP':'123','MP_SEGREDO':SEG,'MP_AVISO':AVI}.items() for z in('--var',k+':'+v)],cwd=RZ+'/provedor-worker',stdout=open('/tmp/prov-b.log','w'),stderr=subprocess.STDOUT)
class Sem(urllib.request.HTTPRedirectHandler):
    def redirect_request(s,*a):return None
op=urllib.request.build_opener(urllib.request.ProxyHandler({}),Sem)
def post(u,d,h=None):
    try:r=op.open(urllib.request.Request(W+u,json.dumps(d).encode(),{'content-type':'application/json','origin':O,**(h or {})}));return r.status,json.loads(r.read() or b'{}')
    except urllib.error.HTTPError as e:return e.code,json.loads(e.read() or b'{}')
def aviso(i,seg=AVI,s='net-do-povo'):
    ts=str(int(time.time()));v=hmac.new(seg.encode(),f'id:{i};request-id:rq1;ts:{ts};'.encode(),hashlib.sha256).hexdigest();return post(f'/mp/aviso?s={s}&source_news=webhooks&data.id={i}&type=payment',{'data':{'id':i}},{'x-signature':f'ts={ts},v1={v}','x-request-id':'rq1','origin':''})[0]
def paga(i,**k):M['pg'][i].update({'status':'approved','date_approved':time.strftime('%Y-%m-%dT%H:%M:%S.000-00:00',time.gmtime()),'fee_details':[{'amount':round(M['pg'][i]['transaction_amount']*.0099,2)}],**k})
for _ in range(80):
    try:op.open(W+'/',timeout=2);break
    except urllib.error.HTTPError:break
    except Exception:time.sleep(.5)
er=[]
def ok(c,t,x=''):print('ok ' if c else 'ERRO',t,'' if c else str(x)[:400],flush=True);er.append(t) if not c else None
HR='teste:hr@teste.com';AN='Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36';DIA=864e5
try:
  with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);post('/hr',{'k':HR,'ac':'nova','nome':'Net do Povo','email':'rita@x.com','dono':'Rita'})
    def ap(mail,w=1366,escuro=0,url=None):
        m=w<500;c=b.new_context(viewport={'width':w,'height':844 if m else 768},is_mobile=m,has_touch=m,locale='pt-BR',timezone_id='America/Bahia',service_workers='block',color_scheme='dark' if escuro else 'light',**({'user_agent':AN} if m else {}))
        c.route('**/hrsmart-avisos*/**',lambda r:r.fulfill(status=200,body='{}'));c.add_init_script(f"window.PROV_TESTE={{srv:'{W}',token:'teste:{mail}',instala:0}}");p=c.new_page();p.on('pageerror',lambda e:er.append(mail+': '+str(e)[:200]) or print('ERRO',e));p.goto(url or U);return p
    def espera(p,js,t=12000):
        t0=time.time()
        while time.time()-t0<t/1000:
            try:
                if p.evaluate('()=>!!('+js+')'):return True
            except Exception:pass
            p.wait_for_timeout(80)
        return False
    def foto(p,n):
        if PR:p.wait_for_timeout(700);p.screenshot(path=f'{PR}/{n}.png')
    tem=lambda p,t,s=12000:espera(p,f"document.body.innerText.includes({json.dumps(t)})",s);dentro=lambda p:espera(p,"window.PROV&&PROVR_BASE.no()&&!document.querySelector('#en')",20000);J=lambda p,k:p.evaluate("k=>JSON.parse(PROVR_BASE.srv.get(k)||'null')",k)
    r=ap('rita@x.com');ok(dentro(r),'dono entra')
    H0=r.evaluate("new Date().setHours(0,0,0,0)");LK={i:(f'c{i}'+'A'*22)[:22] for i in range(1,8)}
    r.evaluate("""([H,LK])=>{const B=DADOS.B,D=864e5;B.empresa={...B.empresa,cidade:'Pilão Arcado, BA',pix:{chave:'rita@x.com',nome:'Rita'}};B.planos.push({id:'p1',mega:300,preco:90});B.bairros=['Centro'];const c=(i,n,st,o)=>B.clientes.push({id:'c'+i,nome:n,tel:'74 99999-000'+i,rua:'Rua A',bairro:'Centro',plano:'p1',dv:10,st,lk:LK[i],cr:H-90*D,...o}),f=(id,i,v)=>B.faturas.push({id,c:'c'+i,valor:90,venc:v});
      c(1,'Ana Souza','suspenso',{aviso:H-20*D});f('f1',1,H-15*D);c(2,'Beto Lima','ativo');f('f2',2,H+5*D);c(3,'Caio Reis','suspenso',{aviso:H-20*D});f('f3',3,H-40*D);f('f3b',3,H-10*D);c(4,'Dora Melo','ativo');f('f4',4,H+5*D);c(5,'Edu Paz','ativo');f('f5',5,H+3*D);c(6,'Fia Luz','ativo');f('f6',6,H+3*D);c(7,'Gil Nunes','ativo');f('f7',7,H+3*D);DADOS.salvar()}""",[H0,{str(i):v for i,v in LK.items()}]);ok(espera(r,"PROVR_BASE.pend===0&&PROVR_BASE.srv.has('faturas/f7')"),'clientes e faturas na nuvem')
    C=lambda i,**o:post('/c',{'s':'net-do-povo','k':LK[i],**o})
    ok(C(2)[1]['bco']==0 and C(2,ac='pix',f='f2')[1]['cob'] is None and not M['criou'],'sem conta ligada nada muda')
    # ligar
    r.evaluate("IR('p/ajustes')");ok(tem(r,'Ligar o meu Mercado Pago'),'Ajustes mostra a baixa automática');r.locator('#banco').scroll_into_view_if_needed();foto(r,'b1-ligar');r.click('[data-a=bcliga]');ok(espera(r,"window.PROV&&location.hash==='#/p/ajustes'&&document.querySelector('#banco')?.innerText.includes('NETDOPOVO')",25000),'dono autoriza e volta com a conta ligada',r.url);ok('banco=' not in r.url,'endereço volta limpo');r.wait_for_timeout(1500);r.locator('#banco').scroll_into_view_if_needed();foto(r,'b2-ligado')
    def volta(q):
        try:return op.open(W+'/mp/volta?'+q).headers['location']
        except urllib.error.HTTPError as e:return e.headers.get('location') or ''
    ok('banco=nao' in volta('code=x&state=net-do-povo.inventado') and 'banco=nao' in volta('code=x&state=outro.x'),'autorização inventada não liga')
    arq=b''.join(open(f,'rb').read() for f in glob.glob(tmp+'/**/*',recursive=True) if os.path.isfile(f));ok(b'APP_USR-' not in arq and SEG.encode() not in arq,'chave da conta não fica legível no banco')
    r.evaluate("PROV.S.cobrar({id:'f2'})");r.wait_for_timeout(500);t=r.inner_text('.msg');ok('/c/#net-do-povo.' in t and 'br.gov' not in t,'cobrança leva o link, não a chave solta',t);r.keyboard.press('Escape');r.wait_for_timeout(300)
    # cliente atrasado e cortado paga pela página
    k=ap('x@x.com',390,1,U+'c/#net-do-povo.'+LK[1]);ok(tem(k,'Internet suspensa'),'cliente abre a página');k.click('[data-pix=f1]');ok(tem(k,'Esperando o pagamento') and espera(k,"document.querySelector('.qr svg')"),'Pix nasce com QR');foto(k,'b3-cliente-pix')
    p1=M['criou'][-1];ok(p1['transaction_amount']==92.25 and p1['external_reference']=='net-do-povo.f1','valor com multa e juros feito no servidor',p1);tx=json.dumps(p1);ok(not any(q in tx for q in('Ana','Souza','99999')),'nome e telefone não vão para o Mercado Pago')
    ok(aviso(p1['id'])==200 and not J(r,'faturas/f1').get('pago'),'aviso sem pagamento não dá baixa');paga(p1['id']);ok(aviso(p1['id'],'errado')==401 and not J(r,'faturas/f1').get('pago'),'aviso com assinatura falsa é recusado');ok(C(2,ac='pix',f='f1')[1]['cob'] is None,'um cliente não abre a fatura do outro')
    t=time.time();aviso(p1['id']);ok(espera(r,"JSON.parse(PROVR_BASE.srv.get('faturas/f1')).pago"),'baixa chega no painel');print('   segundos:',round(time.time()-t,2));f=J(r,'faturas/f1');ok(f['rec']==92.25 and f['por']=='Banco' and f['forma']=='Pix' and J(r,'chegou/mp'+p1['id'])['rb']==f['rb'],'com valor, forma e Pix ligados',f);c=J(r,'clientes/c1');ok(c['st']=='ativo' and 'aviso' not in c,'cliente religado no sistema',c);ok(tem(r,'A baixa foi feita sozinha'),'painel avisa');foto(r,'b4-aviso');ok(tem(k,'Pagamento recebido',15000),'página do cliente muda sozinha');foto(k,'b5-cliente-pago')
    with ThreadPoolExecutor(6) as e:list(e.map(lambda _:aviso(p1['id']),range(6)))
    ok(r.evaluate("[...PROVR_BASE.srv.keys()].filter(k=>k.startsWith('chegou/')).length")==1 and J(r,'faturas/f1')['rec']==92.25,'aviso repetido 6 vezes: uma baixa só')
    # dois toques juntos
    n=len(M['criou']);
    with ThreadPoolExecutor(5) as e:l=list(e.map(lambda _:C(2,ac='pix',f='f2')[1]['cob']['cod'],range(5)))
    ok(len(set(l))==1 and len(M['criou'])==n+1,'5 pedidos juntos: um Pix só',len(M['criou'])-n);p2=M['criou'][-1]
    # recebeu no balcão: o Pix aberto morre
    r.evaluate("(()=>{const f=DADOS.B.faturas.find(f=>f.id==='f2');Object.assign(f,{pago:Date.now()-1000,forma:'Dinheiro',rec:90});DADOS.salvar()})()");t0=time.time()
    while M['pg'][p2['id']]['status']!='cancelled' and time.time()-t0<8:time.sleep(.1)
    ok(M['pg'][p2['id']]['status']=='cancelled','recebeu em dinheiro: o Pix aberto é cancelado');paga(p2['id']);aviso(p2['id']);ok(espera(r,f"PROVR_BASE.srv.has('chegou/mp{p2['id']}')") and not J(r,'chegou/mp'+p2['id']).get('rb') and J(r,'faturas/f2')['forma']=='Dinheiro','pagou duas vezes: o Pix fica para conferir, sem baixa dupla');r.evaluate("IR('p/chegou')");ok(tem(r,'Beto Lima'),'e mostra de qual cliente veio');foto(r,'b6-conferir')
    # duas faturas atrasadas, paga uma: continua cortado
    C(3,ac='pix',f='f3');p3=M['criou'][-1];paga(p3['id']);aviso(p3['id']);ok(espera(r,"JSON.parse(PROVR_BASE.srv.get('faturas/f3')).pago") and J(r,'clientes/c3')['st']=='suspenso','ainda deve outra: continua suspenso')
    # mudou o valor
    C(4,ac='pix',f='f4');v=M['criou'][-1];r.evaluate("DADOS.B.faturas.find(f=>f.id==='f4').valor=70;DADOS.salvar()");espera(r,"JSON.parse(PROVR_BASE.srv.get('faturas/f4')).valor===70");time.sleep(1);q=C(4,ac='pix',f='f4')[1]['cob'];ok(q['v']==70 and M['pg'][v['id']]['status']=='cancelled','mudou o valor: Pix novo e o velho morre',q)
    # valor diferente, fatura trocada e conta de outro
    C(5,ac='pix',f='f5');p5=M['criou'][-1];paga(p5['id'],external_reference='outro.f5');aviso(p5['id']);ok(not J(r,'faturas/f5').get('pago'),'pagamento de outra referência não vale');paga(p5['id'],external_reference='net-do-povo.f5',transaction_amount=1.0);aviso(p5['id']);ok(espera(r,f"PROVR_BASE.srv.has('chegou/mp{p5['id']}')") and not J(r,'faturas/f5').get('pago'),'valor menor não paga a fatura')
    # aviso perdido e Mercado Pago fora do ar
    C(6,ac='pix',f='f6');p6=M['criou'][-1];M['fora']=1;paga(p6['id']);aviso(p6['id']);ok(not J(r,'faturas/f6').get('pago'),'Mercado Pago fora: não inventa baixa');g=C(7,ac='pix',f='f7')[1];ok(g['cob'] is None and g['pix'],'fora do ar: a chave Pix do provedor continua valendo');M['fora']=0
    r.evaluate("IR('p/ajustes')");r.click('[data-a=bcconfere]');ok(espera(r,"JSON.parse(PROVR_BASE.srv.get('faturas/f6')).pago"),'aviso perdido: Conferir agora dá a baixa');r.wait_for_timeout(600);t=r.inner_text('#banco');ok('5 Pix neste mês' in t and 'taxa' in t,'resumo do mês com a taxa',t);r.locator('#banco').scroll_into_view_if_needed();foto(r,'b7-resumo')
    M['pg'][p6['id']]['status']='refunded';ok(aviso(p6['id'])==200 and J(r,'faturas/f6').get('pago'),'devolvido: avisa, sem mexer sozinho na fatura')
    # equipe
    r.evaluate("PROVR_BASE.envia({t:'membro',ac:'poe',email:'leo@x.com',nome:'Leo',ve:{cob:1}})");r.wait_for_timeout(500);l=ap('leo@x.com',390,1)
    if dentro(l):l.evaluate("window.__m=[];PROVR_BASE.envia({t:'banco',ac:'tira'});PROVR_BASE.envia({t:'banco',ac:'liga'})");l.wait_for_timeout(800);ok(C(4)[1]['bco']==1 and 'authorization' not in l.url,'quem não é dono não liga nem desliga')
    else:ok(0,'cobrador entrou para o teste')
    # chave vencida troca sozinha; depois, autorização tirada
    M['tk'].clear();q=C(7,ac='pix',f='f7')[1]['cob'];ok(q and q['v']==90,'chave vencida: troca sozinha e segue');M['tk'].clear();M['rf'].clear();C(4,ac='pix',f='f4');aviso(M['criou'][-1]['id']);ok(tem(r,'Ligar de novo'),'autorização tirada no Mercado Pago: painel pede para ligar de novo');foto(r,'b8-ligar-de-novo');ok(C(4)[1]['bco']==0,'e a página volta para a chave Pix')
    r.click('[data-a=bcliga]');ok(espera(r,"window.PROV&&document.querySelector('#banco')?.innerText.includes('NETDOPOVO')",25000),'liga de novo');r.wait_for_timeout(800);r.evaluate("PROV.S.bctira1()");ok(tem(r,'Ligar o meu Mercado Pago') and C(4)[1]['bco']==0,'dono desliga');r.evaluate("IR('p/historico')");ok(tem(r,'Recebeu R$ 92,25 em Pix') and tem(r,'Desligou a conta do Mercado Pago'),'tudo no histórico');b.close()
finally:
    wr.terminate();shutil.rmtree(tmp,ignore_errors=True)
print('\nTUDO CERTO' if not er else f'\n{len(er)} ERRO(S)');sys.exit(1 if er else 0)
