# Barão sem o cartão "Feliz aniversário, Jesus!", mesmo com a chave de Natal ligada na loja (pedido do Hangel, 29/12/2026). python3 teste/sem-natal.py [pasta]
s=open('teste/dono-gmail.py').read();j=s.index('\nasync def m():\n');exec(s[:j]);cab=s[j:s.index("    x=await ap(K['bom']);await x.goto")]
corpo='''
    N="()=>[!!document.querySelector('#hrnCartao'),!!document.querySelector('#hrnLuzes'),/Jesus/.test(document.body.innerText)].join()"
    d=await ap(K['ruim'],1366,768);await d.goto(B+'/barao-treino/dono');await d.click('#g');await d.wait_for_url('**/barao-treino/?instalar*',timeout=20000);await d.wait_for_timeout(5000)
    await d.evaluate("()=>{document.querySelector('#hrin .in-x')?.click();S.loja.natal=true;save();render()}");await d.wait_for_timeout(1500);r=await d.evaluate(N);ok('painel limpo com a chave ligada',r=='false,false,false' or r)
    await d.evaluate("setView('cliente')");await d.wait_for_timeout(3000);await f(d,'sn-note');fr=[x for x in d.frames if x!=d.main_frame]
    for x in [d]+fr: r=await x.evaluate(N);ok('cardápio do cliente limpo',r=='false,false,false' or r)
    z=await ap(K['bom'],390,844);await z.goto(B+'/barao-treino/#delivery');await z.wait_for_timeout(5000);r=await z.evaluate(N);ok('celular do cliente limpo',r=='false,false,false' or r);await f(z,'sn-cel')
    r=await d.evaluate("[new Date(2026,11,25),new Date(2026,11,26),new Date(2027,0,3),new Date(2027,10,1)].map(x=>NTE(x)).join()");ok('luzinhas só de novembro a 25/12',r=='true,false,false,true' or r)
    r=await d.evaluate("()=>{const a=S.loja.nome;S.loja.nome='Outra';NT.aplica();const v=!!document.querySelector('#hrnLuzes');S.loja.nome=a;NT.aplica();return v}");ok('outras lojas seguem como estavam',r is True)
    ok('sem erro',not er or er[:4]);await b.close()
asyncio.run(m())
'''
exec(cab+corpo.lstrip('\n'))
