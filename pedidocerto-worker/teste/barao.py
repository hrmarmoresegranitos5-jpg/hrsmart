# Loja real do Barão, do zero: abre com a marca dele, sem nada de demonstração, e uma mesa inteira até pagar. Uso (com npm run dev): python3 teste/barao.py [pasta]
import sys
exec(open('teste/aparelhos.py').read().split('async def m():')[0]);D=sys.argv[1] if len(sys.argv)>1 else ''
async def m():
  adm('lojas/barao/apagar',{'confirma':'barao'});r=adm('lojas',{'loja':'barao','nome':'Barão Chopp Bar','ramo':'bar'});ok('cria a loja','linkDono' in r or r)
  async with P() as p:
    b=await p.chromium.launch();ER=[]
    async def ap(w=390,h=844):
      c=await b.new_context(viewport={'width':w,'height':h},color_scheme='dark',locale='pt-BR',timezone_id='America/Bahia');g=await c.new_page();g.on('pageerror',lambda e:ER.append(str(e)[:200]));g.on('response',lambda x:x.status>=400 and 'sw.js' not in x.url and ER.append(f'{x.status} {x.url}'));return g
    async def liga(g,l,n): await g.goto(l);await g.fill('#n',n);await g.click('button');await g.wait_for_timeout(1800)
    f=lambda g,n:g.screenshot(path=f'{D}/{n}.png') if D else asyncio.sleep(0)
    d=await ap(1366,768);await liga(d,r['linkDono'],'Notebook do caixa')
    ok('marca do Barão',await d.evaluate("S.loja.nome==='Barão Chopp Bar'&&S.loja.ramo==='bar'&&S.loja.cor==='#e0a030'&&S.marca.img.logo==='lojas/barao-logo.jpg'&&/Rodolfo/.test(S.loja.endereco)&&S.produtos.length===70&&S.produtos[0].nome==='Caneca Barão'&&S.produtos.find(p=>p.id==='ba-csol').preco===45"))
    ok('nada de demonstração',await d.evaluate("!window.MARCA_AVISO&&!S.garcons.length&&!S.vendas.length&&!S.loja.shows.length&&!S.produtos.some(p=>p.hh)&&S.loja.modulos.happy===false&&!S.donoPin"))
    ok('logo abre',await d.evaluate("fetch('lojas/barao-logo.jpg').then(r=>r.ok&&/image/.test(r.headers.get('content-type')))"));ok('marca de exemplo não abre',await d.evaluate("fetch('lojas/barao.js').then(r=>r.text()).then(t=>t==='')"))
    mf=await d.evaluate("fetch('manifest.json').then(r=>r.json())");ok('ícone e nome do aplicativo',mf['short_name']=='Barão' and 'barao-512' in mf['icons'][1]['src'])
    await d.wait_for_timeout(900);await f(d,'dono')
    link=await d.evaluate('PC.linkEquipe');await d.evaluate("S.loja.respeitarHorario=false;S.loja.pixChave=pixArruma('74 99921-0000');S.garcons.push({nome:'Ana',pinH:S.donoH});S.mesas[0].status='aberta';S.mesas[0].abertaEm=now();save()");await d.wait_for_timeout(600)
    cod=await d.evaluate('S.mesas[0].codigo');c=await ap();await c.goto(B+'/barao/m/'+cod);await c.wait_for_timeout(2500);h=await c.content()
    ok('prévia do WhatsApp','Cardápio · Barão Chopp Bar' in h and 'barao-previa.jpg' in h);ok('cliente abre pela mesa',await c.evaluate("ui.view==='cliente'&&!document.querySelector('.avdemo')"));await c.evaluate("document.getElementById('barAb')&&document.getElementById('barAb').remove()");await f(c,'cliente')
    await c.evaluate("ui.cli.cart=[montaItem(S.produtos.find(p=>p.id==='ba-caneca'),2,{}),montaItem(S.produtos.find(p=>p.id==='ba-kibe'),1,{})];enviarPedido('cli')");await c.wait_for_timeout(1200)
    await c.fill('#mbox input','Bia');await c.click('text=Pedir na minha comanda');await c.wait_for_timeout(1500)
    if await c.evaluate("!S.pedidos.length"): print('     tela:',(await c.inner_text('#mbox'))[:300].replace('\n',' | '));await f(c,'trava')
    ok('celular novo espera a equipe',await d.evaluate("S.pedidos.length===0&&PCLibera.grupos().length===1"));await f(c,'esperando');await d.evaluate('PCLibera.sim(PCLibera.grupos()[0].id)');await d.wait_for_timeout(700)
    ok('pedido chega ao caixa',await d.evaluate("S.pedidos.length===1&&esperaAc(S.pedidos[0])"));await d.evaluate("ui.cx.aba='pedidos';setView('caixa')");await d.wait_for_timeout(700);await f(d,'caixa')
    tv=await ap(1920,1080);await liga(tv,link.replace('v=garcom','v=cozinha'),'TV da cozinha');g=await ap();await liga(g,link,'Celular da Ana');await f(g,'garcom')
    await d.evaluate('cxAceita(S.pedidos[0].id)');await tv.wait_for_timeout(1000);ok('aceito, aparece na TV',await tv.evaluate("!!document.querySelector('.kc')"));await f(tv,'tv')
    await c.evaluate("chamar(1,'garcom')");await g.wait_for_timeout(900);ok('garçom recebe o chamado',await g.evaluate("S.chamados.some(x=>!x.ok&&x.mesa===1)"))
    ok('sem erro nas telas',not ER or ER);adm('lojas/barao/pausar',{});await c.wait_for_timeout(800);await c.goto('about:blank');await c.goto(B+'/barao/');ok('pausada para o cliente','fora do ar' in await c.inner_text('body'));await d.reload();await d.wait_for_timeout(1200);ok('dono continua arrumando com ela pausada',await d.evaluate("PC.papel==='dono'&&S.produtos.length>5"))
    await b.close()
asyncio.run(m())
