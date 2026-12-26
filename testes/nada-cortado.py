# Nada cortado no celular: em cada tela, todo botão, campo e texto cabe na largura (ou está numa fileira que rola). Uso, na raiz: python3 -m http.server 8765 e python3 testes/nada-cortado.py [pasta]
import sys
from playwright.sync_api import sync_playwright
U='http://localhost:8765/pedidocerto/index.html'; D=sys.argv[1] if len(sys.argv)>1 else ''; ruim=0
CORTA="""()=>{const r=[],W=innerWidth;const rola=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll/.test(s.overflowX)&&p.scrollWidth>p.clientWidth+1)return 1;if(s.position==='fixed')return 0}return 0};
 for(const e of document.querySelectorAll('#app button,#app input,#app select,#app td,#app th,#app b,#app h2,#app h3,#app p,#app label,#app a,#mbox button,#mbox input,#mbox b,#mbox p,#mbox h3')){const c=e.getBoundingClientRect(),s=getComputedStyle(e);if(!c.width||!c.height||s.visibility==='hidden'||+s.opacity<.05)continue;if((c.right>W+1||c.left<-1)&&!rola(e))r.push(e.tagName+' '+(e.innerText||e.value||e.className).trim().slice(0,28));
  if(/BUTTON|B|H2|H3/.test(e.tagName)&&e.scrollWidth>e.clientWidth+2&&e.clientWidth&&s.display!=='inline'&&s.overflowX!=='visible'&&s.textOverflow!=='ellipsis'&&!rola(e))r.push('texto cortado: '+e.innerText.trim().slice(0,28))}
 return [...new Set(r)].slice(0,8)}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for q in ('?loja=barao&sistema','?ramo=churrascaria','?ramo=pizzaria',''):
        for w in (360,393):
            c=b.new_context(viewport={'width':w,'height':780},service_workers='block',is_mobile=True,has_touch=True,color_scheme='dark',locale='pt-BR'); c.add_init_script("sessionStorage.setItem('pc_bar_ab','1');sessionStorage.setItem('pc_mostra_ok','1')"); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:160])); g.goto(U+q); g.wait_for_timeout(1500); n=q or 'lanchonete'
            g.evaluate("(()=>{S.loja.respeitarHorario=false;const it=n=>S.produtos.filter(p=>!p.sabores&&!p.monte).slice(n,n+2).map(p=>({...montaItem(p,2),status:'novo'}));ui.gar.user='Ana';[2,5].forEach((m,i)=>{abrirMesa(m);S.pedidos.push({id:88100+i,tipo:'mesa',mesa:m,origem:'garçom Ana',em:now()-6e5,itens:it(i)})});S.chamados.push({id:'t',mesa:5,tipo:'garcom',em:now(),ok:false});S.produtos.slice(0,4).forEach((p,i)=>{p.estoque=i*4;p.minimo=5});SS.setItem('pc_dono','1');SS.setItem('pc_cxu','Ana');save()})()")
            telas=[('garcom',"ui.gar.mesa=5;setView('garcom')"),('lancar',"ui.gar.lancando=true;render()"),('cozinha',"ui.gar.lancando=false;setView('cozinha')"),('caixa',"ui.cx.sel='m5';setView('caixa')"),('mesa',"ui.view='cliente';setMesa(mesaByN(5).codigo)"),('conta',"contaCliente(5)"),('delivery',"closeModal();setMesa('delivery')")]+[(t,f"closeModal();ui.pn.tab='{t}';setView('painel')") for t in g.evaluate("PNAVv().map(x=>x[0])")]
            mal=[]
            for t,js in telas:
                g.evaluate(js+';0'); g.wait_for_timeout(450); r=g.evaluate(CORTA)
                if r: mal.append((t,r))
                if D and w==360: g.set_viewport_size({'width':w,'height':1500}); g.wait_for_timeout(700); g.screenshot(path=f"{D}/nc-{q.strip('?').replace('&','-').replace('=','-') or 'lanch'}-{t}.png"); g.set_viewport_size({'width':w,'height':780})
            ruim+=bool(mal or er); print('ERRO' if mal or er else 'ok  ',n,w,len(telas),'telas',mal,er[:2]); c.close()
    b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
