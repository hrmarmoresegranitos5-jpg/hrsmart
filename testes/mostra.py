# Apresentação do bar: todos os passos acham o que mostram, o cartão não cobre a tela, a voz está gravada, a demonstração volta limpa; cards "como funciona" em cada tela.
# Uso, na raiz: python3 -m http.server 8765 e python3 testes/mostra.py [loja]   (barao, ponto3)
import sys,json,os
LOJA=sys.argv[1] if len(sys.argv)>1 else 'barao'   # python3 testes/mostra.py italiana
from playwright.sync_api import sync_playwright
U='http://localhost:8765/pedidocerto/index.html'; ruim=0; LOJA=sys.argv[1] if len(sys.argv)>1 else 'barao'
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
with sync_playwright() as p:
    b=p.chromium.launch()
    for W,H,cs in ((390,844,'dark'),(360,740,'light'),(393,700,'dark'),(360,620,'dark'),(1366,768,'dark')):
        cel=W<900; c=b.new_context(viewport={'width':W,'height':H},service_workers='block',is_mobile=cel,has_touch=cel,color_scheme=cs,locale='pt-BR',timezone_id='America/Bahia'); c.add_init_script("localStorage.setItem('hr_voz','0')"); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.on('console',lambda m:'apresentação' in m.text and er.append(m.text)); g.clock.install(time='2026-12-29T12:30:00-03:00'); g.goto(U+f'?loja={LOJA}&sistema'); g.wait_for_timeout(2000); g.clock.run_for(1500); n=f'{W}x{H}'
        diz(g.is_visible('#mo-capa .pri'),n,'capa abre sozinha na primeira vez'); g.click('#mo-capa .pri'); tot=g.evaluate('PCMostra.passos.length'); vistos=[]; sobra=[]; estoura=[]
        for _ in range(3000):
            g.evaluate("document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})")   # o relógio do teste corre mais que as animações
            g.clock.run_for(200); i=g.evaluate('PCMostra.onde()')
            if i<0: break
            if i not in vistos:
                vistos.append(i); r=g.evaluate("(r=>[r.top,r.height,r.bottom])(document.querySelector('#mo').getBoundingClientRect())")
                if r[1]>H*.42 or r[2]>H+1 and len(vistos)>1: sobra.append((i,r))
                if g.evaluate("[...document.querySelectorAll('#mo button,#mo h3,#mo p')].some(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).textOverflow!=='ellipsis')"): estoura.append(i)
        diz(vistos==list(range(tot)),n,'andou sozinha por',len(vistos),'passos'); diz(not sobra,n,'cartão com no máximo 42% da tela',sobra[:2]); diz(not estoura,n,'texto cabe no cartão',estoura); diz(not er,n,'todos os toques acharam o botão',er[:4])
        diz(g.is_visible('#mo-capa') and not g.locator('#mo').count(),n,'tela final'); diz('wa.me' in (g.get_attribute('.mo-zap','href') or ''),n,'botão Quero'); g.click('#mo-capa .pri'); diz(g.evaluate("!document.documentElement.classList.contains('mo-on')&&!window._tourOn&&localStorage.getItem('pc_quem')===null"),n,'voltou ao normal, sem o nome do exemplo')
        # pausar, capítulos, teclado
        g.evaluate("PCMostra.comeca(0)"); g.clock.run_for(600); g.click('#mo [data-m=pausa]'); g.clock.run_for(40000); diz(g.evaluate('PCMostra.onde()')==0,n,'pausada não anda'); g.click('#mo [data-m=lista]'); g.click('#mo [data-c="3"]'); g.clock.run_for(400); diz(g.evaluate('PCMostra.passos[PCMostra.onde()].c')==3 and g.evaluate('ui.view')==('entregador' if LOJA=='italiana' else 'caixa'),n,'capítulo abre a tela certa'); g.keyboard.press('Escape'); diz(not g.locator('#mo').count(),n,'fecha no X e no Esc')
        # card em cada tela, com "Me mostrar"
        falta=[]
        for v in ['garcom','cozinha','caixa']+g.evaluate("PNAVv().map(x=>x[0])"):
            g.evaluate("v=>{SS.setItem('pc_dono','1');ui.gar.user='Ana';ui._aj='';if(['garcom','cozinha','caixa'].includes(v))setView(v);else{ui.pn.tab=v;setView('painel')}}",v)
            if g.locator('.aj-smart').count()!=1: falta.append(v); continue
            g.click('.aj-smart .aj-cab')
            if not g.locator('.aj-smart li').count(): falta.append(v+' vazio')
            m=g.locator('.aj-smart .aj-pe button:has-text("Me mostrar")')
            if m.count(): m.click(); g.clock.run_for(300); (g.evaluate('PCMostra.aberta()') or falta.append(v+' não mostrou')); g.evaluate('PCMostra.sai()')
        diz(not falta,n,'card de ajuda em cada tela',falta); diz(not er,n,'sem erro',er[:3])
        if W==390:
            voz=g.evaluate("PCMostra.falas().map(x=>HRVoz.codigo(HRVoz.limpar(x)))"); l=json.load(open('kit/apresentacao/voz/lista.json')); diz(all(k in l and os.path.getsize(f'kit/apresentacao/voz/{k}.mp3')>8000 for k in voz),n,'todas as falas gravadas',len(voz))
        c.close()
    # cardápio puro (link do cliente) não tem apresentação; as outras lojas seguem com a delas
    for q,tem in ((f'?loja={LOJA}',False),('?ramo=pizzaria',True)):
        c=b.new_context(viewport={'width':390,'height':844},service_workers='block'); g=c.new_page(); g.goto(U+q); g.wait_for_timeout(1500); diz(not g.locator('#mo-capa').count(),q,'sem capa'); g.evaluate("tour(0)"); g.wait_for_timeout(300); diz(bool(g.locator('#tour').count())==tem,q,'apresentação própria' if tem else 'só o cardápio'); c.close()
    b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
