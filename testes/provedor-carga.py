# Quantos clientes as telas do provedor aguentam: tempo de cada tela com 500, 2.000, 5.000 e 10.000 clientes e 12 faturas por cliente (processador 4x mais lento, como celular simples).
import http.server,threading,functools,os
from playwright.sync_api import sync_playwright
RZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=RZ));threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_port}/provedor/#/p/inicio'
ENCHE="""N=>{const B=DADOS.B,D=864e5,h=PROV.hj(),m=B.clientes.filter(c=>!c.eu&&c.st=='ativo');DADOS.salvar=()=>{};B.caixas=Array.from({length:Math.ceil(N/14)},(_,i)=>({...B.caixas[i%12],id:'Caixa '+(i+1),portas:16}));B.clientes=Array.from({length:N},(_,i)=>({...m[i%m.length],id:'k'+i,nome:m[i%m.length].nome+' '+i,cx:'Caixa '+(1+(i/14|0)),porta:1+i%14,aviso:undefined}));let z=0;for(const l of[B.os,B.conv||[],B.chegou||[],B.quer||[]])for(const o of l)if(o.c&&typeof o.c==='string')o.c='k'+(z++%N);B.quedas=[];B.faturas=[];for(let i=0;i<N;i++)for(let k=0;k<12;k++){const v=h-(k*30-(i%28)+8)*D;B.faturas.push({id:'q'+i+'_'+k,c:'k'+i,valor:89.9,venc:v,...(k||i%12?v<h?{pago:v+D,forma:'Pix'}:{}:{})})}PROV.render()}"""
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for lento,w,h in((4,390,844),(1,1366,768)):
        for N in(500,2000,5000,10000):
            c=b.new_context(viewport={'width':w,'height':h},service_workers='block');c.route('**/*workers.dev/**',lambda r:r.abort());p=c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)[:100]));p.goto(U);p.wait_for_timeout(1200);p.evaluate(ENCHE,N);s=c.new_cdp_session(p);s.send('Emulation.setCPUThrottlingRate',{'rate':lento})
            r=p.evaluate("""async()=>{const o={};for(const v of['inicio','clientes','cobrancas','chamados','rede','cuidar','chegou','resultado','relatorios']){location.hash='#/p/'+v;await new Promise(r=>setTimeout(r,250));const t=performance.now();PROV.render(1);document.body.offsetHeight;o[v]=Math.round(performance.now()-t)}return o}""")
            print('celular simples' if lento>1 else 'notebook',N,'clientes: pior',max(r.values()),'ms',r,er[:2],flush=True);c.close()
    b.close()
