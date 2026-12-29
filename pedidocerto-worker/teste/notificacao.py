# Notificação do aparelho: logo da loja, não repete com o sistema aberto na frente e "Não precisa ir" só onde havia chamado. Antes: como em dono-gmail.py. Uso: python3 teste/notificacao.py
s=open('teste/dono-gmail.py').read();j=s.index('\nasync def m():\n');exec(s[:j]);cab=s[j:s.index("    x=await ap(K['bom']);await x.goto")]
corpo='''
    MANDA="""async([d,frente,tinha])=>{const N=[],F=[],r=self.registration,cl=self.clients.matchAll;r.showNotification=async(t,o)=>{N.push({t,i:o.icon})};r.getNotifications=async()=>tinha?[{silent:true,close(){F.push(1)}}]:[];self.clients.matchAll=async()=>frente?[{url:r.scope,visibilityState:'visible'}]:[{url:r.scope,visibilityState:'hidden'}];const e=new PushEvent('push',{data:JSON.stringify(d)});let p;e.waitUntil=x=>p=x;const t=Date.now();self.dispatchEvent(e);await p;self.clients.matchAll=cl;return{N,F:F.length,ms:Date.now()-t}}"""
    d=await ap(K['ruim'],1366,768);await d.goto(B+'/barao-treino/dono');await d.click('#g');await d.wait_for_url('**/barao-treino/?instalar*',timeout=20000);await d.wait_for_timeout(6500);w=[x for x in d.context.service_workers if 'equipe-sw' in x.url];ok('aparelho da equipe com avisos',len(w)==1);w=w[0]
    ch={'titulo':'Mesa 2 está chamando','texto':'O cliente quer falar','tag':'atc1','vou':'c1','v':'garcom'};ind={'titulo':'Mesa 2: João está indo','texto':'Não precisa ir','tag':'atc1','v':'garcom','some':1}
    r=await w.evaluate(MANDA,[ch,0,0]);ok('sistema fechado ou atrás: avisa, com a logo do Barão',len(r['N'])==1 and 'barao-192' in r['N'][0]['i'] or r);import urllib.request
    ok('a imagem da logo existe',await d.evaluate("u=>fetch(u).then(r=>r.ok&&/image/.test(r.headers.get('content-type')))",r['N'][0]['i']))
    r=await w.evaluate(MANDA,[ch,1,0]);ok('sistema na frente: não repete',not r['N'] or r);r=await w.evaluate(MANDA,[ind,1,1]);ok('João está indo, sistema na frente: nada aparece e o chamado antigo sai',not r['N'] and r['F']==1 or r)
    r=await w.evaluate(MANDA,[ind,0,0]);ok('João está indo sem chamado na tela: some na hora',r['ms']<800 or r);r=await w.evaluate(MANDA,[{**ind,'v':'painel','some':0},1,0]);ok('mudança para o dono aparece sempre',len(r['N'])==1 or r);r=await w.evaluate(MANDA,[{'titulo':'Seu pedido está pronto','tag':'p1'},1,0]);ok('pedido pronto do cliente aparece sempre',len(r['N'])==1 or r)
    ok('sem erro',not er or er[:5]);await b.close()
asyncio.run(m())
'''
exec(cab+corpo.lstrip('\n'))
