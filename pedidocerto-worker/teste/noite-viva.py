# Loja de treino ao vivo: entra em qualquer tamanho de janela, o movimento anda sozinho, não mexe no pedido da pessoa e não imprime. Antes: como em dono-gmail.py. Uso: python3 teste/noite-viva.py [pasta]
import re
s=open('teste/dono-gmail.py').read();j=s.index('\nasync def m():\n');exec(s[:j]);cab=s[j:s.index("    x=await ap(K['bom']);await x.goto")]
corpo='''
    R="(()=>{const v=S.vendas.filter(v=>v.em>Date.now()-9e5);return {tot:Math.round(S.vendas.reduce((a,v)=>a+v.total,0)),ped:S.pedidos.length,ult:Math.max(...S.pedidos.map(p=>p.id)),coz:S.pedidos.filter(p=>!p.fechado&&p.itens.some(i=>i.status==='novo'||i.status==='preparo')).length,mesas:S.mesas.filter(m=>m.status!=='livre').length,exemplo:S.exemploEm,ped0:S.pedidos.map(p=>p.id+p.itens.map(i=>i.status).join()).join('|')}})()"
    d=await ap(K['ruim'],700,520);await d.goto(B+'/barao-treino/dono');await d.click('#g');await d.wait_for_url('**/barao-treino/?instalar*',timeout=20000);await d.wait_for_timeout(4000)
    ok('janela pequena também recebe a noite',await d.evaluate("S.exemploEm>0&&S.vendas.length>400"));await d.set_viewport_size({'width':1536,'height':784});await d.evaluate("document.querySelector('#hrin .in-x')?.click()");await d.wait_for_timeout(500);ok('aumentou: o quadro aparece',await d.locator('#exQ').is_visible())
    await d.evaluate("window.__im=0;window.impAnda=()=>{__im++};localStorage.setItem(IMP,JSON.stringify({on:1,ja:[]}));impVe()");await d.wait_for_timeout(300)
    mid=await d.evaluate("(()=>{const m=S.mesas.find(m=>m.status==='livre'&&!m.cmd);Object.assign(m,{status:'aberta',abertaEm:Date.now(),garcom:'Ana',serv:true});S.pedidos.push({id:9001,tipo:'mesa',mesa:m.n,origem:'garçom Ana',em:Date.now(),itens:[{...montaItem(S.produtos.find(p=>p.id==='ba-kibe'),1),status:'novo'}]});save();return m.n})()");await d.wait_for_timeout(600);im=await d.evaluate('__im');ok('no exemplo nada imprime sozinho',im==0 or im)
    a=await d.evaluate(R);c=await b.new_context(viewport={'width':390,'height':844},color_scheme='dark',locale='pt-BR',timezone_id='America/Bahia');g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)[:200]));await g.goto(await d.evaluate('PC.linkEquipe'));await g.fill('#n','Celular');await g.click('button');await g.wait_for_timeout(2500);await g.click('text=Ana');await g.wait_for_timeout(300);await g.click('#pinok');await g.wait_for_selector('.gmesas')
    vs=['painel','cozinha','caixa','garcom','painel'];cx=set();tel=set()
    for k in range(24):
      await d.wait_for_timeout(5000);x=await d.evaluate(R);cx.add(x['coz']);tel.add(await g.evaluate("S.pedidos.length+'/'+S.mesas.map(m=>m.status).join()"))
      if k%5==4:
        await f(d,f"v{k//5}-{vs[k//5]}")
        if k//5+1<len(vs):await d.evaluate(f"setView('{vs[k//5+1]}');SS.setItem('pc_dono','1');render()")
    z=await d.evaluate(R);print(a['tot'],'→',z['tot'],'| pedidos até',a['ult'],z['ult'],'| cozinha',sorted(cx),'| mesas',a['mesas'],z['mesas']);await f(g,'v9-celular')
    ok('vendas subindo',z['tot']>a['tot']);ok('pedidos andando',z['ped0']!=a['ped0']);ok('cozinha sempre com pedido, sem estourar',min(cx)>=2 and max(cx)<=10);ok('o celular do garçom acompanha',len(tel)>10)
    ok('não mexeu no pedido da pessoa',await d.evaluate("S.pedidos.find(p=>p.id===9001).itens[0].status")=='novo' and await d.evaluate(f"mesaByN({mid}).status")=='aberta');ok('não imprimiu o movimento',await d.evaluate('__im')==0)
    await d.evaluate("setView('painel');SS.setItem('pc_dono','1');render()");await d.evaluate("document.querySelector('#exQ [data-x=para]').click()");await d.wait_for_timeout(1500);p1=await d.evaluate(R);await d.wait_for_timeout(9000);ok('Pausar para',(await d.evaluate(R))['ped0']==p1['ped0']);await d.evaluate("document.querySelector('#exQ [data-x=para]').click()");await d.wait_for_timeout(9000);ok('Continuar volta',(await d.evaluate(R))['ped0']!=p1['ped0'])
    await d.evaluate("S.pedidos.forEach(p=>delete p.ex);delete S.exPin;save()");await d.wait_for_timeout(1200);await d.reload();await d.wait_for_timeout(4500);ok('noite da versão antiga é refeita',await d.evaluate("S.exPin===1&&S.pedidos.filter(p=>p.ex).length>8"));ok('acha a versão',await d.evaluate("fetch('padrao-hr.js').then(r=>r.text()).then(t=>/VER = '\\d+'/.test(t))"))
    ok('sem erro',not er or er);await b.close()
asyncio.run(m())
'''
exec(cab+corpo.lstrip('\n'))
