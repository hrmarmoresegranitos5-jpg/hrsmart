# Apagar a cliente apaga também a foto de modelo que ela mandou pelo link (LGPD). Servidor na porta 8765, na raiz.
import asyncio
from playwright.async_api import async_playwright
B='http://localhost:8765/unhas/index.html?demo'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(viewport={'width':390,'height':844},timezone_id='America/Bahia',locale='pt-BR',service_workers='block'); er=[]
    g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200]))
    await g.goto(B); await g.wait_for_selector('#app:not([hidden])',timeout=15000); await g.wait_for_timeout(1500)
    r=await g.evaluate("""async()=>{
      const u=performance.getEntriesByType('resource').map(e=>e.name).find(n=>/unhas\\/js\\/db\\.js/.test(n)), {DB}=await import(u), foto={img:'data:image/jpeg;base64,AA',em:'2026-12-01'};
      const ag=(id,cli)=>['set','agendamentos',id,{clienteId:cli,clienteNome:'Teste',clienteTel:'74999990000',data:'2026-12-01',hora:'10:00',min:60,status:'feito',origem:'online',servicos:[],itens:[],slots:[],valor:50,criadoEm:'2026-12-01'}];
      await DB.grava([['set','clientes','tA',{nome:'Teste Apaga',tel:'',criadoEm:'2026-12-01',resgates:0}],['set','clientes','tB',{nome:'Teste Fica',tel:'',criadoEm:'2026-12-01',resgates:0}],ag('agA','tA'),ag('agB','tB'),['set','referencias','agA',foto],['set','referencias','agB',foto]]);
      await new Promise(r=>setTimeout(r,800)); const antes=!!(await DB.get('referencias','agA'));
      window.__db=DB; return antes}""")
    await g.evaluate("()=>{const b=document.createElement('button');b.dataset.a='cli';b.dataset.id='tA';document.body.append(b);b.click();b.remove()}"); await g.wait_for_timeout(500)
    bt=g.locator('[data-h=removeCli],[data-s=removeCli],[data-segura=removeCli]')
    if not await bt.count():
      await g.evaluate("()=>{const b=document.createElement('button');b.dataset.a='editaCli';b.dataset.id='tA';document.body.append(b);b.click();b.remove()}"); await g.wait_for_timeout(500)
    bt=g.locator('#folha button',has_text='Apagar').last; await bt.scroll_into_view_if_needed(); x=await bt.bounding_box()
    await g.mouse.move(x['x']+x['width']/2,x['y']+x['height']/2); await g.mouse.down(); await g.wait_for_timeout(2500); await g.mouse.up(); await g.wait_for_timeout(1200)
    d=await g.evaluate("async()=>({nome:(await __db.get('clientes','tA'))?.nome,a:!!(await __db.get('referencias','agA')),b:!!(await __db.get('referencias','agB')),valor:(await __db.get('agendamentos','agA'))?.valor})")
    t=[('a foto existia antes',r),('cliente removida',d['nome']=='Cliente removida'),('a foto dela saiu',not d['a']),('a foto da outra cliente ficou',d['b']),('o valor ficou nos relatórios',d['valor']==50),('sem erro',not er)]
    for n,ok in t: print('ok ' if ok else 'FALHOU',n)
    print('problemas:',sum(not ok for _,ok in t),er or ''); await b.close()
asyncio.run(main())
