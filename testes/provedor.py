# Provedor de internet: fluxo inteiro (site > painel > técnico > cliente), sem rede e sem nada cortado. Uso: python3 testes/provedor.py [pasta dos prints]
import sys,os,http.server,threading,functools
from playwright.sync_api import sync_playwright
RZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PR=sys.argv[1] if len(sys.argv)>1 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=RZ));threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_port}/provedor/'
er=[]
def ok(c,t):print('ok ' if c else 'ERRO',t);er.append(t) if not c else None
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for nome,w,h,cs in(('cel',390,844,'light'),('cel-escuro',360,780,'dark'),('note',1366,768,'light')):
        c=b.new_context(viewport={'width':w,'height':h},color_scheme=cs,locale='pt-BR',timezone_id='America/Bahia');p=c.new_page();p.on('pageerror',lambda e:er.append(str(e)[:200]));p.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None)
        p.goto(U);p.wait_for_selector('.capa')
        for r in '|p/inicio|p/clientes|p/cobrancas|p/chamados|p/rede|p/resultado|p/estoque|p/ajustes|p/mais|t|t/101|c|c/parou|c/planos|c/indica|c/faturas|s'.split('|'):
            p.evaluate(f"IR('{r}')");p.wait_for_timeout(420);L=p.evaluate("document.documentElement.scrollWidth-innerWidth")
            if L>0:ok(False,f'{nome} {r} passa {L}px da tela')
            curto=p.evaluate("[...document.querySelectorAll('main button,main a.b')].filter(e=>e.offsetParent&&e.offsetHeight<44).map(e=>e.innerText.slice(0,20))")
            if curto:print('  toque baixo',nome,r,curto[:3])
            if PR:p.screenshot(path=f"{PR}/{nome}-{(r or 'capa').replace('/','-')}.png")
        c.close()
    c=b.new_context(viewport={'width':390,'height':844},locale='pt-BR',timezone_id='America/Bahia');p=c.new_page();p.on('pageerror',lambda e:er.append(str(e)[:200]));p.goto(U+'#/s')
    B=lambda s:p.evaluate('DADOS.B.'+s);T=lambda s:p.locator(s).first.click()
    ok(p.locator('[data-a=pedir]').first.is_disabled(),'site: sem bairro não pede')
    T('[data-a=bairro][data-v=Farofa]');T('[data-a=pedir][data-v=p5]');p.fill('[name=nome]','Rafael Teste');p.fill('[name=tel]','74900003000');p.fill('[name=rua]','Rua Nova, 12');p.check('[name=ok]');T('form [type=submit], form .b.p');p.wait_for_selector('text=Pedido feito!')
    i=B('os[0].id');ok(B('os[0].st')=='novo','pedido do site cai no painel');p.evaluate("IR('p/inicio')");p.wait_for_timeout(300);T(f'#precisa [data-id="{i}"]');T('[data-a=mt][data-v=Carlos]');T('[data-a=marcar]');ok(B('os[0].tec')=='Carlos','visita marcada')
    p.evaluate(f"IR('t/{i}')");p.wait_for_timeout(300);q=B('est[0].q');n=B('clientes.length');T('[data-a=passo]');ok(p.locator('[data-a=passo]').is_disabled(),'técnico: trava sem marcar os passos')
    for k in range(3):p.locator('.ck').nth(k).click()
    T('[data-a=passo]')
    for k in range(8):T('[data-a=sinal][data-v="-1"]')
    ok(p.locator('[data-a=passo]').is_disabled(),'sinal ruim trava');[T('[data-a=sinal][data-v="1"]') for k in range(8)];T('[data-a=passo]');T('[data-a=passo]');ok(p.locator('[data-a=passo]').is_disabled(),'sem assinatura não conclui')
    x=p.locator('#ass').bounding_box();p.mouse.move(x['x']+40,x['y']+90);p.mouse.down();[p.mouse.move(x['x']+40+k*20,x['y']+90+(k%2)*30) for k in range(9)];p.mouse.up();T('[data-a=passo]');ok(B('est[0].q')==q-1 and B('clientes.length')==n+1,'visita pronta baixa estoque e cria o cliente')
    p.evaluate("IR('p/cobrancas')");p.wait_for_timeout(300);ok(p.evaluate("[...document.querySelectorAll('[data-cob]')].every(e=>{const c=DADOS.B.clientes.find(c=>c.id===e.dataset.cob);const s=!!e.querySelector('[data-a=suspender]');return s===(c.st==='ativo'&&c.aviso!=null&&(DADOS.hoje()-c.aviso)/864e5>=15)})"),'suspender só depois de 15 dias do aviso')
    d=p.locator('[data-a=suspender]').first.get_attribute('data-id');T('[data-a=suspender]');T('[data-a=suspsim]');S=f"clientes.find(c=>c.id==='{d}').st";ok(B(S)=='suspenso','suspendeu');T(f'[data-cob={d}] [data-a=recebi]');ok(B(S)=='ativo','pagou, religou')
    p.evaluate("IR('c')");p.wait_for_timeout(300);T('[data-a=pix]');T('[data-a=paguei]');ok(p.locator('text=Tudo pago').count()==1,'Pix de exemplo dá baixa')
    p.evaluate("IR('p/rede')");p.wait_for_timeout(300);T('[data-a=queda]');T('[data-a=qb][data-v=Farofa]');T('[data-a=qsim]');p.evaluate("IR('c')");p.wait_for_timeout(300);ok(p.locator('text=Queda no seu bairro').count()==1,'queda aparece para o cliente')
    p.reload();p.wait_for_timeout(1500);c.set_offline(True);p.reload();p.wait_for_selector('.net');ok(True,'abre sem internet')
    c.close();b.close()
print('TUDO CERTO' if not er else er);sys.exit(bool(er))
