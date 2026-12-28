# Provedor instalado: login, primeiros passos, equipe com acesso no servidor, sem internet, dois aparelhos, importação e histórico.
# Uso: WRANGLER=/caminho/wrangler python3 testes/provedor-sistema.py [pasta dos prints]
import sys,os,http.server,threading,functools,subprocess,time,json,shutil,tempfile,urllib.request
from playwright.sync_api import sync_playwright
RZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PR=sys.argv[1] if len(sys.argv)>1 else None;W='http://127.0.0.1:8798'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        if s.path.split('?')[0] in('/provedor/sistema/','/provedor/sistema/c/','/provedor/sistema/site/'):
            t=open(RZ+s.path.split('?')[0]+'index.html').read().replace("connect-src 'self'",f"connect-src 'self' {W} {W.replace('http','ws')}").encode();s.send_response(200);s.send_header('content-type','text/html; charset=utf-8');s.send_header('content-length',str(len(t)));s.end_headers();s.wfile.write(t);return
        super().do_GET()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=RZ));threading.Thread(target=srv.serve_forever,daemon=True).start();O=f'http://127.0.0.1:{srv.server_port}';U=O+'/provedor/sistema/'
tmp=tempfile.mkdtemp();wr=subprocess.Popen([os.environ.get('WRANGLER','wrangler'),'dev','--port','8798','--persist-to',tmp,'--var','ORIGENS:'+O,'--var','TESTE_LOGIN:sim'],cwd=RZ+'/provedor-worker',stdout=open('/tmp/prov-s.log','w'),stderr=subprocess.STDOUT)
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def post(u,d):
    try:r=op.open(urllib.request.Request(W+u,json.dumps(d).encode(),{'content-type':'application/json','origin':O}));return r.status,json.loads(r.read())
    except urllib.error.HTTPError as e:return e.code,json.loads(e.read() or b'{}')
for _ in range(80):
    try:op.open(W+'/',timeout=2);break
    except urllib.error.HTTPError:break
    except Exception:time.sleep(.5)
