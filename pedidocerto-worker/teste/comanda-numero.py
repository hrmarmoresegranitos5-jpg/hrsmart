# Comanda pelo número na loja pela internet: garçom abre, caixa vê e recebe, nome não vaza para o celular do cliente. Uso (com npm run dev): python3 teste/comanda-numero.py [pasta]
import asyncio,sys
exec(open('teste/aparelhos.py').read().split('async def m():')[0].replace(".split('=')[1].strip()",".split('ADMIN_TOKEN=')[1].split('\\n')[0].strip()"))
D=sys.argv[1] if len(sys.argv)>1 else ''
import random
async def m():
  L='comanda-'+str(random.randint(1000,9999));r=adm('lojas',{'loja':L,'nome':'Bar das Comandas','ramo':'bar'})
  async with P() as p:
    b=await p.chromium.launch();er=[]
    async def ap(w=390,h=844):
      c=await b.new_context(viewport={'width':w,'height':h},color_scheme='dark',reduced_motion='reduce',service_workers='block');await c.add_init_script("sessionStorage.setItem('pc_bar_ab','1');localStorage.setItem('pc_at_nao','1')");g=await c.new_page();g.set_default_timeout(7000);g.on('pageerror',lambda e:er.append(str(e)[:200]));return g
    async def liga(g,link,nome): await g.goto(link);await g.fill('#n',nome);await g.click('button');await g.wait_for_timeout(1800)
    d=await ap(1366,768);await liga(d,r['linkDono'],'Notebook');link=await d.evaluate('PC.linkEquipe')
    ok('começa desligada',await d.evaluate("!modOn('comnum')"))
    await d.evaluate("S.loja.respeitarHorario=false;S.garcons.push({nome:'Ana',pinH:S.donoH});S.loja.modulos={...S.loja.modulos,comnum:true};S.produtos.forEach(p=>p.estoque=null);save()");await d.wait_for_timeout(900)
    g=await ap();await liga(g,link,'Celular da Ana');await g.evaluate("ui.gar.user='Ana';setView('garcom')");await g.wait_for_timeout(500)
    await g.click('.nu-bt');[await g.click(f'.nu-t .btn:text-is("{x}")') for x in '14'];await g.fill('#nuNome','Marcos');await g.click('.nu-go');await g.wait_for_timeout(900)
    await g.evaluate("ui.gar.lancando=true;ui.gar.cart=[montaItem(S.produtos.find(p=>!(p.grupos||[]).length),2,{})];enviarPedido('gar')");await g.wait_for_timeout(1000)
    ok('caixa vê a comanda do garçom',await d.evaluate("(m=>m&&m.nc==='Marcos'&&conta(m).total>0)(mesaByN(1014))"))
    cod=await d.evaluate("mesaByN(1).codigo");c=await ap();await c.goto(B+'/'+L+'/m/'+cod);await c.wait_for_timeout(1500);ok('cliente não vê comanda nem nome',await c.evaluate("!JSON.stringify(S).includes('Marcos')&&!S.mesas.some(m=>m.cmd)"))
    await d.evaluate("setView('caixa')");await d.click('button:has-text("Achar pelo número")');await d.keyboard.type('14');await d.keyboard.press('Enter');await d.wait_for_timeout(500);D and await d.screenshot(path=D+'/comanda-caixa.png')
    await d.click('button:text-is("Dinheiro")');await d.wait_for_timeout(300);await d.click('#dinok');await d.wait_for_timeout(700);await d.evaluate('fecharMesa(1014)');await g.wait_for_timeout(1000)
    ok('paga, fechada e nome apagado nos dois',await g.evaluate("mesaByN(1014).status==='livre'&&!mesaByN(1014).nc&&!PCNumero.abertas().length") and await d.evaluate("S.vendas[S.vendas.length-1].ref==='Comanda 14'"))
    await d.reload();await d.wait_for_timeout(1800);ok('recarregou: venda continua guardada',await d.evaluate("S.vendas.length===1"));ok('sem erro',not er or er);await b.close()
asyncio.run(m())
