# As telas com a casa cheia: 5.000 clientes, 10.000 pedidos na noite, 400 mesas abertas e 120 pedidos na cozinha. Mede cada tela sem gravar nada na loja. Antes: como em dono-gmail.py. Uso: python3 teste/casa-cheia.py [pasta]
s=open('teste/dono-gmail.py').read();j=s.index('\nasync def m():\n');exec(s[:j]);cab=s[j:s.index("    x=await ap(K['bom']);await x.goto")]
corpo='''
    d=await ap(K['ruim'],1366,768);await d.goto(B+'/barao-treino/dono');await d.click('#g');await d.wait_for_url('**/barao-treino/?instalar*',timeout=20000);await d.wait_for_timeout(5000)
    await d.evaluate("""()=>{document.querySelector('#hrin .in-x')?.click();document.querySelector('#exQ [data-x=para]').click();window.save=()=>{};LS.setItem('pc_palco_garcom','aqui');LS.setItem('pc_palco_cozinha','aqui');const t=Date.now(),P=S.produtos.filter(p=>!p.grupos.length),it=(i,st)=>({...montaItem(P[i%P.length],1+i%3),status:st});
      const m0=S.mesas.find(m=>!m.teste);S.mesas=[...Array(400)].map((_,i)=>({...m0,n:i+1,codigo:'zz'+i,status:'aberta',abertaEm:t-36e5+i*5e3,pags:[],garcom:S.garcons[i%2].nome}));
      const o=S.pedidos.find(p=>p.tipo==='mesa');S.pedidos=[...Array(10000)].map((_,i)=>{const viv=i>=9200,co=i>=9880;return{...o,id:20000+i,ex:0,mesa:i%400+1,em:t-(10000-i)*1800,aceito:t-(10000-i)*1800,fechado:!viv,itens:[it(i,co?'novo':'entregue'),it(i+7,co?'novo':'entregue')]}});
      const v=S.vendas[S.vendas.length-1];S.vendas=[...S.vendas,...[...Array(4600)].map((_,i)=>({...v,id:'zz'+i,num:9e4+i,em:t-(4600-i)*3900,ex:0}))];S.chamados=[...Array(25)].map((_,i)=>({id:'zc'+i,mesa:i+1,tipo:'garcom',em:t-i*4e3,ok:false}))}""")
    T="""async([v,tab,x])=>{if(v==='painel'){SS.setItem('pc_dono','1');ui.pn.tab=tab}else SS.removeItem('pc_dono');ui.view=v;if(x)eval(x);render();const l=[];for(let i=0;i<3;i++){const a=performance.now();render();document.body.offsetHeight;l.push(performance.now()-a);await new Promise(r=>setTimeout(r,30))}return[Math.round(Math.min(...l)),document.querySelectorAll('#app *').length]}"""
    for nome,a in [('Venda',['caixa','',"ui.cx.aba='venda'"]),('Pedidos do caixa',['caixa','',"ui.cx.aba='pedidos'"]),('Mesas e contas',['caixa','',"ui.cx.aba='contas'"]),('Garçom',['garcom','',"ui.gar.user='Ana'"]),('Cozinha',['cozinha','',"ui.coz.tv=0"]),('TV',['cozinha','',"ui.coz.tv=1"]),('Dono, início',['painel','inicio','']),('Dono, pedidos',['painel','pedidos','']),('Dono, relatórios',['painel','relatorios',''])]:
      ms,el=await d.evaluate(T,a);ok(f'{nome}: {ms} ms, {el} peças',ms<=250 or ms);await f(d,'cc-'+a[0]+a[1]+str(len(nome)))
    ok('sem erro',not er or er[:5]);await b.close()
asyncio.run(m())
'''
exec(cab+corpo.lstrip('\n'))
