# Botão Atualizar com animação: já é a mais nova, versão nova de verdade (resposta trocada no teste), sem internet, venda aberta preservada. Antes: como em dono-gmail.py. Uso: python3 teste/atualizar.py [pasta]
s=open('teste/dono-gmail.py').read();j=s.index('\nasync def m():\n');exec(s[:j]);cab=s[j:s.index("    x=await ap(K['bom']);await x.goto")]
corpo='''
    for nome,L,A,bt,cor in(('note',1366,768,'#phV','light'),('cel',390,844,'#phVM','dark')):
      d=await ap(K['ruim'],L,A);await d.emulate_media(reduced_motion='no-preference',color_scheme=cor);await d.goto(B+'/barao-treino/dono');await d.click('#g');await d.wait_for_url('**/barao-treino/?instalar*',timeout=20000);await d.wait_for_timeout(5500);await d.evaluate("document.querySelector('#hrin .in-x')?.click();document.querySelector('#exQ [data-x=para]')?.click();setView('caixa');ui.pdv.cart=[montaItem(S.produtos.find(p=>p.id==='ba-agua'),2)];render()");await d.wait_for_timeout(300)
      await d.locator(bt).scroll_into_view_if_needed();await f(d,f'at-{nome}-0');q=await d.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.height>=44,r.top>=0&&r.bottom<=innerHeight]}",bt);ok(f'{nome}: botão à vista e fácil de tocar',all(q) or q)
      if nome=='note':ok('menu inteiro cabe, com o Dono',await d.evaluate("(()=>{const s=document.querySelector('#phSelo').getBoundingClientRect(),e=document.querySelector('#exQ').getBoundingClientRect(),o=document.querySelector('#demo button[data-v=painel]').getBoundingClientRect();return o.top>=e.bottom&&s.top>=o.bottom-8&&s.bottom<=innerHeight+8})()"))
      await d.click(bt)
      for k in range(5):await d.wait_for_timeout(260);await f(d,f'at-{nome}-{k+1}')
      ok(f'{nome}: já é a mais nova, com visto','Tudo em dia' in await d.inner_text('#pcAtu') and await d.evaluate("document.querySelector('#pcAtu').classList.contains('visto')"));await d.wait_for_timeout(1400);ok(f'{nome}: volta sozinho',await d.locator('#pcAtu').count()==0)
      await d.context.set_offline(True);await d.click(bt);await d.wait_for_timeout(1000);ok(f'{nome}: sem internet avisa','Sem internet' in await d.inner_text('#pcAtu'));await d.context.set_offline(False);await d.wait_for_timeout(2500)
      await d.evaluate("(()=>{const F=window.fetch;window.fetch=(u,o)=>String(u).includes('padrao-hr.js?nc=')?Promise.resolve(new Response(`const VER = '999'`)):F(u,o)})()");
      if nome=='note':
        ok('em dia: sem botão e sem janela',await d.locator('#phAtu').count()==0 and not await d.locator('#hrlj-n').is_visible() and (await d.inner_text('#phSelo')).strip()=='Versão '+await d.evaluate('HRLoja.versao'));await d.evaluate("HRLoja._conf()");await d.wait_for_timeout(2200);await f(d,'at-novo');ok('versão nova: só a linha da versão vira Atualizar',await d.locator('#phAtu').count()==0 and not await d.locator('#hrlj-n').is_visible() and (await d.inner_text('#phSelo')).strip()=='Atualizar' and await d.evaluate("document.querySelector('#phSelo').getBoundingClientRect().height")<50)
      await d.evaluate('window.__v=1');import time;t=time.time();await d.click(bt);await d.wait_for_timeout(750);await f(d,f'at-{nome}-n');ok(f'{nome}: mostra a versão nova','999' in await d.inner_text('#pcAtu'))
      await d.wait_for_function('!window.__v',timeout=8000);ok(f'{nome}: entra na versão em até 3 s',time.time()-t<3 or time.time()-t);print('  ',round(time.time()-t,1),'s');await d.wait_for_timeout(3500);await d.evaluate("setView('caixa')")
      ok(f'{nome}: a venda aberta continua',await d.evaluate("ui.pdv.cart.length===1&&ui.pdv.cart[0].qtd===2"));ok(f'{nome}: tela normal depois',await d.evaluate("!document.querySelector('#pcCapa')&&!document.querySelector('#pcAtu')"))
    z=await ap(K['bom'],390,844);await z.goto(B+'/barao-treino/m/'+await d.evaluate("S.mesas.find(m=>m.n===5).codigo"));await z.wait_for_timeout(3000);ok('cliente não vê o botão',await z.locator('#phVM').count()==0)
    ok('toda peça vem com a versão do conteúdo',await d.evaluate("[...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e=>e.src||e.href).filter(u=>u.includes('?v=')&&!/[?]v=[0-9a-f]{10}$/.test(u))")==[])
    ok('sem erro',not er or er[:5]);await b.close()
asyncio.run(m())
'''
exec(cab+corpo.lstrip('\n'))
