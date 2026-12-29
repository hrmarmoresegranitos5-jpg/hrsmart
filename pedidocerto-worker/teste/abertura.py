# A abertura não mostra a tela pela metade: em nenhum quadro visível o menu está no lugar errado; depois da animação o sistema responde. Com movimento LIGADO e aparelho 4x mais lento. Antes: como em dono-gmail.py. Uso: python3 teste/abertura.py [pasta]
s=open('teste/dono-gmail.py').read();j=s.index('\nasync def m():\n');exec(s[:j]);cab=s[j:s.index("    x=await ap(K['bom']);await x.goto")]
corpo='''
    OLHA="""()=>{window.__q=[];const v=()=>{const c=document.querySelector('#pcCapa'),a=document.querySelector('.ab-avulsa'),n=document.querySelector('#demo'),cob=c&&!c.classList.contains('sai')||!!a;if(n&&document.body){const r=n.getBoundingClientRect(),ok=document.body.classList.contains('qr')?getComputedStyle(n).display==='none':innerWidth>=900?r.width<=215&&r.height>innerHeight*.9:r.top>innerHeight*.6;__q.push([Math.round(performance.now()),cob?1:0,ok?1:0,a?a.querySelectorAll('canvas').length:-1])}requestAnimationFrame(v)};requestAnimationFrame(v)}"""
    for nome,L,A in(('note',1366,768),('cel',390,844)):
      d0=await ap(K['ruim'],L,A);await d0.goto(B+'/barao-treino/dono');await d0.click('#g');await d0.wait_for_url('**/barao-treino/?instalar*',timeout=20000);await d0.wait_for_timeout(4500);cod=await d0.evaluate("S.mesas.find(m=>m.n===5).codigo")
      for caso,url,ab in(('primeira vez','/barao-treino/',1),('recarregar','/barao-treino/',0),('QR da mesa','/barao-treino/m/'+cod,0)):
        d=await d0.context.new_page();d.on('pageerror',lambda e:er.append(str(e)[:200]));await d.emulate_media(reduced_motion='no-preference')
        c=await d.context.new_cdp_session(d);await c.send('Emulation.setCPUThrottlingRate',{'rate':4});await d.add_init_script("("+OLHA+")()"+(";try{sessionStorage.removeItem('pc_ab');localStorage.removeItem('pc_abd')}catch(e){}" if ab else ";try{sessionStorage.setItem('pc_ab','1')}catch(e){}"))
        await d.goto(B+url,wait_until='commit')
        for k in range(9):
          await d.wait_for_timeout(300 if ab else 100)
          if ab:await d.screenshot(path=f'/tmp/dg/ax-{nome}-{k}.png')
        await d.wait_for_timeout(5500);q=await d.evaluate('__q');vis=[x for x in q if not x[1]];ruim=[x for x in vis if not x[2]]
        ok(f'{nome}, {caso}: nada fora do lugar',len(vis)>10 and not ruim or (len(vis),ruim[:3]));print('   tela pronta em',vis[0][0] if vis else None,'ms')
        if ab:ok(f'{nome}: o chopp enche na abertura',any(x[3]>0 for x in q))
        ok(f'{nome}, {caso}: cortina saiu',await d.evaluate("!document.querySelector('#pcCapa')&&!document.querySelector('.ab-avulsa')"));await d.close()
    ok('sem erro',not er or er[:5]);await b.close()
asyncio.run(m())
'''
exec(cab+corpo.lstrip('\n'))
