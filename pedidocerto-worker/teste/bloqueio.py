# Avisos na tela de bloqueio pela nuvem: quem recebe, "Tô indo" sem abrir o app, primeiro leva, 2 min sem ninguém ir, pausa.
# Antes: pôr em .dev.vars ADMIN_TOKEN e AVISO_HOST_TESTE=127.0.0.1:8790; npm run dev. Uso, em pedidocerto-worker: python3 teste/bloqueio.py
import asyncio,json,os,base64,random,threading,http.server
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes,serialization as se
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
exec(open('teste/aparelhos.py').read().split('async def m():')[0].replace(".split('=')[1].strip()",".split('ADMIN_TOKEN=')[1].split('\\n')[0].strip()"))
b64=lambda x:base64.urlsafe_b64encode(x).decode().rstrip('=');K=ec.generate_private_key(ec.SECP256R1());PUB=K.public_key().public_bytes(se.Encoding.X962,se.PublicFormat.UncompressedPoint);AU=os.urandom(16);got=[]
hk=lambda s,i,n,l:HKDF(hashes.SHA256(),l,s,n).derive(i)
def abre(c):
  s,p=c[:16],c[21:86];z=K.exchange(ec.ECDH(),ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(),p));i=hk(AU,z,b'WebPush: info\0'+PUB+p,32)
  return json.loads(AESGCM(hk(s,i,b'Content-Encoding: aes128gcm\0',16)).decrypt(hk(s,i,b'Content-Encoding: nonce\0',12),c[86:],None).rstrip(b'\x02'))
class H(http.server.BaseHTTPRequestHandler):
  def do_POST(s):got.append((s.path[1:],abre(s.rfile.read(int(s.headers['Content-Length'])))));s.send_response(201);s.end_headers()
  def log_message(*a):0