er=[]
def ok(c,t):print('ok ' if c else 'ERRO',t,flush=True);er.append(t) if not c else None
try:
  with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def ap(mail,w=1366,h=768,mob=0,hr='',escuro=0):
        c=b.new_context(viewport={'width':w,'height':h},locale='pt-BR',timezone_id='America/Bahia',is_mobile=bool(mob),has_touch=bool(mob),service_workers='block',color_scheme='dark' if escuro else 'light')
        c.add_init_script(f"window.PROV_TESTE={{srv:'{W}',token:'teste:{mail}'}};window.print=()=>{{window.IMP=document.querySelector('#papel')?.innerText}};const W0=WebSocket;window.WebSocket=class extends W0{{constructor(u){{super(u);if(window.CORTA)setTimeout(()=>this.close());this.addEventListener('message',e=>{{if(window.CORTA)e.stopImmediatePropagation()}});(window.WSS=window.WSS||[]).push(this)}}send(d){{if(!window.CORTA)super.send(d)}}}}")
        p=c.new_page();p.on('pageerror',lambda e:(print('PAGINA',mail,str(e)[:300],(e.stack or '')[:300]),er.append(mail+': '+str(e)[:200])));p.on('console',lambda m:er.append(mail+' CSP: '+m.text[:200]) if 'Content Security' in m.text else None);p.goto(U+hr);return p
    T=lambda p,s:p.locator(s).first.click();J=lambda p,s:p.evaluate(s);B=lambda p,s:p.evaluate('DADOS.B.'+s);w=lambda p,t=250:p.wait_for_timeout(t)
    def espera(p,js,t=8000): # a política de segurança da página barra o wait_for_function
        t0=time.time()
        while time.time()-t0<t/1000:
            try:
                if p.evaluate('()=>!!('+js+')'):return True
            except Exception:pass
            p.wait_for_timeout(60)
        return False
    def foto(p,n):
        if PR:w(p,600);p.screenshot(path=f'{PR}/{n}.png')
    subiu=lambda p:p.wait_for_timeout(80) or espera(p,'PROVR_BASE.no()&&PROVR_BASE.pend===0')
    ir=lambda p,r:(J(p,f"PROV.fecha();location.hash='#/{r}'"),w(p,200))
    segura=lambda p,js:J(p,'PROV.S.'+js)
    # HR Smart libera
    ok(post('/hr',{'k':'teste:qualquer@x.com'})[0]==403,'só a HR Smart libera provedor');ok(post('/minhas',{'k':'lixo'})[0]==401,'sem login não responde nada')
    h=ap('hr@teste.com',390,844,1,'?hr');h.wait_for_selector('[data-hrf]');h.fill('[name=nome]','Rede Teste');h.fill('[name=dono]','Paulo Lima');h.fill('[name=email]','Dono@x.com');T(h,'[data-hrf] .b');h.wait_for_selector('text=Rede Teste liberado');foto(h,'hr-painel');ok('dono@x.com' in h.inner_text('#en'),'provedor criado pelo painel da HR');post('/hr',{'k':'teste:hr@teste.com','ac':'nova','nome':'Outra Rede','email':'outro@x.com'})
    f=ap('ninguem@x.com');f.wait_for_selector('text=Falta liberar');ok(True,'e-mail de fora não entra')
    # dono, primeiros passos
    d=ap('dono@x.com');d.wait_for_selector('#passos',timeout=15000);foto(d,'1-comece');tx=d.inner_text('body');ok('emonstra' not in tx and 'exemplo' not in tx.lower(),'começa vazio, sem nada de demonstração');ok(d.locator('#ld [data-v="p/atendente"],#ld [data-v="p/vender"],#ld [data-v="p/ligacoes"]').count()==0,'menu só com o que funciona')
    T(d,'[data-a=novocliente]');ok('Antes do primeiro' in d.inner_text('#folha'),'sem bairro e plano, ensina o caminho')
    J(d,'PROV.S.empresa()');d.fill('[name=cidade]','Pilão Arcado, BA');d.fill('[name=cnpj]','11.222.333/0001-81');d.select_option('[name=sistema]','IXC');T(d,'[data-fr=empresa] .b.g');w(d)
    J(d,'PROV.S.bairros()')
    for q in('Centro','Farofa'):d.fill('[data-fr=bairro] input',q);d.press('[data-fr=bairro] input','Enter');w(d,120)
    J(d,'PROV.S.plano({})');d.fill('[name=mega]','300');d.fill('[name=preco]','89,90');T(d,'[data-f9=plano] .b.g');w(d);J(d,'PROV.S.caixanova()');d.select_option('[name=p]','8');T(d,'[data-fr=caixa] .b.g');w(d)
    J(d,"PROV.S.pixchave({v:'mail'})");d.fill('[name=chave]','pix@redeteste.com');d.fill('[data-f6=pix] [name=nome]','Rede Teste');T(d,'[data-f6=pix] .b.g');w(d);ir(d,'p/equipe');d.fill('[data-f9=tec] input','Carlos');d.press('[data-f9=tec] input','Enter');w(d);ok(subiu(d) and B(d,'empresa.pix.chave')=='pix@redeteste.com','empresa, bairros, plano, caixa, Pix e técnico guardados na nuvem')
    # equipe
    def membro(nome,mail,mol,tec=''):
        J(d,'PROV.S.membro({})');d.fill('[name=nome]',nome);d.fill('[name=email]',mail);T(d,f'[data-a=mol][data-v={mol}]')
        if tec:d.select_option('[name=tec]',tec)
        T(d,'[data-fr=membro] .b.g.p');return espera(d,"/Acesso liberado/.test(document.querySelector('#folha').innerText)")
    ok(membro('Bia','bia@x.com','Atendente') and membro('Carlos','carlos@x.com','Técnico','Carlos'),'dono libera a equipe pelo e-mail');foto(d,'2-equipe-liberada');J(d,'PROV.fecha()');foto(d,'2-equipe')
    # importar
    linhas='Nome;CPF;Celular;Endereço;Número;Bairro;Plano;Valor;Dia Vencimento;Login;Status\n'+''.join(f'Cliente {i:03d};;7499{i:07d};Rua {i};{i};{"Centro" if i%2 else "Alto Novo"};FIBRA 300 MEGA;89,90;{[5,10,20][i%3]};cli{i};Ativo\n' for i in range(1,61))+'Zeca Alves;529.982.247-25;74999990000;Rua A;1;Centro;FIBRA 500 MEGA;119,90;15;zeca;Bloqueado\nCliente 001;;74990000001;x;1;Centro;300;89,90;5;;Ativo\n'
    ir(d,'p/trazer');foto(d,'3-trazer');d.set_input_files('[data-imp=cli]',{'name':'lista.csv','mimeType':'text/csv','buffer':linhas.encode('windows-1252')});d.wait_for_selector('[data-a=importa]');foto(d,'3-conferir');ok('61' in d.inner_text('[data-a=importa]'),'planilha lida, repetido fica de fora');T(d,'[data-a=importa]');ok(subiu(d) and B(d,'clientes.length')==61 and len(B(d,'planos'))==2 and 'Alto Novo' in B(d,'bairros'),'61 clientes na nuvem, plano e bairro novos criados')
    z=J(d,"DADOS.B.clientes.find(c=>c.nome==='Zeca Alves')");ok(z['st']=='suspenso' and z.get('corte')==1 and B(d,'docs.length')==1,'suspenso vem como já cortado, CPF guardado à parte');ir(d,'p/trazer');d.set_input_files('[data-imp=cli]',{'name':'lista.csv','mimeType':'text/csv','buffer':linhas.encode()});w(d,300);ok(d.locator('[data-a=importa]').count()==0,'trazer de novo não repete');J(d,'PROV.fecha()')
    d.set_input_files('[data-imp=fat]',{'name':'f.csv','mimeType':'text/csv','buffer':'Cliente;CPF;Valor;Vencimento\nZeca;529.982.247-25;119,90;01/12/2026\nCliente 005;;89,90;10/12/2026\nNinguém;;5;10/12/2026\n'.encode()});d.wait_for_selector('[data-a=importa]');T(d,'[data-a=importa]');ok(subiu(d) and B(d,'faturas.length')==2,'faturas em aberto: 2 entram, 1 sem dono fica de fora');foto(d,'4-cobrancas')
    # atendente em outro aparelho
    a=ap('bia@x.com');a.wait_for_selector('#ld',timeout=15000);ok(B(a,'faturas.length')==2 and B(a,'contas.length')==0 and a.locator('#ld [data-v="p/resultado"],#ld [data-v="p/ajustes"]').count()==0,'atendente vê cobrança, não vê resultado nem ajustes')
    J(a,f"PROV.S.receber({{id:'{z['id']}'}})");T(a,'[data-a=rcforma][data-v=Dinheiro]');T(a,'[data-a=rcok]');w(a,300);t=a.inner_text('#folha');ok('Falta religar' in t and 'foi religada' not in t,'recebeu e avisa que falta religar no equipamento');foto(a,'5-recebido');ok(espera(d,f"DADOS.B.faturas.find(f=>f.c==='{z['id']}').por==='Bia'"),'o dono vê na hora quem recebeu')
    ir(d,'p/corte');ok('zeca' in d.inner_text('main') and 'disabled=no' in d.get_attribute('[data-a=copia]','data-t'),'cliente na lista de religar, com o comando');foto(d,'6-corte');T(d,'[data-a=cortei]');w(d);ok(espera(a,f"!DADOS.B.clientes.find(c=>c.id==='{z['id']}').corte"),'confirmou que religou')
    # técnico
    c=ap('carlos@x.com',390,844,1,'',1);espera(c,"/Oi, Carlos/.test(document.body.innerText)",12000) or (c.screenshot(path='/tmp/x.png'),print(c.url,c.inner_text('body')[:500]));ok(B(c,'faturas.length')==0 and B(c,'docs.length')==0 and not B(c,'cx') and B(c,'clientes.length')==61,'técnico não recebe dinheiro nem CPF no aparelho');foto(c,'7-tecnico')
    J(c,"DADOS.B.planos[0].preco=1;DADOS.salvar()");ok(espera(c,"DADOS.B.planos[0].preco>1") and B(d,'planos[0].preco')>1,'técnico mexendo no preço por fora: servidor recusa e volta')
    J(c,f"DADOS.B.clientes[0].st='cancelado';DADOS.salvar()");ok(espera(c,"DADOS.B.clientes[0].st!=='cancelado'"),'técnico cancelando cliente por fora: recusado')
    J(d,'PROV.S.novocliente()');d.fill('[name=nome]','Nina Costa');d.fill('[name=tel]','74 98888-1111');d.fill('[name=rua]','Rua B, 9');d.fill('[name=cpf]','111.444.777-35');d.fill('[name=login]','nina');T(d,'[data-f9=novo] .b.g.p');w(d,300);T(d,'[data-a=mt][data-v=Carlos]');T(d,'[data-a=marcar]');ok(espera(c,"DADOS.B.os.some(o=>o.nome==='Nina Costa'&&o.tec==='Carlos')") and espera(c,"/Nina/.test(document.querySelector('main').innerText)"),'visita aparece no celular do técnico')
    # técnico sem internet termina a instalação
    J(c,"window.CORTA=1;WSS.forEach(s=>s.close())");ok(espera(c,"document.querySelector('#semnet')"),'avisa que está sem internet');J(c,"DADOS.B.est.find(e=>e.id==='rot').q=0;PROV.A.conclui(DADOS.B.os.find(o=>o.nome==='Nina Costa'),{sinal:-20,mat:{rot:0},ass:1})");w(c,300);foto(c,'8-sem-internet');ok(J(c,'PROVR_BASE.pend')>=3 and not J(d,"DADOS.B.clientes.some(c=>c.nome==='Nina Costa')"),'guardou no aparelho')
    k0=J(d,'DADOS.B.clientes[0].id');J(d,f"PROV.S.editar({{id:'{k0}'}})");d.fill('[name=rua]','Rua Nova, 77');T(d,'[data-f9=editar] .b.g.p');w(d,300);J(c,f"(k=>{{k.sinal=-23;delete k.semSinal;DADOS.salvar()}})(DADOS.B.clientes.find(k=>k.id==='{k0}'))");w(c,200)
    c.reload();c.wait_for_selector('#app main',timeout=15000);J(c,'window.CORTA=0');ok(espera(d,"DADOS.B.clientes.some(c=>c.nome==='Nina Costa')",15000),'reabriu com internet: a instalação subiu e virou cliente');n=J(d,"(c=>({c,f:DADOS.B.faturas.filter(f=>f.c===c.id),d:DADOS.B.docs.find(q=>q.id===c.id)}))(DADOS.B.clientes.find(c=>c.nome==='Nina Costa'))");ok(n['c'].get('login')=='nina' and len(n['f'])==1 and abs(n['f'][0]['valor']-89.9)<.01 and n['d'],'cliente com login, CPF e a primeira fatura no preço do plano')
    espera(d,f"DADOS.B.clientes.find(k=>k.id==='{k0}').sinal===-23");k=J(d,f"DADOS.B.clientes.find(k=>k.id==='{k0}')");ok(k['rua']=='Rua Nova, 77' and k['sinal']==-23,'dois mexeram no mesmo cadastro: nenhum apagou o outro '+str((k.get('rua'),k.get('sinal'),J(c,f"(k=>k.rua+k.sinal)(DADOS.B.clientes.find(k=>k.id==='{k0}'))"))))
    # duas pessoas recebem a mesma fatura
    i=J(d,"DADOS.B.faturas.find(f=>!f.pago).id");J(a,"window.CORTA=1;WSS.forEach(s=>s.close())");w(a);J(a,f"PROV.A.paga('{i}','Pix')");J(d,f"PROV.A.paga('{i}','Pix')");subiu(d);J(a,'window.CORTA=0');ok(espera(a,f"(f=>f.por==='Paulo Lima'&&PROVR_BASE.pend===0)(DADOS.B.faturas.find(f=>f.id==='{i}'))",15000),'fatura recebida duas vezes: vale a primeira e a outra pessoa é avisada')
    # estoque soma
    J(d,"DADOS.B.est[0].q=10;DADOS.salvar()");subiu(d);e=J(d,'DADOS.B.est[0].id');espera(a,f"DADOS.B.est.find(e=>e.id==='{e}').q===10");J(a,"window.CORTA=1;WSS.forEach(s=>s.close())");w(a);J(a,f"DADOS.B.est.find(e=>e.id==='{e}').q-=2;DADOS.salvar()");J(d,f"DADOS.B.est.find(e=>e.id==='{e}').q-=3;DADOS.salvar()");subiu(d);J(a,'window.CORTA=0');ok(espera(d,f"DADOS.B.est.find(e=>e.id==='{e}').q===5",15000),'estoque: dois tiraram ao mesmo tempo e a conta fecha (10, menos 2, menos 3) '+str((J(d,f"DADOS.B.est.find(e=>e.id==='{e}').q"),J(a,f"DADOS.B.est.find(e=>e.id==='{e}').q"))))
    # histórico, contrato, recibo
    ir(d,'p/historico');ok(espera(d,"/Trouxe 61 clientes/.test(document.querySelector('main').innerText)") and 'Bia' in d.inner_text('main'),'histórico do servidor com nome de quem fez');foto(d,'9-historico')
    J(d,f"PROV.S.cliente({{id:'{n['c']['id']}'}})");w(d);foto(d,'10-ficha');T(d,'[data-a=contrato]');T(d,'[data-a=contratoaqui]');w(d);ok('111.444.777-35' in d.inner_text('#folha') and '11.222.333/0001-81' in d.inner_text('#folha'),'contrato com os dados dos dois');J(d,'PROV.fecha()')
    # acesso retirado
    J(d,"PROV.S.membro({id:'bia@x.com'})");segura(d,'membrofora()');ok(espera(a,"/acesso foi retirado/.test(document.body.innerText)"),'tirou o acesso: o aparelho da pessoa fecha na hora');ok(J(a,"indexedDB.databases().then(l=>l.length)")==0,'e os dados saem dele');a.reload();a.wait_for_selector('text=Falta liberar',timeout=15000);ok(True,'não entra de novo')
    o=ap('outro@x.com');o.wait_for_selector('#passos',timeout=15000);ok(B(o,'clientes.length')==0 and B(o,'empresa.nome')=='Outra Rede','outro provedor não vê nada deste')
    ok(J(o,f"new Promise(k=>{{const s=new WebSocket('{W.replace('http','ws')}/e/rede-teste');s.onopen=()=>s.send(JSON.stringify({{t:'oi',k:'teste:outro@x.com',id:'abc'}}));const r=[];s.onmessage=e=>r.push(JSON.parse(e.data).t);s.onclose=()=>k(r.join())}})")=='fora','nem chamando o servidor direto')
    # página do cliente
    post('/hr',{'k':'teste:hr@teste.com','ac':'nova','nome':'Rede Tres','email':'tres@x.com'})
    q=ap('tres@x.com');q.wait_for_selector('#passos',timeout=15000);J(q,"""(()=>{const B=DADOS.B,H=DADOS.hoje(),D=864e5;B.empresa={...B.empresa,cidade:'Pilão Arcado, BA',cnpj:'11222333000181',tel:'74 98888-0000',pix:{chave:'pix@tres.com',nome:'Rede Três'}};B.bairros=['Centro','Farofa'];B.tecs=['Carlos','Davi'];B.planos.push({id:'p1',mega:300,preco:89.9},{id:'p2',mega:500,preco:119.9});for(let i=1;i<4;i++)B.caixas.push({id:'Caixa 0'+i,bairro:i<3?'Centro':'Farofa',portas:16});['Ana Costa','Bruno Dias','Carla Reis','Diego Matos','Elisa Lima'].forEach((n,i)=>{B.clientes.push({id:'c'+i,nome:n,tel:'74 98888-10'+i+'0',bairro:i<3?'Centro':'Farofa',rua:'Rua '+i,plano:i%2?'p2':'p1',cx:i<3?'Caixa 01':'Caixa 03',porta:i+1,sinal:-20-i,equip:{m:'Roteador',s:'R'+i},desde:H-90*D,st:i===3?'suspenso':'ativo',dv:10,...(i===3?{aviso:H-20*D}:{})});B.faturas.push({id:'f'+i,c:'c'+i,valor:89.9,venc:H+(i-3)*5*D},{id:'g'+i,c:'c'+i,valor:89.9,venc:H-40*D,pago:H-41*D+36e6,forma:'Pix',rec:89.9})});B.docs.push({id:'c0',doc:'52998224725'});B.contas.push({id:'k1',n:'Link',v:900,dia:H+3*D,fixa:1});B.saiu.push({sid:'sx',nome:'Rui Paz',por:'Achou caro',bairro:'Centro',rua:'Rua 9',ap:'Roteador',t:H-9*D});DADOS.salvar()})()""");ok(subiu(q),'provedor com dados')
    J(q,"PROV.S.cobrar({id:'f0'})");t=q.inner_text('#folha');lk=t[t.index('http'):].split()[0];ok('/sistema/c/#rede-tres.' in lk,'a cobrança leva o link do cliente');ok('/5574988881000?' in q.get_attribute('#fcorpo a[data-zap]','href').replace('wa.me',''),'WhatsApp já abre na conversa dele');ok(subiu(q),'link guardado')
    def cliente(l,w_=390,h_=844,escuro=1):
        c=b.new_context(viewport={'width':w_,'height':h_},locale='pt-BR',timezone_id='America/Bahia',is_mobile=True,has_touch=True,service_workers='block',color_scheme='dark' if escuro else 'light',permissions=['clipboard-read','clipboard-write']);c.add_init_script(f"window.PROV_TESTE={{srv:'{W}'}}");p=c.new_page();p.on('pageerror',lambda e:(print('PAGINA cliente',str(e)[:300]),er.append('cliente: '+str(e)[:200])));p.on('console',lambda m:er.append('cliente CSP: '+m.text[:200]) if 'Content Security' in m.text else None);p.goto(l);return p
    u=cliente(lk);u.wait_for_selector('text=Oi, Ana!');t=u.inner_text('body');J(q,"PROV.S.receber({id:'c0'})");tot=q.inner_text('#rcs').split('Total')[1].split()[1];J(q,'PROV.fecha()');ok(tot in t and '529' not in t and 'Costa' not in t and 'Rua' not in t,f'cliente vê {tot}, igual ao balcão, sem CPF, sobrenome nem endereço');foto(u,'c1-inicio')
    T(u,'[data-pix]');u.wait_for_selector('.qr svg');T(u,'[data-copia]');cc=J(u,'navigator.clipboard.readText()');v=float(tot.replace(',','.'));ok(cc==J(q,f"EXTRA.brcode({{chave:'pix@tres.com',nome:'Rede Três',valor:{v},id:'f0'}})"),'Pix da página igual ao do painel');foto(u,'c2-pix')
    T(u,'[data-paguei]');u.wait_for_selector('text=Você avisou que pagou');ok(espera(q,"DADOS.B.faturas.find(f=>f.id==='f0').diz&&/avisou que pagou/.test(document.querySelector('#precisa').innerText)"),'"Já paguei" chega na hora no painel');foto(q,'c3-painel');J(q,'PROV.S.dizem()');foto(q,'c3-conferir')
    T(q,'#folha [data-a=receber]');T(q,'[data-a=rcok]');subiu(q);u.reload();u.wait_for_selector('text=Nenhuma fatura aberta');ok(True,'recebeu: some da página do cliente')
    T(u,'[data-v=parou]');T(u,'[data-p]');u.fill('[name=n]','Luz vermelha acesa');T(u,'[data-f=parou] .b');u.wait_for_selector('text=Recebemos o seu chamado');ok(espera(q,"DADOS.B.os.some(o=>o.c==='c0'&&o.nota==='Luz vermelha acesa')"),'chamado do cliente cai no painel');S_=lk.split('#')[1].split('.');post('/c',{'s':S_[0],'k':S_[1],'ac':'parou'});ok(J(q,"DADOS.B.os.length")==1,'não abre dois iguais')
    J(q,"(o=>PROV.A.marca(o.id,'Carlos',DADOS.hoje(),'16:00'))(DADOS.B.os[0]);PROV.S.contratolink({id:'c0'})");subiu(q);u.reload();u.wait_for_selector('text=Visita marcada');ok('Carlos' in u.inner_text('body'),'cliente acompanha a visita');T(u,'[data-v=contrato]');w(u,300);t=u.inner_text('.ctx');ok('529' not in t and '982.247' in t and 'Ana Costa' in t,'contrato com CPF escondido em parte');T(u,'[data-assina]');ok('Li e concordo' in u.inner_text('.er'),'sem concordar não assina');J(u,"document.querySelector('#ok').click()")
    J(u,"""(()=>{const c=document.querySelector('canvas'),r=c.getBoundingClientRect(),e=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:1,clientX:r.left+x,clientY:r.top+y,bubbles:true}));e('pointerdown',30,80);for(let i=1;i<40;i++)e('pointermove',30+i*6,80+Math.sin(i/2)*35);e('pointerup',270,80)})()""");foto(u,'c4-contrato');T(u,'[data-assina]');u.wait_for_selector('text=Meu contrato');ok(espera(q,"DADOS.B.clientes.find(c=>c.id==='c0').contrato?.cod.length===19&&!DADOS.B.clientes.find(c=>c.id==='c0').pede"),'assinatura chega na ficha com o código')
    # nota da visita
    J(q,"PROV.A.conclui(DADOS.B.os[0],{sinal:-20,mat:{},ass:1})");subiu(q);u.reload();u.wait_for_selector('text=Como foi a visita?');T(u,'[data-nota="2"]');u.fill('[name=tx]','Sujou a parede');foto(u,'n1-nota');T(u,'[data-f=nota] .b');u.wait_for_selector('text=Obrigado pela nota');ok(espera(q,"/1 visita com nota baixa/.test(document.querySelector('#precisa').innerText)"),'nota baixa avisa o escritório na hora');J(q,'PROV.S.notas()');foto(q,'n2-painel');t=q.inner_text('#folha');ok('Sujou a parede' in t and 'Ana Costa' in t,'com o que faltou e quem foi')
    i=J(q,'DADOS.B.os[0].id');post('/c',{'s':S_[0],'k':S_[1],'ac':'nota','os':i,'n':5});w(q);ok(J(q,'DADOS.B.notas.length')==1 and J(q,'DADOS.B.notas[0].n')==2,'nota só uma vez');J(q,"DADOS.B.notas[0].n=5;DADOS.salvar()");ok(espera(q,'PROVR_BASE.pend===0&&DADOS.B.notas[0].n===2'),'nem o dono muda a nota');J(q,f"PROV.S.notaok({{id:'{i}'}})");ok(subiu(q) and J(q,'!!DADOS.B.notas[0].ok'),'marcou como resolvida');J(q,'PROV.fecha()')
    # régua
    J(q,"(()=>{const B=DADOS.B,H=DADOS.hoje(),D=864e5,v={c1:3,c2:0,c3:-4,c4:-8};for(const c in v){const f=B.faturas.find(f=>f.c===c&&!f.pago);f.venc=H+v[c]*D}DADOS.salvar();TELA.cob='regua';PROV.fecha();location.hash='#/p/cobrancas'})()");subiu(q);w(q);foto(q,'r1-regua');t=q.inner_text('main');ok('Avisos 4' in t and all(k in t for k in('Vence hoje','Venceu ','aviso dos 15 dias')),'régua: cada um no seu passo')
    J(q,"window.open=()=>null;document.addEventListener('click',e=>{if(e.target.closest('a[data-av]'))e.preventDefault()},true)");T(q,'#todos');w(q);foto(q,'r2-enviar');t=q.inner_text('#folha');ok('1 de 4' in t and 'Elisa' in t and 'pode ser suspensa' in t and '5574988881040' in q.get_attribute('a[data-av]','href'),'começa pelo mais atrasado, direto na conversa');T(q,'a[data-av]');w(q,900);ok('2 de 4' in q.inner_text('#folha') and J(q,"DADOS.B.clientes.find(c=>c.id==='c4').aviso===DADOS.hoje()"),'mandou, foi para o próximo e os 15 dias começaram a contar')
    T(q,'[data-a=prazo]');T(q,'[data-a=prazo1]');w(q);T(q,'[data-a=avpula]');w(q);T(q,'a[data-av]');w(q,900);ok(J(q,"document.querySelector('#folha').hidden") and subiu(q),'pediu prazo, pulou e acabou a lista');J(q,"IR('p/clientes')");J(q,"IR('p/cobrancas')");w(q);ok('Avisos 1' in q.inner_text('main'),'só volta quem foi pulado; ninguém recebe duas vezes')
    # pedido pelo site
    ok(post('/s',{'s':'rede-tres'})[0]==404,'site desligado não abre');J(q,"DADOS.B.mod={...DADOS.B.mod,site:1};DADOS.salvar()");subiu(q);u2=cliente(U+'site/?p=rede-tres');u2.wait_for_selector('text=Internet na sua casa');foto(u2,'s1-site');T(u2,'form .b.p');w(u2)
    u2.fill('[name=nome]','Joana Prado');u2.fill('[name=tel]','74 9');u2.fill('[name=rua]','Rua Nova, 8');T(u2,'form .b.p');ok('bairro' in u2.inner_text('#er'),'ensina o que falta');T(u2,'[data-b=Farofa]');T(u2,'[data-p=p2]');ok(u2.input_value('[name=nome]')=='Joana Prado' and 'Chega sim' in u2.inner_text('body'),'escolher bairro não apaga o que escreveu');foto(u2,'s2-chega');T(u2,'form .b.p');ok('DDD' in u2.inner_text('#er'),'telefone curto não passa');u2.fill('[name=tel]','74 98877-6655');T(u2,'form .b.p');ok('aceitar' in u2.inner_text('#er'),'sem aceite não envia');J(u2,"document.querySelector('[name=ok]').click()");T(u2,'form .b.p');u2.wait_for_selector('text=Pedido feito!')
    ok(espera(q,"DADOS.B.os.some(o=>o.nome==='Joana Prado'&&o.site&&o.plano==='p2'&&o.bairro==='Farofa'&&o.aceite)"),'pedido cai no painel na hora');n0=J(q,'DADOS.B.os.length');pd={'s':'rede-tres','ac':'pedir','nome':'Robô Mau','tel':'74988776655','rua':'Rua X','bairro':'Farofa','plano':'p1','aceite':True};ok(post('/s',pd)[1].get('ja')==1 and post('/s',{**pd,'tel':'74911112222','site':'http'})[1].get('ok')==1 and post('/s',{**pd,'tel':'74911112222','aceite':False})[1].get('erro')=='confira','repetido, robô e sem aceite');w(q);ok(J(q,'DADOS.B.os.length')==n0,'nenhum deles vira chamado');J(q,"IR('p/inicio')");w(q);foto(q,'s3-painel');t=json.dumps(post('/s',{'s':'rede-tres'})[1]);ok('Ana' not in t and '529' not in t and 'portas' not in t,'site não mostra cliente nem número de portas')
    # indique e ganhe
    J(q,"DADOS.B.mod={...DADOS.B.mod,indica:1};DADOS.B.cfg.premio=25;DADOS.salvar()");subiu(q);u.reload();u.wait_for_selector('text=Indique e ganhe');foto(u,'i1-indique');from urllib.parse import unquote
    li=unquote(u.get_attribute('a[href*="wa.me/?text"]','href')).split('aqui:\n')[1];u3=cliente(li);u3.wait_for_selector('[data-b]');ok('Ana' not in u3.inner_text('body'),'o amigo não vê quem indicou');T(u3,'[data-b=Centro]');T(u3,'[data-p=p1]');u3.fill('[name=nome]','Pedro Amigo');u3.fill('[name=tel]','74 97777-1234');u3.fill('[name=rua]','Rua 7');J(u3,"document.querySelector('[name=ok]').click()");T(u3,'form .b.p');u3.wait_for_selector('text=Pedido feito!');ok(espera(q,"DADOS.B.os.some(o=>o.nome==='Pedro Amigo'&&o.ind==='c0')"),'pedido chega com quem indicou')
    J(q,"(o=>{PROV.A.marca(o.id,'Carlos',DADOS.hoje(),'10:00')})(DADOS.B.os.find(o=>o.nome==='Pedro Amigo'));DADOS.B.faturas.push({id:'fz',c:'c0',valor:89.9,venc:DADOS.hoje()+20*864e5});DADOS.salvar()");subiu(q)
    # fotos: técnico no celular, sem internet
    J(q,"PROV.S.membro({})");q.fill('[name=nome]','Carlos');q.fill('[name=email]','tec3@x.com');T(q,'[data-a=mol][data-v=Técnico]');q.select_option('[name=tec]','Carlos');T(q,'[data-fr=membro] .b.g.p');espera(q,"/Acesso liberado/.test(document.querySelector('#folha').innerText)");J(q,'PROV.fecha()')
    y=ap('tec3@x.com',390,844,1,'',1);y.wait_for_selector('text=Oi, Carlos',timeout=15000);i=J(y,"DADOS.B.os.find(o=>o.nome==='Pedro Amigo').id");ir(y,f't/{i}');import io as I_;from PIL import Image as Im
    def jpg(cor,ex=0):
        f=I_.BytesIO();im=Im.effect_noise((2400,1800),70).convert('RGB') if cor=='ruido' else Im.new('RGB',(2400,1800),cor);im.save(f,'JPEG',quality=95);return f.getvalue()
    J(y,"window.CORTA=1;WSS.forEach(s=>s.close())");w(y,300);y.set_input_files('[data-foto]',{'name':'a.jpg','mimeType':'image/jpeg','buffer':jpg('#22aa66')});espera(y,"document.querySelectorAll('#fotos img[src]').length===1");y.set_input_files('[data-foto]',{'name':'b.jpg','mimeType':'image/jpeg','buffer':jpg('ruido')});ok(espera(y,"document.querySelectorAll('#fotos img[src]').length===2",15000) and 'Esperando internet' in y.inner_text('#fotos'),'tirou 2 fotos sem internet, guardadas no aparelho');foto(y,'f1-tecnico')
    y.reload();y.wait_for_selector('#fotos',timeout=15000);J(y,'window.CORTA=0');ok(espera(q,"DADOS.B.fotos.length===2",30000),'fechou, abriu com internet: as fotos subiram');J(q,f"PROV.S.os({{id:{i}}})");ok(espera(q,"document.querySelectorAll('#folha img[src]').length===2"),'escritório vê as fotos');foto(q,'f2-escritorio');k=J(q,"document.querySelector('#folha img').src.length");ok(k<400000,f'foto reduzida ({k//1024} KB)');J(q,'PROV.fecha()')
    fi=J(q,'DADOS.B.fotos[0].id');J(y,"DADOS.B.fotos=[];DADOS.salvar()");ok(espera(y,'DADOS.B.fotos.length===2') and J(q,'DADOS.B.fotos.length')==2,'técnico não apaga foto que já subiu')
    J(y,f"PROV.A.conclui(DADOS.B.os.find(o=>o.id==={i}),{{sinal:-20,mat:{{rot:0}},ass:1}})");ok(espera(q,"DADOS.B.clientes.some(c=>c.nome==='Pedro Amigo'&&c.indpor==='c0')"),'amigo virou cliente, ligado a quem indicou');pa=J(q,"DADOS.B.clientes.find(c=>c.nome==='Pedro Amigo').id");ok(J(q,"!/indicação para premiar/.test((PROV.render(1),document.body.innerText))"),'antes de o amigo pagar, nada de prêmio')
    J(q,f"PROV.A.paga(DADOS.B.faturas.find(f=>f.c==='{pa}').id,'Pix')");J(q,"IR('p/inicio')");w(q,300);ok('1 indicação para premiar' in q.inner_text('#precisa'),'amigo pagou: prêmio aparece');J(q,'PROV.S.premios()');foto(q,'i2-premio');T(q,'[data-a=premia]');subiu(q);ok(J(q,"DADOS.B.faturas.find(f=>f.id==='fz').valor")==64.9 and J(q,"DADOS.B.clientes.find(c=>c.nome==='Pedro Amigo').premiado>0"),'desconto de R$ 25 na fatura certa, uma vez só');J(q,'PROV.fecha()')
    # quem pode sair
    J(q,"(()=>{const B=DADOS.B,H=DADOS.hoje(),D=864e5;B.ats.unshift({id:77,pr:'x',c:'c2',t:H,q:'a',as:'Quer cancelar',ca:'Telefone',tx:'caro'});for(let i=0;i<3;i++)B.os.unshift({id:9e6+i,tipo:'Sem internet',c:'c1',tec:'Davi',dia:H-9*D,st:'feito',fim:H-9*D,sinal:-20});DADOS.salvar()})()");subiu(q);ir(q,'p/segurar');foto(q,'q1-sair');t=q.inner_text('main');ok('Falou em cancelar' in t and '3 chamados em 90 dias' in t and 'Elisa' not in t,'quem pode sair: junta os motivos e deixa os outros em paz');T(q,'[data-a=jafalei]');w(q);ok(J(q,"document.querySelectorAll('[data-a=jafalei]').length")==1 and subiu(q),'já falei: sai da lista')
    # apagar os dados leva as fotos junto
    J(q,f"PROV.S.apaga1({{id:'{pa}'}})");ok(espera(q,'DADOS.B.fotos.length===0'),'apagou o cliente: as fotos foram junto');ok(J(q,f"new Promise(k=>{{const f=PROVR.foto;PROVR.foto=o=>{{PROVR.foto=f;k(o.b)}};PROVR_BASE.envia({{t:'verfoto',id:'{fi}'}})}})")=='','e a imagem não existe mais no servidor')
    for bd,n in(({'s':S_[0],'k':'A'*22},'link inventado'),({'s':'outra-rede','k':S_[1]},'link em outro provedor'),({'s':'nao-existe','k':S_[1]},'provedor que não existe')):ok(post('/c',bd)[0]==404,n+' não abre')
    post('/c',{'s':S_[0],'k':S_[1],'ac':'paguei','f':'f1'});w(q,300);ok(not J(q,"DADOS.B.faturas.find(f=>f.id==='f1').diz"),'não mexe em fatura de outro cliente')
    J(q,"PROV.S.linknovo({id:'c0'})");subiu(q);ok(post('/c',{'s':S_[0],'k':S_[1]})[0]==404,'link trocado: o antigo para na hora');J(q,"DADOS.B.mod={...DADOS.B.mod,pagina:0};DADOS.salvar()");subiu(q);k2=J(q,"DADOS.B.clientes[0].lk");ok(post('/c',{'s':S_[0],'k':k2})[0]==404,'função desligada em Ajustes: nenhum link abre');J(q,"DADOS.B.mod={site:1,indica:1};DADOS.salvar()");subiu(q);ok(429 in[post('/c',{'s':S_[0],'k':k2})[0] for _ in range(70)],'muitas tentativas seguidas: espera')
    # robô em todos os botões, mais contraste e letra (medidor do provedor-padrao.py)
    import re,io,numpy as np;from PIL import Image;src=open(RZ+'/testes/provedor-padrao.py').read();G_={'re':re,'io':io,'np':np,'Image':Image};exec(src[src.index('TXT='):src.index('with sync_playwright')],G_);ruim,peq={},{}
    for w_,h_,cs in((390,844,'dark'),(360,780,'light'),(1366,768,'light'),(1366,768,'dark')):
        c=q.context;z=ap('tres@x.com',w_,h_,w_<700,'',cs=='dark');z.wait_for_selector('.tela',timeout=15000);w(z,300);J(z,"D0=JSON.stringify(DADOS.B)");R_=J(z,"PROV.LD.filter(l=>EXTRA.ve(l[0])).map(l=>'p/'+l[0])")+['p/mais','t'];n=0;vi=set()
        z.add_style_tag(content='*,*::before,*::after{animation:none!important;transition:none!important}')
        for r in R_:ir(z,r);z.evaluate("document.querySelectorAll('.hr-aviso,#hrav,[class*=aviso]').forEach(e=>e.remove())");G_['contraste'](z,f'{w_} {cs} {r}',ruim,peq)
        if w_==360 or(w_>1000 and cs=='dark'):z.context.close();continue
        J(z,"window.CORTA=1;window.open=()=>null")   # o robô mexe à vontade sem subir nada
        for r in R_:
            for i in range(45):
                z.evaluate("(()=>{const o=JSON.parse(D0);for(const k in o)DADOS.B[k]=o[k];TELA.w=null;PROV.fecha();document.querySelector('.irp')?.remove();document.querySelector('#hrt')?.remove()})()");z.evaluate(f"IR('{r}')");Q="[...document.querySelectorAll('#app [data-a],#app .hr-chave')].filter(e=>e.offsetParent)"
                k=z.evaluate("i=>{const e="+Q+"[i];return e?(e.dataset.a||'chave')+'|'+(e.dataset.v||e.textContent.slice(0,14)):'fim'}",i)
                if k=='fim':break
                if (r,k) in vi:continue
                vi.add((r,k));z.evaluate("i=>{const e="+Q+"[i];if(e&&!e.disabled&&!e.dataset.segure)e.click()}",i);n+=1;z.wait_for_timeout(12);F="[...document.querySelectorAll('#folha:not([hidden]) [data-a]')].filter(e=>e.offsetParent&&!e.disabled&&!/^(fecha|sair)$/.test(e.dataset.a))"
                for j in range(min(z.evaluate(F+'.length'),9)):n+=z.evaluate("j=>{const e="+F+"[j];if(e){e.click();return 1}return 0}",j)
                t=z.evaluate("document.body.innerText")
                for m in('undefined','NaN','[object'):
                    if m in t and (r,k,m) not in vi:vi.add((r,k,m));ok(False,f'{w_} {r} {k}: "{m}" na tela')
        ok(n>150,f'robô {w_}: {n} toques sem erro');z.context.close()
    k2=J(q,"DADOS.B.clientes[1].lk||(PROV.S.linkc({id:'c1'}),DADOS.B.clientes[1].lk)");subiu(q);time.sleep(61)
    for cs in(0,1):
        z=cliente(U+'c/#rede-tres.'+k2,360,780,cs);z.wait_for_selector('text=Oi, Bruno!');G_['contraste'](z,'cliente',ruim,peq);foto(z,f'c5-{cs}');T(z,'[data-pix]');w(z,300);G_['contraste'](z,'cliente pix',ruim,peq)
        y=cliente(U+'site/?p=rede-tres',360,780,cs);y.wait_for_selector('[data-b]');T(y,'[data-b]');G_['contraste'](y,'site',ruim,peq);ok(J(y,'document.documentElement.scrollWidth-innerWidth')<1,'site cabe em 360 px')
        if J(z,'document.documentElement.scrollWidth-innerWidth')>0:ok(False,'página do cliente passa da tela')
    ok(not ruim,f'contraste de 4,5:1 {list(ruim.items())[:15]}');ok(not peq,f'nenhuma letra menor que 14 px {list(peq.items())[:10]}')
    # todas as telas, celular e computador
    for p,nm in((d,'pc'),(ap('dono@x.com',390,844,1,'',1),'cel')):
        p.wait_for_selector('#app main',timeout=15000)
        for r in J(p,"PROV.LD.filter(l=>EXTRA.ve(l[0])).map(l=>l[0])"):
            ir(p,'p/'+r);w(p,120);t=p.inner_text('main')
            for m in('undefined','NaN','null','xemplo','emonstra','imula','nstalação combinada'):
                if m in t:ok(False,f'{nm} {r}: "{m}" na tela')
            lar=J(p,'document.documentElement.scrollWidth-innerWidth')
            if lar>1:ok(False,f'{nm} {r}: passa {lar}px da tela')
            if PR and r in('inicio','rede','ajustes','resultado','clientes','caixa','chamados'):foto(p,f'{nm}-{r}')
        ir(p,'p/inicio');ok(True,nm+': todas as telas abertas');ok('R$ 0\n' not in p.locator('main .k',has_text='Entrou em 30').inner_text()+'\n','recebido de hoje entra nos 30 dias, a qualquer hora')
    ok(espera(d,"/Aberto em outra janela/.test(document.body.innerText)",500) is False,'aparelhos diferentes não se derrubam')
    # carga: 2.000 clientes
    s=ap('outro@x.com');s.wait_for_selector('#passos',timeout=15000);J(s,"""(()=>{const B=DADOS.B;B.bairros=['Centro'];B.planos.push({id:'p1',mega:300,preco:80});for(let i=0;i<40;i++)B.caixas.push({id:'Caixa '+(i+1),bairro:'Centro',portas:48});for(let i=0;i<2000;i++){B.clientes.push({id:'c'+i,nome:'Fulano de Tal '+i,tel:'74 99999-'+String(1000+i),bairro:'Centro',rua:'Rua '+i,plano:'p1',cx:'Caixa '+(i%40+1),porta:i/40+1|0,sinal:-20,equip:{m:'Roteador',s:'x'+i},desde:Date.now(),st:'ativo',dv:10});for(let m=0;m<8;m++)B.faturas.push({id:'f'+i+'m'+m,c:'c'+i,valor:80,venc:Date.now()+(m?-30*m:5)*864e5,...(m?{pago:Date.now()-30*m*864e5,forma:'Pix',rec:80}:{})})}DADOS.salvar()})()""");t0=time.time();w(s,2000);ok(espera(s,'PROVR_BASE.no()&&PROVR_BASE.pend===0',120000),f'18 mil registros subiram em {time.time()-t0:.0f} s')
    s.reload();t0=time.time();s.wait_for_selector('#app main',timeout=30000);t1=time.time()-t0;r=J(s,"(()=>{location.hash='#/p/clientes';const m=[];for(let i=0;i<5;i++){const a=performance.now();PROV.render(1);m.push(performance.now()-a)}return Math.max(...m)})()");g=J(s,"(()=>{const a=performance.now();DADOS.B.clientes[5].rua='z';DADOS.salvar();return new Promise(k=>setTimeout(()=>k(performance.now()-a-25),25))})()");ok(t1<6 and r<400 and g<400,f'com 2 mil clientes: abre em {t1:.1f} s, desenha em {r:.0f} ms, guarda em {g:.0f} ms')
    b.close()
except Exception as e:print(str(e)[:600]);import traceback;print(traceback.extract_tb(e.__traceback__)[1].line[:500] if len(traceback.extract_tb(e.__traceback__))>1 else traceback.extract_tb(e.__traceback__)[0].line[:500]);er.append('parou')
finally:
    wr.terminate();shutil.rmtree(tmp,ignore_errors=True)
print('TUDO CERTO' if not er else 'COM ERRO:\n'+'\n'.join(er[:30]));sys.exit(1 if er else 0)
