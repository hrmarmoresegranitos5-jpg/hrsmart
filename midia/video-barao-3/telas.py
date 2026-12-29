import asyncio,sys,json,re
src=open('/home/claude/hrsmart/pedidocerto-worker/teste/dono-gmail.py').read().split('\nasync def m():\n')[0]
import os;os.chdir('/home/claude/hrsmart/pedidocerto-worker');sys.argv=['x'];exec(src)
O='/home/claude/bt/st/';os.makedirs(O,exist_ok=True);BX={}
async def m():
  adm('lojas/barao/apagar',{'confirma':'barao'});adm('lojas/barao-treino/apagar',{'confirma':'barao-treino'})
  async with P() as p:
    b=await p.chromium.launch()
    async def ap(tok,w=1100,h=653,ds=2):
      c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=ds,color_scheme='dark',reduced_motion='reduce',locale='pt-BR',timezone_id='America/Bahia');await c.add_init_script("sessionStorage.setItem('pc_bar_ab','1');localStorage.setItem('pc_natal_nao','1');localStorage.setItem('pc_at_nao','1')")
      await c.route('**/firebase-app.js',lambda r:r.fulfill(content_type='text/javascript',body='export const initializeApp=()=>1'))
      await c.route('**/firebase-auth.js',lambda r:r.fulfill(content_type='text/javascript',body=f"export const getAuth=()=>1,inMemoryPersistence=1,setPersistence=async()=>1;export class GoogleAuthProvider{{setCustomParameters(){{}}}};export const signInWithPopup=async()=>({{user:{{getIdToken:async()=>'{tok}'}}}})"))
      return await c.new_page()
    async def f(g,n,/,**bx):
      await g.screenshot(path=O+n+'.jpg',type='jpeg',quality=93);BX[n]={k:await g.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}",s) for k,s in bx.items()}
    t=await ap(K['ruim']);await t.goto(B+'/barao-treino/dono');await t.wait_for_timeout(800);await f(t,'dt',g='#g');await t.click('#g');await t.wait_for_selector('#exQ',timeout=20000);await t.wait_for_timeout(6500);await f(t,'inst_t',b='#hrin [data-in=vai]');await t.click('#hrin .in-x');await t.wait_for_timeout(600)
    await t.evaluate("(async()=>{for(let i=0;i<40;i++){const n=Date.now(),T=(a,b)=>S.vendas.filter(v=>v.em>=a&&v.em<=b),R=l=>l.reduce((s,v)=>s+v.total,0),h=T(ini(0),n),o=T(ini(0)-864e5,n-864e5);if(R(h)>R(o)*1.05&&R(h)/h.length>R(o)/o.length)break;PCExemplo.noite();await new Promise(r=>setTimeout(r,60))}})()");await t.wait_for_timeout(2500)
    await t.evaluate("document.querySelectorAll('.ajuda,#toast').forEach(e=>e.style.display='none');[...document.querySelectorAll('button,a')].find(b=>b.textContent.trim()==='Agora não')?.click()");await t.add_style_tag(content='#atQ,#toast{display:none!important}');await t.wait_for_timeout(900);await f(t,'pt',q='#exQ [data-x=cel]')
    await t.evaluate("ui.gar.user='Ana';setView('garcom')");await t.wait_for_timeout(500);await t.evaluate("scrollTo(0,document.querySelector('.nu-bt').getBoundingClientRect().top+scrollY-20)");await t.wait_for_timeout(500);await f(t,'mt')
    await t.evaluate("setView('caixa')");await t.wait_for_timeout(700);await f(t,'ct')
    await t.evaluate("ui.pn.tab='inicio';setView('painel');scrollTo(0,0)");await t.wait_for_timeout(500);await t.click('#exQ [data-x=cel]');await t.wait_for_timeout(700);await f(t,'qt');await t.evaluate('closeModal()')
    g=await ap(K['ruim'],390,844);await g.goto(await t.evaluate('PC.linkEquipe'));await g.fill('#n','Celular');await g.click('button');await g.wait_for_timeout(2500);await g.click('text=Ana');await g.wait_for_timeout(300);await g.click('#pinok');await g.wait_for_selector('.gmesas');await g.evaluate("S.chamados.forEach(c=>c.ok=true);S.pedidos.forEach(p=>p.itens.forEach(i=>{if(i.status==='pronto')i.status='entregue'}));render()");await g.wait_for_timeout(9000);await g.screenshot(path=O+'cel.jpg',type='jpeg',quality=93)
    d=await ap(K['ruim']);await d.goto(B+'/barao/dono');await d.wait_for_timeout(800);await f(d,'dr',g='#g');await d.click('#g');await d.wait_for_selector('#f:not([hidden])');await f(d,'pin0',p='#pin',e='#em',b='#f button');await d.fill('#pin','7391');await f(d,'pin1');await d.fill('#em','gmail-do-hugo@gmail.com');await f(d,'pin2',b='#f button')
    await d.fill('#em','dono@gmail.com');await d.click('#f button');await d.wait_for_selector('#hrin',timeout=15000);await d.wait_for_timeout(6000)
    h=await ap(K['bom']);await h.goto(B+'/barao/dono');await h.wait_for_timeout(500);await h.click('#g');await h.wait_for_selector('#hrin',timeout=15000);await h.wait_for_timeout(6000);await f(h,'inst_r',b='#hrin [data-in=vai]');await h.click('#hrin .in-x');await h.wait_for_timeout(500);await h.evaluate("SS.setItem('pc_dono','1');render()");await h.wait_for_timeout(600);await h.evaluate("document.querySelectorAll('.ajuda').forEach(e=>e.style.display='none')");await f(h,'pr')
    await h.evaluate("ui.pn.tab='cardapio';render()");await h.wait_for_timeout(700);await f(h,'kr');await h.evaluate("setView('cliente');ui.cli.mesa='delivery';render()");await h.wait_for_timeout(2500);await h.evaluate("scrollTo(0,560);document.querySelectorAll('.cookie').forEach(e=>e.remove());[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Ok')?.click()");await h.wait_for_timeout(1200);await f(h,'cr')
    await h.evaluate("ui.pn.tab='loja';setView('painel')");await h.wait_for_timeout(600);print(await h.evaluate("[...document.querySelectorAll('h3,label')].map(e=>e.textContent.trim().slice(0,30)).join(' | ')"))
    for n,re_ in (('px','Pix da loja'),('fu','Funcion|Garçons|Equipe')):
      await h.evaluate("r=>{const e=[...document.querySelectorAll('h3')].find(e=>new RegExp(r).test(e.textContent));if(e)scrollTo(0,e.getBoundingClientRect().top+scrollY-40)}",re_);await h.wait_for_timeout(400);await f(h,n)
    json.dump(BX,open(O+'bx.json','w'));await b.close()
asyncio.run(m())
