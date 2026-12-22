# Antes: node teste/seguranca.js chaves .chaves-teste.json; pôr em .dev.vars CHAVES_LOGIN_TESTE='<lista chaves>' e AVISO_HOST_TESTE=127.0.0.1:8790; npm run dev
import asyncio,json,random,threading,http.server
exec(open('teste/aparelhos.py').read().split('async def m():')[0].replace(".split('=')[1].strip()",".split('ADMIN_TOKEN=')[1].split('\\n')[0].strip()"))
K=json.load(open('.chaves-teste.json'));got=[]
class H(http.server.BaseHTTPRequestHandler):
  def do_POST(s):got.append((s.path,s.headers['Authorization'][:8],s.headers['Content-Encoding'],len(s.rfile.read(int(s.headers['Content-Length'])))));s.send_response(410 if 'morto' in s.path else 201);s.end_headers()
  def log_message(*a):0
threading.Thread(target=http.server.HTTPServer(('127.0.0.1',8790),H).serve_forever,daemon=True).start()
POST="async([u,d])=>{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});return [r.status,await r.json()]}"
async def m():
  L='padaria-'+str(random.randint(1000,9999))
  async with P() as p:
    b=await p.chromium.launch(args=['--kiosk-printing'])
    async def ap(w=390,h=844,t='dark'):
      g=await(await b.new_context(viewport={'width':w,'height':h},color_scheme=t)).new_page();g.on('pageerror',lambda e:print('ERRO',e,(e.stack or '')[:400]));return g
    a=await ap();await a.goto(B+'/admin/');await a.fill('#senha','errada');await a.click('#fe button');await a.wait_for_timeout(500);ok('painel: senha errada não entra',await a.evaluate("$('dentro').hidden"))
    await a.fill('#senha',T);await a.click('#fe button');await a.wait_for_timeout(600);await a.fill('#nome','Padaria São José');ok('endereço sugerido',await a.input_value('#end')=='padaria-sao-jose' );await a.fill('#end',L);await a.select_option('#ramo','padaria');await a.fill('#email','Dono@gmail.com');await a.screenshot(path='A1.png');await a.click('#fn button');await a.wait_for_timeout(1500);await a.screenshot(path='A2.png');ok('criou pelo celular','/dono' in await a.inner_text('#res'))
    d=await ap(1366,768);await d.goto(B+'/'+L+'/dono');await d.wait_for_timeout(700)
    ok('outro Gmail não entra',(await d.evaluate(POST,['api/dono',{'token':K['ruim']}]))[0]==403);ok('token falso não entra',(await d.evaluate(POST,['api/dono',{'token':K['bom'][:-9]+'AAAAAAAAA'}]))[0]==403)
    ok('Gmail certo entra',(await d.evaluate(POST,['api/dono',{'token':K['bom']}]))[0]==200);await d.goto(B+'/'+L+'/#v=cozinha');await d.wait_for_timeout(1500);ok('é o dono, padaria nova',await d.evaluate("PC.papel==='dono'&&S.loja.ramo==='padaria'"))
    await d.evaluate("S.loja.respeitarHorario=false;save()");await d.wait_for_timeout(500)
    s={**K['sub']};i=lambda x:{'sub':{**s,'endpoint':'http://127.0.0.1:8790/'+x}}
    ok('chave de aviso',await d.evaluate("fetch('api/aviso').then(r=>r.json()).then(j=>j.chave.length===87)"));ok('inscreve dono',(await d.evaluate(POST,['api/aviso',i('dono')]))[0]==200);await d.evaluate(POST,['api/aviso',i('morto')]);ok('endereço estranho recusado',(await d.evaluate(POST,['api/aviso',{'sub':{**s,'endpoint':'https://mal.com/x'}}]))[0]==400)
    # impressão: conta quantas vezes o iframe chama print
    await d.evaluate("window._pr=[];const _a=document.body.appendChild.bind(document.body);document.body.appendChild=e=>{if(e.tagName==='IFRAME'){_pr.push(e.srcdoc);const o=e.onload;e.onload=()=>{e.contentWindow.print=()=>setTimeout(()=>e.contentWindow.onafterprint(),50);o()}}return _a(e)};impLiga(true)")
    c=await ap();await c.goto(B+'/'+L+'/');await c.wait_for_timeout(1000);ok('inscreve cliente',(await c.evaluate(POST,['api/aviso',i('cliente')]))[0]==200)
    for j in range(2):
      await c.evaluate("(()=>{for(const k in _tv)delete _tv[k];const p=S.produtos.find(x=>x.nome==='Café com leite')||S.produtos[0];const ad=p.grupos.filter(g=>g.min).map(g=>({grupo:g.nome,nome:g.opcoes[0].nome,preco:g.opcoes[0].preco}));ui.cli.cart=[{pid:p.id,nome:p.nome,preco:p.preco,setor:p.setor,qtd:10,adics:ad,tirar:[],obs:'<b>teste</b>'}];checkout();$('#dnome').value='Bia';$('#dtel').value='74999990000';$('#dtipo').value='retirada';$('#dok').checked=true;$('#dpag').value='Dinheiro';confirmaDelivery()})()");await c.wait_for_timeout(1800)
    await c.screenshot(path='A3.png');print(await d.evaluate('[_pr.length,impFila,impIndo,impAuto(),LS.getItem(IMP),S.pedidos.length,(_pr[0]||"").slice(-420)]'));ok('imprimiu os 2 pedidos, 1 vez cada',await d.evaluate("_pr.length===2&&!_pr[0].includes('<b>teste')&&_pr[0].includes('Bia')"));await d.evaluate("render();render()");await d.wait_for_timeout(300);ok('não repete',await d.evaluate("_pr.length===2"));open('/tmp/tk.html','w').write(await d.evaluate('_pr[0]'))
    await d.screenshot(path='A4.png');g=[x[0] for x in got];ok('aviso chegou ao dono 2x',g.count('/dono')==2);ok('inscrição morta sai',g.count('/morto')==1);ok('cifrado e assinado',all(x[1].startswith('vapid t=') and x[2]=='aes128gcm' for x in got))
    await d.evaluate("S.pedidos.at(-1).itens.forEach(i=>i.status='pronto');save()");await d.wait_for_timeout(900);ok('cliente avisado do pronto',[x[0] for x in got].count('/cliente')==1)
    await a.evaluate(f"api('/{L}/email',{{email:'novo@gmail.com'}})");await d.wait_for_timeout(1500);ok('trocar o Gmail desconecta o dono antigo',await d.evaluate("!PC.equipe"))
    t=await ap(302,520,'light');await t.goto('file:///tmp/tk.html');await t.screenshot(path='A5.png');await b.close()
asyncio.run(m())
