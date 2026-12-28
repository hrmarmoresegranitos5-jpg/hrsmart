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
        c=b.new_context(service_workers='allow',viewport={'width':w,'height':h},color_scheme=cs,locale='pt-BR',timezone_id='America/Bahia');p=c.new_page();p.on('pageerror',lambda e:er.append(str(e)[:200]));p.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None)
        p.goto(U);p.wait_for_selector('.capa')
        for r in '|p/inicio|p/clientes|p/cobrancas|p/chamados|p/rede|p/resultado|p/estoque|p/ajustes|p/mais|p/vender|p/vales|p/historico|p/contas|p/equipe|p/mikrotik|p/caixa|p/relatorios|p/planos|c/conversa|c/wifi|c/teste|v|p/atendente|p/cuidar|p/crescer|p/ligacoes|t|t/101|c|c/parou|c/planos|c/indica|c/faturas|s'.split('|'):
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
    # funções novas
    p.evaluate("DADOS.zerar();IR('p/inicio')");p.wait_for_timeout(300)
    def perg(q):
        p.fill('.pq [name=q]',q);p.press('.pq [name=q]','Enter');p.wait_for_timeout(120);return p.locator('#resp').inner_text().replace('\n',' | ')
    for q,e in(('quem mais me deve?','em atraso'),('quem pode cancelar','em risco'),('quanto sobrou','Sobrou'),('tem porta livre na farofa?','em Farofa'),('visitas do Carlos','com Carlos'),('quantos clientes no centro','em Centro'),('sinal','sinal piorando'),('marina alves','Marina Alves'),('qual a cor do céu','ainda não sei')):
        r=perg(q);ok(e in r,f'pergunta "{q}": {r[:110]}')
    p.evaluate("IR('p/atendente')");p.wait_for_timeout(300);T('[data-a=testar]')
    def fala(t):
        n=p.evaluate("document.querySelectorAll('#jan .ia').length");p.fill('#folha [name=q]',t);p.press('#folha [name=q]','Enter');p.wait_for_timeout(1150);return p.locator('#jan .ia').last.inner_text().replace('\n',' ')
    for t,e in(('oi','O que você precisa'),('me manda o pix','89,90'),('minha internet parou','10 segundos'),('não voltou','técnico'),('quero mais velocidade','500 mega'),('sim','109,90'),('tá lenta','sinal chega bom'),('quero cancelar','pessoa da equipe'),('asdf','Não entendi')):
        r=fala(t);ok(e in r,f'atendente "{t}": {r[:90]}')
    ok(B("clientes.find(c=>c.eu).plano")!='p5','atendente não troca o plano sozinha');ok(B("conv.some(v=>v.troca==='p5'&&v.st==='espera')"),'troca de plano virou pedido');ok(B("os.some(o=>o.c===DADOS.B.clientes.find(c=>c.eu).id)"),'atendente abriu chamado');ok(B("conv[0].st")=='espera','cancelamento foi para uma pessoa')
    if PR:p.screenshot(path=PR+'/chat.png')
    T('[data-a=fecha]');p.wait_for_timeout(200);v=B("conv.find(v=>v.troca).id");T(f'main [data-a=conversa][data-id="{v}"]')
    p.wait_for_timeout(700 if PR else 0)
    if PR:p.screenshot(path=PR+'/troca.png')
    T('[data-a=trocaok]');ok(B("clientes.find(c=>c.eu).plano")=='p5' and B("conv.find(v=>v.troca).st")=='ok','equipe confirma e o plano muda')
    T('[data-a=fecha]');p.wait_for_timeout(200);T('main [data-a=testar]');T('#folha [data-a=testar][data-v=outro]')
    for t,e in(('me manda o pix','CPF do titular'),('111.222.333-44','Restam 2'),('123456789','11 números'),('000.000.001-91','89,90')):
        r=fala(t);ok(e in r,f'outro número "{t}": {r[:80]}')
    h=p.locator('#jan').inner_text();ok('•••.•••.•••-91' in h and '000.000.001' not in h.split('CPF do titular')[-1] and '123456789' not in h,'CPF escondido na conversa')
    if PR:p.screenshot(path=PR+'/cpf.png')
    T('#folha [data-a=testar][data-v=outro]')
    for t in('11122233344','22233344455','33344455566'):r=fala(t)
    ok('5 minutos' in r,'3 erros bloqueiam');r=fala('00000000191');ok('5 minutos' in r and 'R$' not in p.locator('#jan').inner_text(),'bloqueado não mostra dado')
    T('[data-a=fecha]');p.evaluate("IR('p/cuidar')");p.wait_for_timeout(300);T('[data-a=revisa]');T('[data-a=mt][data-v=Carlos]');T('[data-a=marcar]');j=B("os.find(o=>o.revisa).id");p.evaluate(f"ACOES.conclui(DADOS.B.os.find(o=>o.id==={j}),{{sinal:-20,mat:{{con:1}}}})");p.wait_for_timeout(200);ok(p.locator('text=Nenhuma caixa com sinal caindo').count()==1,'revisão da caixa arruma o sinal')
    p.evaluate(f"IR('t/{j}')");p.wait_for_timeout(200);ok(p.locator('text=Visita pronta').count()>=1,'técnico abre a visita da caixa')
    open('/tmp/l.csv','wb').write('Razão Social;CPF;Celular;Bairro;Endereço;Plano;Valor\r\n"Silva; José";111;74 9;Centro;Rua A, 1;Fibra 300MB;89,90\r\nMaria Áurea;222;;Farofa;Rua B;1 Giga;1.099,90\r\n'.encode('cp1252'))
    p.evaluate("IR('p/ligacoes')");p.wait_for_timeout(300);p.set_input_files('[data-planilha]','/tmp/l.csv');T('[data-a=trazer]');p.wait_for_timeout(400);cs=p.evaluate("DADOS.B.clientes.filter(c=>!c.eu).map(c=>[c.nome,DADOS.B.planos.find(q=>q.id===c.plano).mega,DADOS.B.planos.find(q=>q.id===c.plano).preco])");ok(cs==[['Silva; José',300,89.9],['Maria Áurea',1000,1099.9]],f'planilha: {cs}');ok('111' not in p.evaluate("JSON.stringify(DADOS.B.clientes[1])"),'CPF não é guardado')
    for r in 'p/inicio|p/clientes|p/cobrancas|p/chamados|p/rede|p/cuidar|p/crescer|p/atendente|p/resultado|c|t|s'.split('|'):p.evaluate(f"IR('{r}')");p.wait_for_timeout(150)
    p.evaluate("IR('p/clientes')");p.wait_for_timeout(200);T('.lst .li');p.wait_for_timeout(100);p.evaluate("DADOS.zerar();IR('p/inicio')")
    # ao vivo, raio-x e funções novas
    p.evaluate("DADOS.zerar();DADOS.salvar()");p.reload();p.evaluate("IR('v')");p.wait_for_timeout(1500);n0=int(p.inner_text('#vo'));T('[data-a=rompe]');p.wait_for_selector('[data-a=emenda]',timeout=20000);p.wait_for_timeout(1500)
    q=p.evaluate("(q=>[q.cxs.length,q.n,q.de,q.ate,q.tec])(DADOS.B.quedas[0])");ok(q[0]==2 and int(p.inner_text('#vo'))==n0-q[1],f'rompimento: só as caixas depois do ponto caem {q}');ok(B('os[0].tipo')=='Fibra rompida' and B('os[0].tec')==q[4],'chamado foi para o técnico mais perto')
    T('[data-a=vercli]');p.wait_for_timeout(300);ok(p.locator('text=Queda no seu bairro').count()==1,'cliente vê a queda');p.evaluate("IR('v')");p.wait_for_timeout(900);T('[data-a=emenda]');p.wait_for_timeout(1500);ok(int(p.inner_text('#vo'))==n0 and B('os[0].st')=='feito','emendou, todos voltaram')
    d=p.evaluate("DADOS.B.clientes.find(c=>c.ch90>=3&&c.sinal>-25&&!(c.s30-c.sinal>=2.5)&&c.st==='ativo').id");p.evaluate(f"PROV.S.raiox({{id:'{d}'}})");p.wait_for_selector('#laudo');T('[data-a=canal]');p.wait_for_selector('text=canal mais livre');ok(True,'raio-x troca o canal sem visita');T('[data-a=turbo]');ok(p.evaluate(f"DADOS.B.clientes.find(c=>c.id==='{d}').turbo>DADOS.hoje()"),'turbo de 3 dias')
    p.evaluate("PROV.fecha();IR('p/vender')");p.wait_for_timeout(300);x=p.locator('#rua').bounding_box();p.mouse.click(x['x']+x['width']*.9,x['y']+x['height']*.52);p.wait_for_selector('text=Dá para instalar!');p.mouse.click(x['x']+x['width']*.02,x['y']+x['height']*.96);p.wait_for_selector('text=Ainda não dá');ok(True,'vender na rua: perto dá, longe não')
    p.evaluate("IR('p/chamados')");p.wait_for_timeout(300);T('[data-a=organiza]');t=p.inner_text('#fcorpo');T('[data-a=aplica]');ok(p.evaluate("DADOS.B.os.filter(o=>o.st==='novo').length")==0,'dia organizado: '+([l for l in t.splitlines() if 'chão' in l or 'ordem' in l] or ['?'])[0])
    p.evaluate("TELA.cob='atrasados';IR('p/cobrancas')");p.wait_for_timeout(300);T('[data-a=todos]');k=0
    while p.locator('[data-a=proxima]').count() and k<30:T('[data-a=proxima]');k+=1
    ok(k==10,f'cobrança em sequência ({k})');p.evaluate("PROV.fecha();TELA.cob='regua';IR('p/cobrancas')");p.wait_for_timeout(300);ok(p.locator('[data-regua]').count()==5,'cobrança automática')
    r=B('est[0].q');p.evaluate("IR('p/estoque')");p.wait_for_timeout(300);T('[data-a=buscar]');T('[data-a=mt][data-v=Carlos]');T('[data-a=marcar]');p.evaluate("(o=>ACOES.conclui(o,{sinal:-20,mat:{}}))(DADOS.B.os[0])");ok(B('est[0].q')==r+1,'aparelho buscado volta ao estoque')
    p.evaluate("IR('p/vales')");p.wait_for_timeout(300);T('[data-a=gera]');ok(len(set(p.evaluate("DADOS.B.vales.map(v=>v.c)")))==6,'vales diferentes');p.evaluate("IR('c/teste')");p.wait_for_timeout(300);T('[data-a=medir]');p.wait_for_selector('text=Não deu para medir',timeout=15000);ok(True,'sem o medidor, avisa em vez de inventar número');p.evaluate("IR('p/historico')");p.wait_for_timeout(300);ok(p.locator('main .li').count()>4,'histórico anotou');p.evaluate('PROV.S.zerar()');p.wait_for_timeout(500);ok(p.evaluate("DADOS.B.log.length")>0 and not p.evaluate('DADOS.B.vales'),'recomeçar limpa tudo')
    p.evaluate("IR('p/inicio')");p.reload();p.wait_for_timeout(1500);c.set_offline(True);p.reload();p.wait_for_selector('.pq');ok(True,'abre sem internet')
    c.close();b.close()
print('TUDO CERTO' if not er else er);sys.exit(bool(er))
