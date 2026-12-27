# Balança no self-service: acha a velocidade, lê o peso parado, não aceita peso mexendo, não repete o prato, cai para digitar. Uso, na raiz: python3 -m http.server 8765 e python3 testes/balanca.py [pasta]
import sys
from playwright.sync_api import sync_playwright
U='http://localhost:8765/pedidocerto/index.html?ramo=churrascaria'; D=sys.argv[1] if len(sys.argv)>1 else ''; ruim=0
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]
    I="sessionStorage.setItem('pc_mostra_ok','1');sessionStorage.setItem('pc_dono','1');localStorage.setItem('pc_aviso_ok','1');sessionStorage.setItem('pc_cxu','Ana');"
    for cs,w,h in (('dark',1366,768),('light',390,844)):
        c=b.new_context(viewport={'width':w,'height':h},service_workers='block',color_scheme=cs,locale='pt-BR'); c.add_init_script(I+"window.PC_BAL_REAL=1;"); c.add_init_script(path='testes/balanca-falsa.js')
        g=c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto(U); g.wait_for_timeout(1200)
        foto=lambda n:D and (g.wait_for_timeout(500),g.screenshot(path=f'{D}/bal-{cs}-{n}.png'))
        T=lambda:g.inner_text('#sfkg'); g.evaluate("setView('caixa');abrirSelf()"); g.wait_for_timeout(300)
        for k in '482': g.click(f'.sfkp >> text="{k}"')
        diz('0,482' in T(),cs,'digitar continua funcionando',T()); foto('digitar'); g.evaluate("ui.self.g='';render()")
        g.click('text=Ligar balança'); g.wait_for_timeout(300); foto('ligar')
        g.evaluate("BAL.viva=false"); g.click('#balp'); g.wait_for_function("/não respondeu/.test($('#balm').textContent)",timeout=20000); diz(True,cs,'sem resposta explica'); 
        g.evaluate("BAL.viva=true"); g.click('#balp'); g.wait_for_function("PCBalanca.ligada()",timeout=20000); g.wait_for_timeout(700)
        diz('0,000' in T() and g.is_disabled('#sfadd') and g.locator('.sfkp').count()==0,cs,'ligou sozinha na velocidade certa',g.evaluate("localStorage.pc_balanca"))
        g.evaluate("BAL.modo='I'"); g.wait_for_timeout(700); diz(g.is_disabled('#sfadd') and 'parar' in g.inner_text('#sfbal'),cs,'mexendo não vale')
        g.evaluate("BAL.modo='ok';BAL.peso=615"); g.wait_for_timeout(700); diz('0,615' in T() and g.is_enabled('#sfadd') and '36,84' in g.inner_text('#sfval'),cs,'peso entrou sozinho',T(),g.inner_text('#sfval')); foto('peso')
        g.click('#sfadd'); g.wait_for_timeout(900); diz(g.evaluate("ui.self.it.length")==1 and g.is_disabled('#sfadd') and 'Tire' in g.inner_text('#sfbal'),cs,'mesmo prato não entra duas vezes'); foto('tirar')
        g.evaluate("BAL.peso=0"); g.wait_for_timeout(700); g.evaluate("BAL.peso=1204"); g.wait_for_timeout(700); g.click('#sfadd'); diz(g.evaluate("ui.self.it.map(x=>x.kg).join()")=='0.615,1.204',cs,'segundo prato',g.evaluate("ui.self.it.map(x=>x.kg).join()"))
        g.evaluate("BAL.peso=0"); g.wait_for_timeout(700); g.evaluate("BAL.modo='N'"); g.wait_for_timeout(600); diz(g.is_disabled('#sfadd'),cs,'negativo não vale'); g.evaluate("BAL.modo='S'"); g.wait_for_timeout(600); diz('limite' in g.inner_text('#sfbal'),cs,'acima do limite avisa'); g.evaluate("BAL.modo='ok'")
        g.click('text=Digitar o peso'); g.click('.sfkp >> text="3"'); g.click('.sfkp >> text="0"'); g.click('.sfkp >> text="0"'); g.wait_for_timeout(700); diz('0,300' in T(),cs,'digitando, a balança não muda o valor',T()); g.click('text=Usar a balança')
        g.evaluate("BAL.peso=500"); g.wait_for_timeout(700); g.evaluate("BAL.viva=false"); g.wait_for_function("!PCBalanca.ligada()",timeout=8000); g.wait_for_timeout(200); diz('0,000' in T() and g.locator('.sfkp').count()==1,cs,'cabo soltou: peso velho some e volta a digitar')
        g.reload(); g.wait_for_timeout(3500); diz(g.evaluate("PCBalanca.ligada()"),cs,'reabriu o sistema: liga sozinha')
        diz(g.evaluate("document.documentElement.scrollWidth<=innerWidth"),cs,'sem sobra'); c.close()
    c=b.new_context(viewport={'width':390,'height':844},service_workers='block'); c.add_init_script(I); g=c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto(U); g.wait_for_timeout(1200)
    g.evaluate("setView('caixa');abrirSelf()"); g.click('text=Ler balança'); g.wait_for_timeout(1200); diz(g.evaluate("+ui.self.g>300"),'demonstração simula e avisa'); c.close(); diz(not er,'sem erro',er)
print('Tudo certo' if not ruim else f'{ruim} problema(s)'); sys.exit(bool(ruim))