threading.Thread(target=http.server.HTTPServer(('127.0.0.1',8790),H).serve_forever,daemon=True).start()
POST="async([u,d])=>{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});return [r.status,await r.json()]}"
async def m():
  L='bar-'+str(random.randint(1000,9999));r=adm('lojas',{'loja':L,'nome':'Bar Teste','ramo':'bar'})
  async with P() as p:
    b=await p.chromium.launch()
    async def ap(w=390,h=844):
      c=await b.new_context(viewport={'width':w,'height':h},color_scheme='dark');g=await c.new_page();g.on('pageerror',lambda e:print('ERRO',e));return g
    async def liga(g,link,nome): await g.goto(link);await g.fill('#n',nome);await g.click('button');await g.wait_for_timeout(1500)
    sub=lambda x,**k:['api/aviso',{'sub':{'endpoint':'http://127.0.0.1:8790/'+x,'keys':{'p256dh':b64(PUB),'auth':b64(AU)}},**k}]
    d=await ap(1366,768);await liga(d,r['linkDono'],'Dono');await d.evaluate("S.loja.respeitarHorario=false;S.garcons.push({nome:'Ana',pinH:S.donoH},{nome:'João',pinH:S.donoH});save()");await d.wait_for_timeout(600);link=await d.evaluate('PC.linkEquipe')
    a=await ap();await liga(a,link,'celular da Ana');j=await ap();await liga(j,link,'celular do João');z=await ap();await liga(z,link.replace('v=garcom','v=cozinha'),'cozinha')
    await a.evaluate("fetch('api/aviso').then(r=>r.json())")
    for g,x in ((a,sub('ana',quem='Ana')),(j,sub('joao',quem='João')),(z,sub('cozinha')),(d,sub('dono'))): ok('inscreve '+x[1]['sub']['endpoint'][-7:],(await g.evaluate(POST,x))[0]==200)
    async def novos(ms=900): await d.wait_for_timeout(ms);n=list(got);got.clear();return n
    await d.evaluate("abrirMesa(1)");await novos();cod=await d.evaluate("mesaByN(1).codigo");c=await ap();await c.goto(B+f'/{L}/m/{cod}');await c.wait_for_timeout(1500);await c.evaluate("chamar(1,'garcom')");n=await novos();print(n[:1])
    ok('chama os dois garçons, e só eles',sorted(x[0] for x in n)==['ana','joao']);v=n[0][1];ok('com o botão Tô indo',v['vou'] and v['titulo']=='Mesa 1 está chamando')
    q=await a.evaluate(POST,['api/vou',{'id':v['vou'],'ep':'http://127.0.0.1:8790/ana'}]);print(q);n=await novos();ok('Ana assume sem abrir o app',q[1]['titulo']=='Mesa 1 é sua' and await d.evaluate("S.chamados[0].por==='Ana'"));ok('sai da tela do João, não da Ana',[x[0] for x in n]==['joao'] and n[0][1]['some']==1 and 'Ana está indo' in n[0][1]['titulo']);ok('cliente vê quem vem',await c.evaluate("S.chamados[0].por==='Ana'"))
    q=await j.evaluate(POST,['api/vou',{'id':v['vou'],'ep':'http://127.0.0.1:8790/joao'}]);ok('João chega depois: já tem quem vá','já está indo' in q[1]['titulo'] and await d.evaluate("S.chamados[0].por==='Ana'"))
    ok('ninguém assume no nome do outro',(await j.evaluate(POST,['api/vou',{'id':v['vou'],'ep':'http://127.0.0.1:8790/ana'}]))[1]=={'abra':1});ok('cliente não assume',(await c.evaluate(POST,['api/vou',{'id':v['vou'],'ep':'http://127.0.0.1:8790/ana'}]))[0]==403)
    await d.evaluate("S.chamados.push({id:'velho',mesa:1,tipo:'garcom',em:now()-118e3,ok:false});save()");n=await novos(4500);ok('ninguém foi em 2 min: avisa de novo',[x[1]['texto'] for x in n if x[0]=='joao'][-1:]==['Ninguém foi ainda. Toque para abrir'] and len([x for x in n if x[0]=='joao'])==2);n=await novos(2500);ok('e só uma vez',n==[])
    await d.evaluate("S.chamados.forEach(c=>c.ok=true);save()");await novos();await j.evaluate(POST,sub('joao',quem='João',pausa=True));await d.evaluate("S.chamados.push({id:'coz1',tipo:'equipe',de:'Cozinha',motivo:'Retirar pedido',em:now(),ok:false});save()");n=await novos();ok('em pausa não recebe',[x[0] for x in n]==['ana'] and n[0][1]['titulo']=='Cozinha está chamando')
    await d.evaluate("S.pedidos.push({id:555555,tipo:'mesa',mesa:1,origem:'garçom Ana',em:now(),itens:[{pid:'b1',nome:'Chopp',preco:9,qtd:1,adics:[],tirar:[],obs:'',setor:'bar',status:'preparo'}]});save()");await novos();await z.evaluate("kds(555555,'0','pronto')");n=await novos();ok('pedido pronto avisa',[x[1]['titulo'] for x in n]==['Mesa 1: pedido pronto']);q=await a.evaluate(POST,['api/vou',{'id':'p555555','ep':'http://127.0.0.1:8790/ana'}]);ok('Ana leva',await d.evaluate("S.pedidos[0].itens[0].leva==='Ana'"))
    await d.evaluate("S.pagamentos.push({id:'pg1',mesa:1,valor:conta(mesaByN(1)).resta,forma:'Pix',por:'Caixa',em:now()});save()");n=await novos();ok('pagou: vá agradecer',any('agradeça' in x[1]['texto'] for x in n));await c.evaluate("PCAtende.daNota(1,2)");n=await novos();ok('nota baixa avisa',[x[1]['titulo'] for x in n]==['Mesa 1 deu nota 2']);ok('sem nome de cliente nos avisos',all('Bia' not in json.dumps(x) for x in n))
    q=await a.evaluate(POST,['api/aviso',{'teste':'http://127.0.0.1:8790/ana'}]);n=await novos(7500);ok('teste chega depois de 6 s',[x[1]['tag'] for x in n]==['teste']);ok('não testa no celular do outro',(await j.evaluate(POST,['api/aviso',{'teste':'http://127.0.0.1:8790/ana'}]))[0]==400);await b.close()
asyncio.run(m())
