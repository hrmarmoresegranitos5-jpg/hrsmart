import asyncio,random
from playwright.async_api import async_playwright as P
exec(open('teste/aparelhos.py').read().split('async def m():')[0])
async def m():
  L=f'off-{random.randint(1000,9999)}';a=adm('lojas',{'loja':L,'nome':'Off','ramo':'lanchonete'})
  async with P() as p:
    b=await p.chromium.launch()
    async def dev(link):
      c=await b.new_context();g=await c.new_page();g.on('pageerror',lambda e:print('ERRO',e));await g.goto(link);await g.fill('#n','x');await g.click('button');await g.wait_for_timeout(1200);return g
    d=await dev(a['linkDono']);g=await dev(await d.evaluate('PC.linkEquipe'));ruim=0
    N="(id)=>{S.pedidos.push({id,tipo:'mesa',mesa:1,origem:'off',em:now(),itens:[{pid:'g1',nome:'P',preco:1,qtd:1,adics:[],tirar:[],obs:'',setor:'chapa',status:'novo'}]});save()}"
    for i in range(12):
      await g.context.set_offline(True);await g.evaluate(N,500000+i);await g.wait_for_timeout(random.randint(100,4500))
      await d.evaluate(N,600000+i)
      if i%3==2: # fecha a página sem internet e abre de novo
        await g.evaluate(N,700000+i);await g.wait_for_timeout(300);u=g.url;c=g.context;await g.close();await c.set_offline(False);g=await c.new_page();await g.goto(u)
      else: await g.context.set_offline(False)
      await g.wait_for_timeout(5500);v=[await x.evaluate(f"[500000+{i},600000+{i}{',700000+'+str(i) if i%3==2 else ''}].every(k=>S.pedidos.filter(p=>p.id===k).length===1)") for x in (d,g)]
      if v!=[True,True]: ruim+=1;print('rodada',i,v)
    print('sem internet: 12 rodadas, falhas:',ruim);await b.close()
asyncio.run(m())
