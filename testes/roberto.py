# Armazém Roberto no navegador: mensagem > pedido > separação > entrega > acerto, mais robô, contraste, sobra de largura e sem internet.
# Rodar na raiz: python3 -m http.server 8123 & python3 testes/roberto.py [pasta dos prints]
import sys, re, os
from playwright.sync_api import sync_playwright
U='http://localhost:8123/roberto/?quieto'; D=sys.argv[1] if len(sys.argv)>1 else '/tmp/rob'; os.makedirs(D,exist_ok=True); er=[]; n=0
def ok(c,t):
    global n; n+=1
    if not c: er.append(t); print('FALHOU',t)
VAR=open('kit/contraste.js').read().replace("getComputedStyle(document.body).backgroundColor","(matchMedia('(prefers-color-scheme:dark)').matches?'rgb(24,22,44)':'rgb(196,194,228)')").replace("v = +v / 255;","v = /^color/.test(c) ? +v : +v / 255;").replace("if (!txt) return;","if (!txt || el.closest('.nav')) return;").replace('for (let e = el; e;','for (let e = el; e && e !== document.documentElement;').replace('ct < 3)','ct < 4.5)')  # o fundo é a luz da marca: usa o tom mais difícil dela
SOBRA="""()=>{const w=innerWidth,o=[];if(document.documentElement.scrollWidth>w+1)o.push('pagina '+document.documentElement.scrollWidth);document.querySelectorAll('#app button,#app .c,#folha button,.nav button').forEach(b=>{if(b.closest('.ch,.demo')||!b.offsetParent)return;if(b.scrollWidth>b.clientWidth+2)o.push('corta: '+b.textContent.slice(0,40))});return o.join(' | ')}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    def nova(w=390,h=844,esc='dark'):
        c=b.new_context(viewport={'width':w,'height':h},color_scheme=esc,has_touch=w<900,is_mobile=w<900,device_scale_factor=2 if w<900 else 1); g=c.new_page(); g.on('pageerror',lambda e:(er.append(str(e)),print('ERRO',e,(e.stack or '')[:500]))); g.on('console',lambda m:m.type=='error' and 'favicon' not in m.text and print('console',m.text)); g.goto(U); g.wait_for_selector('.topo'); g.wait_for_timeout(300); return c,g
    foto=lambda g,x:(g.wait_for_timeout(420),g.screenshot(path=f'{D}/{x}.png'))
    def aba(g,x):
        for a in ('largarasc','fechaconv','fechasep'):
            v=g.locator(f'[data-a={a}]:visible')
            if v.count() and not g.locator('.nav:visible').count(): v.first.click()
        g.click(f'.nav [data-x={x}]')
    c,g=nova(); foto(g,'c1-conversas')
    g.click('.conv:has-text("Josefa")'); g.wait_for_timeout(100); foto(g,'c2-conversa'); g.click('[data-a=monta]'); foto(g,'c3-montar')
    ok(g.locator('.it').count()>=5,'leu os itens'); ok(g.input_value('#r-end')=='rua da igreja, casa azul','endereço lido'); ok(g.input_value('#r-troco')=='200','troco lido'); ok(g.locator('[data-a=confirma]').is_disabled(),'não deixa passar com dúvida')
    while g.locator('.it.du .op button').count(): g.locator('.it.du .op button').first.click()
    g.click('[data-a=rset][data-y=b1]'); g.evaluate('scrollTo(0,1e6)'); foto(g,'c4-fechar'); g.click('[data-a=confirma]'); g.wait_for_timeout(150)
    P=lambda:g.evaluate("()=>{const p=Object.values(__rob.R.S.ped).find(p=>p.nome=='Josefa Lima');return p&&{...p}}"); ok(P() and P()['st']=='fila','foi para a fila'); num=P()['num']
    aba(g,'ped'); foto(g,'c5-pedidos'); aba(g,'sep'); foto(g,'c6-fila'); g.click(f'.cd:has-text("{num} · Josefa")'); foto(g,'c7-separando')
    g.locator('.sp:has-text("Arroz") .nt').click(); foto(g,'c8-naotem'); g.locator('#folha .row').first.click(); ok(any(i.get('st')=='espera' for i in P()['itens']),'troca esperando'); g.wait_for_timeout(6600); ok(not any(i.get('st')=='espera' for i in P()['itens']),'cliente respondeu e trocou')
    g.locator('.sp:has-text("Carne moída") .mk').click(); g.fill('#kg','1,085'); foto(g,'c9-peso'); g.click('#folha .b.p'); ok(any(i['q']==1.085 for i in P()['itens']),'peso real')
    cod=[i['cod'] for i in P()['itens'] if 'Coca' in i['nome']][0]; g.fill('#bipa',cod); g.press('#bipa','Enter'); ok(any('Coca' in i['nome'] and i['st']=='ok' for i in P()['itens']),'bipou')
    for _ in range(12):
        l=g.locator('.sp:not(.ok):not(.fa) .mk')
        if not l.count(): break
        l.first.click(); g.wait_for_timeout(60)
        if g.locator('#kg').count(): g.click('#folha .b.p')
    foto(g,'c10-conferido'); g.click('[data-a=pronto]'); g.click('[data-a=vol][data-x="3"]'); ok(P()['st']=='pronto','pronta')
    aba(g,'ent'); foto(g,'c11-entregas'); g.click(f'.cd:has-text("{num} · Josefa") [data-a=sai]'); g.click('[data-a=leva]'); foto(g,'c12-narua'); g.click(f'.cd:has-text("{num} · Josefa") [data-a=recebe]'); foto(g,'c13-receber')
    g.fill('#rec-v','1'); g.click('[data-a=fim]'); ok(P()['st']=='rota','recebido menor não fecha'); g.fill('#rec-v','200'); g.click('[data-a=fim]'); ok(P()['st']=='fim' and P()['rec']==20000,'entregue')
    aba(g,'loja'); foto(g,'c14-loja')
    # colar mensagem à mão
    aba(g,'conv'); g.click('[data-a=cola]'); g.fill('#c-tel','74 98888-0000'); g.fill('#c-nome','Teste'); g.fill('#c-txt','3 leite e 1 sal'); g.click('#folha .b.p'); ok(g.locator('.it').count()==2,'colou e leu'); g.click('[data-a=largarasc]')
    # atendente: conversa de teste e cliente de mentira
    g.click('[data-a=fechaconv]'); g.click('[data-a=testa]'); D0=lambda t:(g.fill('#t-txt',t),g.press('#t-txt','Enter'),g.wait_for_timeout(1900)); D0('Quero 2 arroz de 5kg'); ok('Tio João' in g.inner_text('#ct'),'pergunta a marca'); foto(g,'t0-marca'); D0('fazenda'); ok('feijão' in g.inner_text('#ct'),'arroz: oferece feijão'); foto(g,'t1-feijao'); D0('sim'); D0('não, só isso'); g.click('[data-a=tvivo]'); g.wait_for_timeout(1900); ok(g.locator('#ct video').count()==1,'tempo real: vídeo'); foto(g,'t2-video'); g.click('[data-a=tloc]'); g.wait_for_timeout(1900); ok('cor da casa' in g.inner_text('#ct'),'localização atual'); D0('casa azul, centro, pix'); foto(g,'t3-resumo'); D0('sim'); TP=lambda:g.evaluate("(()=>{const p=Object.values(__rob.R.S.ped).find(p=>p.tel=='5574900000099');return p&&{...p}})()"); ok(TP() and TP()['geo'] and TP()['st']=='fila','atendente fechou o pedido'); g.click('[data-a=tvoz]'); g.wait_for_timeout(5500); foto(g,'v1-falando'); ok(g.locator('#ct .som').count()>=1 and g.locator('#ct .som i.on').count()==1,'tocando a voz'); g.wait_for_timeout(16000); foto(g,'v2-responde'); ok('Enviado em áudio' in g.inner_text('#ct'),'ela responde em áudio')
    for _ in range(60):
        g.wait_for_timeout(2000)
        if g.evaluate("Object.values(__rob.R.S.ped).some(p=>p.tel=='5574900000031')"): break
    ok(g.evaluate("Object.values(__rob.R.S.ped).some(p=>p.tel=='5574900000031')"),'conversa de voz virou pedido'); g.wait_for_timeout(1500); g.click('#folha [data-a=fecha]'); g.locator('.conv:has-text("Seu Zé")').click(); foto(g,'v3-equipe'); g.click('[data-a=fechaconv]')
    g.click('[data-a=chega]'); g.wait_for_timeout(32000); g.locator('.conv').first.click(); g.evaluate('scrollTo(0,1e6)'); foto(g,'t4-sozinha'); ok(g.evaluate("Object.values(__rob.R.S.ped).some(p=>p.at&&p.tel!='5574900000099')"),'conversa inteira sozinha virou pedido'); g.click('[data-a=assume]'); ok(g.locator('[data-a=devolve]').count()==1,'assumir'); g.click('[data-a=devolve]'); g.click('[data-a=fechaconv]')
    aba(g,'loja'); g.click('[data-a=sub][data-x=atendente]'); g.fill('#par-x','carvão'); g.click('[data-f=par] .b'); g.fill('#bx','linguiça'); g.locator('#lx .row').first.click(); ok(g.locator('[data-a=tirapar]').count()==1,'combinação do dono'); foto(g,'t5-ajustes'); aba(g,'conv')
    # recarregar mantém
    g.reload(); g.wait_for_selector('.topo'); ok(P()['st']=='fim','guardou no aparelho')
    # abrir e salvar sem mexer não muda
    aba(g,'loja'); g.click('[data-a=sub][data-x=produtos]'); a=g.evaluate("JSON.stringify(__rob.R.S.prod)"); g.locator('#lp .row').first.click(); g.click('#folha form .b.p'); ok(a==g.evaluate("JSON.stringify(__rob.R.S.prod)"),'salvar sem mexer não muda produto'); g.locator('#lp .row').first.click(); g.fill('#p-marca','Marca Teste'); g.click('#p-pri'); g.click('#folha form .b.p'); ok(g.evaluate("Object.values(__rob.R.S.prod).some(p=>p.marca=='Marca Teste'&&p.pri==1&&p.nome.includes('Marca Teste'))"),'marca salva e entra no nome')
    g.click('[data-a=importa]'); g.set_input_files('#arq',{'name':'l.csv','mimeType':'text/csv','buffer':'Código;Descrição;Preço venda;Grupo\n789;Carvão 3kg;12,50;Outros\n790;Milho verde;3,99;mercearia\n'.encode('cp1252')}); g.click('[data-a=gravalista]'); ok(g.evaluate("Object.values(__rob.R.S.prod).some(p=>p.nome=='Carvão 3kg'&&p.preco==1250)"),'lista trazida')
    pid=P()['id']; g.goto(U.split('?')[0]+'#a/'+pid); g.reload(); g.wait_for_selector('.pas'); foto(g,'c15-cliente'); c.close()
    # todas as telas: contraste, sobra e robô
    for w,h,nome in ((390,844,'cel'),(360,740,'peq'),(1366,768,'pc')):
        for esc in ('dark','light'):
            c,g=nova(w,h,esc)
            def ver(t):
                g.wait_for_timeout(120); s=g.evaluate(SOBRA); ok(not s,f'{nome} {esc} {t}: {s}'); s=g.evaluate(VAR); ok(not s,f'{nome} {esc} {t} contraste: {s}')
            ver('conversas'); g.click('.conv:has-text("Josefa")'); ver('chat'); g.click('[data-a=monta]'); ver('montar')
            if nome=='pc': foto(g,f'n1-montar-{esc}')
            if nome=='cel' and esc=='light': foto(g,'l1-montar')
            aba(g,'ped'); ver('pedidos')
            if nome=='pc': foto(g,f'n2-pedidos-{esc}')
            g.locator('.cd:visible').first.click(); ver('pedido'); g.click('#folha [data-a=fecha]'); aba(g,'sep'); ver('fila'); g.locator('.cd').first.click(); ver('separando')
            if nome=='pc': foto(g,f'n3-separando-{esc}')
            if nome=='cel' and esc=='light': foto(g,'l2-separando')
            aba(g,'ent'); ver('entregas'); aba(g,'loja')
            for s in ('resumo','atendente','produtos','clientes','equipe','ajustes'):
                g.click(f'[data-a=sub][data-x={s}]'); ver(s)
                if nome=='pc' and s in('resumo','atendente','ajustes'): foto(g,f'n4-{s}-{esc}')
            c.close()
    # robô: 500 toques ao acaso
    import random; random.seed(7)
    for w,h in((390,844),(1366,768)):
        c,g=nova(w,h); g.evaluate("window.print=()=>{};window.open=()=>{};document.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()},true)"); vis=set()
        for k in range(500):
            l=g.evaluate("""()=>{const r=document.querySelector('#folha').hidden?document:document.querySelector('#folha');return [...r.querySelectorAll('button,input[type=checkbox]')].filter(b=>b.offsetParent&&!b.disabled&&b.dataset.a!='zera'&&b.dataset.a!='copia'&&b.dataset.a!='planilha').map((b,i)=>{b.dataset.rb=i;return (b.dataset.a||b.id||b.className)+''})}""")
            if not l: break
            i=min((random.randrange(len(l)) for _ in range(3)),key=lambda j:l[j] in vis); vis.add(l[i]); g.evaluate("i=>document.querySelector(`[data-rb='${i}']`)?.click()",i)
            if k%25==0: g.wait_for_timeout(30)
            if g.locator('.topo').count()==0: ok(False,'robô sumiu com a tela em '+l[i]); break
        print('robô',w,len(vis),'botões diferentes'); c.close()
    # sem internet
    c,g=nova(); g.evaluate("navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready)"); g.wait_for_timeout(1500); c.set_offline(True); g.reload(); g.wait_for_selector('.topo'); g.wait_for_timeout(300); aba(g,'sep'); ok(g.locator('.cd').count()>0,'abre sem internet'); c.close()
    # apresentação inteira
    c,g=nova(); g.click('[data-hrt-ap]')
    for k in range(20):
        g.wait_for_timeout(450); t=g.locator('#hrt h3').inner_text(); a=g.locator('.hrt-alvo').count(); ok(k==0 or a,'apresentação sem alvo: '+t)
        if k in(2,3,6): foto(g,f'a{k}')
        f=g.locator('#hrt [data-h=prox]'); u=f.inner_text(); f.click()
        if u=='Terminar': break
    ok(g.locator('#hrt').count()==0,'terminou'); c.close(); b.close()
print(f'{n-len(er)} de {n} certos'); sys.exit(1 if er else 0)
