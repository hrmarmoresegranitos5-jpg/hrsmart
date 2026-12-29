# Painel (?demo): Barão na tela Aplicativos e na ficha, com mostrar, abrir, mandar e copiar. Uso: python3 -m http.server 8765 e python3 testes/painel-lojas-prontas.py [pasta]
import sys
from playwright.sync_api import sync_playwright
D=sys.argv[1] if len(sys.argv)>1 else ''; ruim=0
def ok(n,c):
    global ruim; ruim+=not c; print('ok  ' if c else 'ERRO',n)
with sync_playwright() as p:
    b=p.chromium.launch()
    for W,H,T in((390,844,'dark'),(360,740,'light'),(1366,768,'dark')):
        c=b.new_context(viewport={'width':W,'height':H},color_scheme=T,locale='pt-BR',service_workers='block',permissions=['clipboard-read','clipboard-write']);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
        g.goto('http://localhost:8765/painel/index.html?demo');g.wait_for_selector('#nav [data-v=apps], #lado [data-v=apps]',state='attached');g.wait_for_timeout(900);g.add_style_tag(content='.hrav,#hrav,[class^=hrav]{display:none!important}')
        ir=lambda:g.evaluate("[...document.querySelectorAll('[data-v=apps]')].find(e=>e.offsetParent).click()");ir();g.wait_for_timeout(900);s=g.locator('section.card:has(h3:has-text("Bares e lanchonetes"))');s.scroll_into_view_if_needed();g.wait_for_timeout(300)
        h=s.evaluate("e=>[...e.querySelectorAll('a')].map(a=>a.href)");ok(f'{W} os dois endereços',h==['https://hrsmart.app.br/barao-treino/dono','https://hrsmart.app.br/barao/dono']);s.locator('[data-act=copiarPronta]').click();g.wait_for_timeout(200);ok('copia o de verdade',g.evaluate('navigator.clipboard.readText()')=='https://hrsmart.app.br/barao/dono')
        if D:g.wait_for_timeout(2500);g.screenshot(path=f'{D}/apps-{W}.png')
        g.evaluate("async()=>{const {DB}=await import('/barbearia/js/'+(await(await fetch('js/painel.js')).text()).match(/db\\.js\\?v=\\d+/)[0]);await DB.set('/hrsm_clientes','tb',{empresa:'Barão Chopp Bar',nome:'Hugo',whatsapp:'5574999990000',sistema:'Pedido Certo (lanchonete)',status:'ativo',inicio:'2026-12',plano:{valor:119.9,dia:10}},true)}");g.wait_for_timeout(800)
        g.evaluate("()=>{const b=document.createElement('button');b.dataset.act='abrirCli';b.dataset.id='tb';document.body.append(b);b.click();b.remove()}");g.wait_for_timeout(600);w=g.locator('#sheet a.btn.wa[href*="barao%2Fdono"]');ok('ficha: manda para o Hugo',w.count()==1 and 'Hugo' in w.inner_text());D and g.screenshot(path=f'{D}/ficha-{W}.png')
        ok('sem sobra na largura e sem erro',g.evaluate('document.documentElement.scrollWidth<=innerWidth') and not er);c.close()
    b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)');sys.exit(bool(ruim))
