# Provedor no Padrão HR: robô que clica em tudo, contraste 4,5:1 medido na tela pronta, letra mínima, corte em 360 px, LGPD, funções, Ir para, CPF e abertura.
# Uso: python3 testes/provedor-padrao.py [pasta dos prints]
import sys,os,io,http.server,threading,functools,re
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
RZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PR=sys.argv[1] if len(sys.argv)>1 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=RZ));threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_port}/provedor/'
er=[]
def ok(c,t):print('ok ' if c else 'ERRO',t,flush=True);er.append(t) if not c else None
TELAS='|p/inicio|p/clientes|p/cobrancas|p/chamados|p/rede|p/resultado|p/estoque|p/ajustes|p/mais|p/atendente|p/cuidar|p/crescer|p/vender|p/vales|p/contas|p/equipe|p/mikrotik|p/caixa|p/relatorios|p/planos|p/historico|p/ligacoes|t|t/101|c|c/dados|c/wifi|c/teste|c/conversa|c/planos|c/indica|c/faturas|s|v'.split('|')
TXT="""()=>[...document.querySelectorAll('body *')].flatMap(e=>{if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')return[];if(e.closest('#abertura,[disabled],svg'))return[];const n=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim());if(!n.length)return[];const c=getComputedStyle(e);if(c.visibility==='hidden')return[];let op=1;for(let q=e;q;q=q.parentElement)op*=+getComputedStyle(q).opacity;if(op<.5)return[];const g=document.createRange();g.selectNode(n[0]);const r=g.getBoundingClientRect();if(r.width<3||r.height<6||r.bottom<2||r.top>innerHeight-2||r.left<0||r.right>innerWidth+1)return[];const m=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!m||!(m===e||e.contains(m)||m.contains(e)))return[];const mn=document.querySelector('#mn');if(mn&&mn.offsetParent!==undefined&&!mn.contains(e)){const k=mn.getBoundingClientRect();if(k.height&&r.bottom>k.top&&r.right>k.left&&r.left<k.right)return[]}return[{t:n[0].textContent.trim().slice(0,28),c:c.color,s:parseFloat(c.fontSize),w:+c.fontWeight,b:[r.left,r.top,r.right,r.bottom]}]})"""
lum=lambda a:(lambda v:.2126*v[...,0]+.7152*v[...,1]+.0722*v[...,2])(np.where(a<=.03928,a/12.92,((a+.055)/1.055)**2.4))
def contraste(p,onde,ruim,peq):
    T=p.evaluate(TXT);p.add_style_tag(content='.semtx *{color:transparent!important;-webkit-text-fill-color:transparent!important}');p.evaluate("document.documentElement.classList.add('semtx')");p.wait_for_timeout(60);im=np.asarray(Image.open(io.BytesIO(p.screenshot())).convert('RGB'))/255;p.evaluate("document.documentElement.classList.remove('semtx')")
    for q in T:
        x0,y0,x1,y1=[int(v) for v in q['b']];r=im[max(0,y0):y1+1,max(0,x0):x1+1].reshape(-1,3)
        if not len(r):continue
        n=[float(v) for v in re.findall(r'[\d.]+',q['c'])];
        if q['c'].startswith('color('):n=[v*255 for v in n[:3]]+n[3:]
        a=n[3] if len(n)>3 else 1;f=np.median(r,0);c=np.array(n[:3])/255*a+f*(1-a);A,B=sorted((float(lum(c)),float(lum(f))));k=(B+.05)/(A+.05);lim=3 if q['s']>=24 or(q['s']>=18.6 and q['w']>=700) else 4.5
        if k<lim:ruim.setdefault((q['t'],round(k,1)),onde)
        if q['s']<14:peq.setdefault((q['t'],q['s']),onde)
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def pg(w,h,cs='light',mob=0):
        c=b.new_context(viewport={'width':w,'height':h},color_scheme=cs,locale='pt-BR',timezone_id='America/Bahia',is_mobile=bool(mob),has_touch=bool(mob),service_workers='block',accept_downloads=True);c.route('**/*workers.dev/**',lambda r:r.abort());p=c.new_page();p.on('pageerror',lambda e:er.append(f'{w} {p.url[-20:]} '+str(e)[:200]));p.add_init_script("window.print=()=>{window.IMP=(window.IMP||0)+1};window.open=()=>null");return p
    T=lambda p,s:p.locator(s).first.click();B=lambda p,s:p.evaluate('DADOS.B.'+s)
    # abertura
    p=pg(390,844,mob=1);p.goto(U,wait_until='commit');p.wait_for_selector('#abertura.ab-1');p.wait_for_timeout(700);PR and p.screenshot(path=PR+'/abertura.png');t=0
    while p.locator('#abertura').count() and t<30:p.wait_for_timeout(100);t+=1
    ok(t<18,'abertura some sozinha');p.goto('about:blank');p.goto(U+'#/c');p.wait_for_selector('.net');ok(p.locator('#abertura').count()==0,'link direto não espera a abertura')
    # contraste, letra e corte
    ruim,peq={},{}
    for w,h,cs in((390,844,'light'),(360,780,'dark'),(1366,768,'light'),(1366,768,'dark')):
        p=pg(w,h,cs);p.goto(U+'#/p/inicio');p.wait_for_selector('.tela');p.add_style_tag(content='*,*::before,*::after{animation:none!important;transition:none!important}')
        for r in TELAS:
            p.evaluate(f"PROV.fecha();IR('{r}')");p.wait_for_timeout(130);L=p.evaluate("document.documentElement.scrollWidth-innerWidth")
            if L>0:ok(False,f'{w} {r} passa {L}px')
            contraste(p,f'{w} {cs} {r}',ruim,peq);PR and p.screenshot(path=f"{PR}/{w}-{cs}-{(r or 'capa').replace('/','-')}.png")
        if w!=1366:
            for md,tr in(('vidro',30),('vidro',70),('logo',50),('liso',50)):
                p.evaluate(f"DADOS.B.vmodo='{md}';DADOS.B.vidro={tr};PROV.S.vidro({{v:{tr}}})")
                for r in('p/inicio','p/cobrancas','p/ajustes','c','s'):p.evaluate(f"IR('{r}')");p.wait_for_timeout(120);contraste(p,f'{w} {cs} {md}{tr} {r}',ruim,peq);PR and p.screenshot(path=f"{PR}/{w}-{cs}-{md}{tr}-{r.replace('/','-')}.png")
        p.context.close()
    ok(not ruim,f'contraste de 4,5:1 na tela pronta {list(ruim.items())[:25]}');ok(not peq,f'nenhuma letra menor que 14 px {list(peq.items())[:25]}')
    # robô
    for w,h,cs in((390,844,'dark'),(1366,768,'light')):
        p=pg(w,h,cs,w<700);p.goto(U+'#/p/inicio');p.wait_for_selector('.tela');n=0;vi=set()
        for r in TELAS:
            for i in range(60):
                p.evaluate("(()=>{DADOS.zerar();TELA.w=null;PROV.fecha();document.querySelector('.irp')?.remove();document.querySelector('#hrt')?.remove()})()");p.evaluate(f"IR('{r}')");k=p.evaluate("""i=>{const l=[...document.querySelectorAll('#app [data-a],#app .hr-chave')].filter(e=>e.offsetParent);const e=l[i];if(!e)return 'fim';const k=(e.dataset.a||'chave')+'|'+(['cliente','os','cobrar','recebi','caixa','conversa'].includes(e.dataset.a)?'':e.dataset.v||e.textContent.slice(0,14));return k}""",i)
                if k=='fim':break
                if (r,k) in vi:continue
                vi.add((r,k));p.evaluate("i=>{const e=[...document.querySelectorAll('#app [data-a],#app .hr-chave')].filter(e=>e.offsetParent)[i];if(e&&!e.disabled)e.click()}",i);n+=1;p.wait_for_timeout(15)
                m=p.evaluate("[...document.querySelectorAll('#folha:not([hidden]) [data-a]')].filter(e=>e.offsetParent&&!e.disabled&&e.dataset.a!=='fecha').length")
                for j in range(min(m,9)):
                    kk=(r,k,j)
                    if p.evaluate("j=>{const e=[...document.querySelectorAll('#folha:not([hidden]) [data-a]')].filter(e=>e.offsetParent&&!e.disabled&&e.dataset.a!=='fecha')[j];if(e){e.click();return 1}return 0}",j):n+=1
        p.wait_for_timeout(900);ok(n>200,f'robô {w}: {n} toques sem erro');p.context.close()
    # funções novas do padrão
    p=pg(390,844,mob=1);p.goto(U+'#/p/ajustes');p.wait_for_selector('#funcoes');p.evaluate("document.querySelector('[data-mod=vales]').click()");p.evaluate("IR('p/mais')");p.wait_for_timeout(200);ok(p.locator('text=Vales de Wi-Fi').count()==0,'função desligada some do menu');p.evaluate("IR('p/vales')");p.wait_for_timeout(200);ok('desligado' in p.inner_text('main'),'e explica como ligar')
    n=B(p,"clientes.filter(c=>c.st!=='cancelado').length");v=p.evaluate("PROV.soma().rec");p.evaluate("PROV.S.tirar({id:'c7'})");s=p.locator('[data-segure]').last;s.tap();p.wait_for_timeout(300);ok(B(p,"clientes.find(c=>c.id==='c7').nome")!='Cliente removido','toque rápido não apaga')
    nome=B(p,"clientes.find(c=>c.id==='c7').nome");x=s.bounding_box();p.evaluate("e=0");p.mouse.move(x['x']+90,x['y']+20);p.mouse.down();p.wait_for_timeout(1500);p.mouse.up();p.wait_for_timeout(300);ok(B(p,"clientes.find(c=>c.id==='c7').nome")=='Cliente removido' and nome not in p.evaluate("localStorage.getItem(DADOS.K)"),'segurou: os dados somem');ok(abs(p.evaluate("PROV.soma().rec")-v)<.01,'o relatório não muda')
    p.evaluate("PROV.S.desativa({id:'c8'})");ok(B(p,"clientes.find(c=>c.id==='c8').st")=='cancelado','só desativar');p.evaluate("PROV.S.reativa({id:'c8'})");ok(B(p,"clientes.find(c=>c.id==='c8').st")=='ativo','e reativar')
    p.evaluate("IR('c/dados')");p.fill('[name=rua]','Rua Nova, 99');T(p,'[data-f8=dados] .b.p');ok(B(p,"clientes.find(c=>c.eu).rua")=='Rua Nova, 99','cliente corrige os dados');T(p,'[data-a=meuapaga]');T(p,'[data-a=meuapaga2]');ok(B(p,"conv[0].tema")=='Pedido de privacidade','pedido de apagar chega na equipe')
    for q,e in(('11111111111',0),('52998224725',1),('52998224724',0),('11222333000181',1),('11222333000180',0)):ok(p.evaluate(f"!!EXTRA.doc('{q}')")==bool(e),f'documento {q}')
    p.evaluate("IR('p/clientes');PROV.S.carne({id:'c5'})");p.fill('[name=cpf]','123');T(p,'[data-f8=cpf] .b.p');ok('não confere' in p.inner_text('#recado'),'erro aparece dentro da janela');T(p,'[data-a=cpfex]');T(p,'[data-f8=cpf] .b.p');p.wait_for_function('window.IMP>0',timeout=9000);ok('000.000.001-91' in p.locator('#papel').text_content() and '00000000191' not in p.evaluate("JSON.stringify(localStorage)"),'carnê com CPF, que não fica guardado')
    p.evaluate("PROV.fecha();IR('p/clientes')");p.fill('[data-busca]','LIMA ana');p.wait_for_timeout(200);ok(p.locator('.lst .li').count()>=1,'busca sem acento e em qualquer ordem');ok(p.evaluate("document.documentElement.classList.contains('teclado')&&getComputedStyle(document.querySelector('#mn')).display==='none'"),'com o teclado aberto o menu some')
    p.evaluate("DADOS.zerar();IR('s')");p.wait_for_timeout(200)
    def pede():
        T(p,'[data-a=bairro][data-v=Farofa]');T(p,'[data-a=pedir][data-v=p5]')
    pede();p.fill('[name=nome]','Joana Teste');p.fill('[name=tel]','74900003000');p.fill('[name=rua]','Rua Nova, 12');p.evaluate("document.querySelector('[name=ok]').click()");T(p,'form .b.p');p.wait_for_selector('text=Pedido feito!');ok(B(p,'os[0].aceite')>0,'aceite guardado com data');p.evaluate("IR('s')");p.wait_for_timeout(200);pede();ok(p.locator('.hrc').inner_text().count('Joana')==1,'site lembra a cliente');ok(p.locator('[name=ok]').is_checked()==False,'aceite nunca vem marcado')
    for a,ext in(('copiacsv','.csv'),('copiatudo','.json')):
        with p.expect_download() as d:p.evaluate(f"PROV.S.{a}()")
        ok(d.value.suggested_filename.endswith(ext),'cópia dos dados '+d.value.suggested_filename)
    p.context.close();p=pg(1366,768);p.goto(U+'#/p/inicio');p.wait_for_selector('.irb');p.keyboard.press('Control+k');p.wait_for_timeout(300);p.keyboard.type('contas');PR and p.screenshot(path=PR+'/irpara.png');p.keyboard.press('Enter');p.wait_for_timeout(300);ok('p/contas' in p.url,'Ctrl+K leva para a tela')
    for r in 'clientes|cobrancas|chamados|rede|resultado|estoque|ajustes|atendente|cuidar|crescer|vender|vales|contas|equipe|mikrotik|historico|ligacoes|caixa|relatorios|planos'.split('|'):
        p.evaluate(f"IR('p/{r}')");p.wait_for_timeout(80)
        if 'como funciona' not in p.inner_text('main'):ok(False,'sem ajuda: '+r)
    ok(True,'todas as telas têm a ajuda de uma linha');b.close()
s=''.join(open(f'{RZ}/provedor/{f}').read() for f in('app.js','extra.js','mais.js','vivo.js','tempo.js','pro.js','padrao.js','index.html','privacidade.html'));ok(not re.search('[—–\U0001F300-\U0001FAFF]',s),'sem travessão nem emoji')
print('TUDO CERTO' if not er else er);sys.exit(bool(er))
