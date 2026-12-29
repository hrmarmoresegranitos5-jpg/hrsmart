# Provedor no computador: tabela, ficha ao lado, arrastar visita, teclas, janela do Ao vivo e acesso. Uso: python3 testes/provedor-pc.py [pasta]
import sys,os,http.server,threading,functools
from playwright.sync_api import sync_playwright
RZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PR=sys.argv[1] if len(sys.argv)>1 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=RZ));threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_port}/provedor/'
er=[]
def ok(c,t):print('ok ' if c else 'ERRO',t,flush=True);er.append(t) if not c else None
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=b.new_context(viewport={'width':1366,'height':768},locale='pt-BR',timezone_id='America/Bahia',service_workers='block');c.route('**/*workers.dev/**',lambda r:r.abort());p=c.new_page();p.on('pageerror',lambda e:er.append(str(e)[:300]));p.goto(U+'#/p/inicio');p.wait_for_selector('.irb');J=p.evaluate;w=lambda t=250:p.wait_for_timeout(t);foto=lambda n:PR and p.screenshot(path=f'{PR}/pc-{n}.png')
    w(700);foto('inicio');ok(J("document.querySelector('.g4').getBoundingClientRect().bottom<768"),'os números aparecem sem rolar')
    p.keyboard.press('F2');w();ok('p/clientes' in p.url and J("document.activeElement.matches('[data-busca]')"),'F2 vai para a busca');ok(J("document.querySelectorAll('tr[data-linha]').length")==J("DADOS.B.clientes.length")>400,'todos os clientes na tabela')
    L=lambda:J("[...document.querySelectorAll('tr[data-linha] .t-sinal')].map(e=>+e.textContent.replace('−','-').replace(',','.'))")
    p.click('[data-a=ordena][data-v=sinal]');w();a=L();ok(a==sorted(a),'ordena pelo pior sinal');p.click('[data-a=ordena][data-v=sinal]');w();a=L();ok(a==sorted(a,reverse=True),'e ao contrário')
    p.fill('[data-busca]','farofa ana');w();n=J("document.querySelectorAll('tr[data-linha]').length");p.keyboard.press('ArrowDown');p.keyboard.press('Enter');w(350);i=J("document.querySelector('tr.sel').dataset.id");ok(n>1 and p.locator('#folha .lado').count()==1,f'setas e Enter abrem a ficha ao lado ({n} achados)');foto('ficha');p.keyboard.press('ArrowDown');w();ok(J("document.querySelector('tr.sel').dataset.id")!=i and J("document.querySelector('.lado h2').textContent===document.querySelector('tr.sel b').textContent"),'com a ficha aberta, a seta troca de cliente')
    ok(J("(()=>{const r=document.querySelectorAll('tr[data-linha]')[0].getBoundingClientRect();return r.right<=document.querySelector('.lado').getBoundingClientRect().left+1&&document.elementFromPoint(r.left+30,r.top+10).closest('tr')!==null})()"),'a lista continua à vista e clicável');p.keyboard.press('Escape');w();ok(J("document.querySelector('#folha').hidden"),'Esc fecha a ficha')
    p.keyboard.press('F7');w();foto('quadro');p.drag_and_drop('.qc[data-id="105"]','[data-col=Davi]');w();o=J("DADOS.B.os.find(o=>o.id===105)");ok(o['tec']=='Davi' and o['st']=='agendado','arrastou a visita para o Davi: '+str(o.get('hora')));u=J("DADOS.B.os.filter(o=>o.tec==='Davi'&&o.st!=='feito').map(o=>o.dia+o.hora)");ok(len(u)==len(set(u)),'sem duas visitas na mesma hora');p.drag_and_drop('.qc[data-id="105"]','[data-col=""]');w();o=J("DADOS.B.os.find(o=>o.id===105)");ok(o['tec'] is None and o['st']=='novo' and 'hora' not in o,'arrastou de volta');p.drag_and_drop('.qc[data-id="105"]','[data-col=ok]');w();ok(J("DADOS.B.os.find(o=>o.id===105).st")=='novo','não dá para marcar pronto arrastando');ok(p.locator('.qc[data-id="103"]').get_attribute('draggable') is None,'visita pronta não se move')
    p.keyboard.press('F6');w();p.keyboard.type('lima');w();p.keyboard.press('Enter');w();ok('Lima' in p.inner_text('#folha') and J("DADOS.B.os[0].st")=='novo','F6 abre chamado só com o teclado');p.keyboard.press('Escape')
    p.evaluate("TELA.cob='atrasados';IR('p/cobrancas')");w();foto('cobrancas');ok((NA:=p.locator('.tcb tbody tr').count())>=10,'atrasados em tabela');J("window.__r=0");p.locator('.tcb [data-a=recebi]').first.click();w();ok(p.locator('.tcb tbody tr').count()==NA-1 and J("document.querySelector('#folha').hidden"),'Recebi na linha dá baixa sem abrir a ficha');p.keyboard.press('F4');w();ok(f'1 de {NA-1}' in p.inner_text('#folha'),'F4 cobra em sequência');p.keyboard.press('Escape')
    p.keyboard.press('F8');w(600);
    with p.expect_popup() as q:p.click('[data-a=janela]')
    q=q.value;q.wait_for_selector('#vo');ok(q.url.endswith('#/v'),'Ao vivo abre em outra janela');J("ACOES.queda('Centro','18:00')");q.wait_for_function("DADOS.B.quedas.filter(k=>!k.fim).length===1",timeout=4000);ok(True,'e acompanha o que muda na principal');q.close()
    p.evaluate("PROV.S.vercomo({id:'e4'})");w();p.keyboard.press('F9');w();ok('contas' not in p.url,'tecla respeita o acesso da pessoa');p.evaluate("PROV.S.vercomo({id:'e1'});DADOS.zerar();IR('p/ajustes')");w();ok(p.locator('[data-a=instalapc]').count()==0 and p.locator('link[rel=manifest]').count()==0 and p.locator('#quero a[href="sistema/"]').count()==1,'sem liberar: não tem instalar, só o teste grátis');p.evaluate("localStorage.setItem('hr_instala','1')");p.reload();p.wait_for_function('()=>window.PROV');p.evaluate("IR('p/ajustes')");w();ok(p.locator('[data-a=instalapc]').count()==1 and p.locator('link[rel=manifest]').count()==1,'liberado pela HR Smart: instala no computador')
    p.set_viewport_size({'width':390,'height':844});p.evaluate("IR('p/clientes')");w(400);ok(p.locator('table').count()==0 and p.locator('.lst .li').count()>0,'no celular continua como era')
    for a,h in((1100,700),(1280,720),(1920,1080)):
        p.set_viewport_size({'width':a,'height':h})
        for r in 'inicio|clientes|cobrancas|chamados|rede|resultado|contas|equipe|ajustes'.split('|'):
            p.evaluate(f"IR('p/{r}')");w(90)
            for s in(0,1):
                if s:J("PROV.S.cliente({id:'c5'})");w(60)
                g=J("document.documentElement.scrollWidth-innerWidth");g2=J("[...document.querySelectorAll('.tb')].some(t=>t.scrollWidth>t.clientWidth+1)")
                if g>0 or g2:ok(False,f'{a} {r} {"com ficha" if s else ""} corta')
            p.keyboard.press('Escape')
    b.close()
print('TUDO CERTO' if not er else er);sys.exit(bool(er))
