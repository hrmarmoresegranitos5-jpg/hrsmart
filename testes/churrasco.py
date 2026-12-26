# Churrascaria: o que a casa serve, churrasco inteiro e meio com preço por carne e acompanhamentos do dono. Uso, na raiz: python3 -m http.server 8765 e python3 testes/churrasco.py [pasta]
import sys
from playwright.sync_api import sync_playwright
U='http://localhost:8765/pedidocerto/index.html'; D=sys.argv[1] if len(sys.argv)>1 else ''; ruim=0
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]
    for cs,w,h in (('dark',390,844),('light',1366,768)):
        c=b.new_context(viewport={'width':w,'height':h},service_workers='block',color_scheme=cs,locale='pt-BR',timezone_id='America/Bahia'); c.add_init_script("sessionStorage.setItem('pc_mostra_ok','1');sessionStorage.setItem('pc_dono','1');localStorage.setItem('pc_aviso_ok','1');sessionStorage.setItem('pc_cxu','Ana');sessionStorage.setItem('pc_quem_ok','1')")
        g=c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto(U+'?ramo=churrascaria'); g.wait_for_timeout(1200)
        foto=lambda n:D and (g.wait_for_timeout(700),g.screenshot(path=f'{D}/ch-{cs}-{n}.png'))
        g.evaluate("window.comDono=(t,f)=>f();0"); n0=g.evaluate("S.produtos.map(p=>p.id).join()"); diz('ch1,ch2' in n0,cs,'exemplo tem inteiro e meio')
        g.evaluate("S.loja.respeitarHorario=false;ui.pn.tab='loja';setView('painel');document.querySelector('.sv').scrollIntoView({block:'center'})"); foto('serve')
        for t in ('Self-service','Prato feito (PF)','Tábuas','Espetos','Marmitas'):
            g.locator('.sv',has_text=t).click(); g.wait_for_timeout(500)
        diz(g.evaluate("[...new Set(S.produtos.map(p=>p.cat))].join()")=='Churrasco,Acompanhamentos,Sobremesas,Bebidas',cs,'só churrasco: cardápio',g.evaluate("[...new Set(S.produtos.map(p=>p.cat))].join()"))
        g.locator('.sv',has_text='Churrasco inteiro').click(); g.wait_for_timeout(500); diz(g.evaluate("PCServe.on('churrasco')"),cs,'não deixa desligar tudo')
        # preços e acompanhamentos do dono
        g.fill('[data-p1="0"]','75'); g.fill('[data-p2="0"]','40,50'); g.fill('[data-p2="3"]',''); g.locator('.cha',has_text='Farofa').click(); g.locator('.cha',has_text='Salada').click(); g.evaluate("document.querySelector('#chc').scrollIntoView()"); foto('config'); g.click('text=Salvar churrasco'); g.wait_for_timeout(300)
        P=lambda i:g.evaluate("i=>{const p=S.produtos.find(p=>p.id===i);return [p.preco,p.grupos[0].opcoes.map(o=>o.nome.slice(0,5)+(p.preco+o.preco)).join(),p.acomp.join()]}",i)
        diz(P('ch1')==[60,'Boi75,Porco65,Lingu60,Carne80,Misto72','Arroz,Feijão tropeiro,Vinagrete,Mandioca frita,Farofa'],cs,'inteiro',P('ch1')); diz(P('ch2')[1]=='Boi40.5,Porco35,Lingu32,Misto39',cs,'meio sem carneiro',P('ch2')[1])
        g.fill('[data-p2="0"]','90'); g.click('text=Salvar churrasco'); g.wait_for_timeout(200); diz(P('ch2')[1].startswith('Boi40.5'),cs,'meio mais caro que inteiro não salva')
        g.click('text=+ Outra carne'); g.fill('#chn','Frango'); g.fill('#chp1','55'); g.fill('#chp2','30'); g.click('#chok'); g.wait_for_timeout(200); diz(P('ch2')[1].startswith('Boi40.5'),cs,'com erro na tela, avisa antes'); g.evaluate("closeModal();render()")
        g.click('text=+ Outra carne'); g.fill('#chn','Frango'); g.fill('#chp1','55'); g.fill('#chp2','30'); g.click('#chok'); g.wait_for_timeout(300); diz('Frang30' in P('ch2')[1] and P('ch1')[0]==55,cs,'carne nova entrou')
        # cliente monta
        g.evaluate("setView('cliente');setMesa('delivery')"); g.wait_for_timeout(300); g.evaluate("ui.calcN=5;render();document.querySelector('.calc').scrollIntoView()"); t=g.inner_text('.calc'); diz('Churrasco inteiro' in t and 'Meio churrasco' in t and 'alho' not in t.lower(),cs,'calculadora usa inteiro e meio'); foto('calc')
        g.evaluate("abrirProd('cli','ch1',1)"); g.wait_for_timeout(200); g.click('#mbox >> text=Boi'); foto('cliente'); diz('75,00' in g.inner_text('#mbox') and 'Acompanha' in g.inner_text('#mbox'),cs,'cliente vê preço da carne'); g.evaluate("closeModal()")
        g.evaluate("setView('caixa')"); g.wait_for_timeout(200); diz(g.locator('button:has-text("Self-service")').count()==0,cs,'caixa sem self-service'); 
        g.evaluate("ui.pn.tab='loja';setView('painel')"); g.wait_for_timeout(200)
        for t in ('Marmitas','Espetos','Self-service','Tábuas','Prato feito (PF)'):
            g.locator('.sv',has_text=t).click(); g.wait_for_timeout(500)
        diz(sorted(g.evaluate("S.produtos.map(p=>p.id)"))==sorted(n0.split(',')) and g.evaluate("S.guardados.length")==0,cs,'religou: nada se perdeu')
        for x in (360,390,1366): g.set_viewport_size({'width':x,'height':844}); g.wait_for_timeout(200); diz(g.evaluate("document.documentElement.scrollWidth<=innerWidth"),cs,'sem sobra',x)
        c.close()
    c=b.new_context(viewport={'width':390,'height':844},service_workers='block'); c.add_init_script("sessionStorage.setItem('pc_mostra_ok','1');sessionStorage.setItem('pc_dono','1');localStorage.setItem('pc_aviso_ok','1')"); g=c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto(U+'?loja=gomes&sistema'); g.wait_for_timeout(1500)
    x=g.evaluate("JSON.stringify([S.produtos.slice(0,2).map(p=>[p.nome,p.preco]),PCServe.cfg()])"); diz('"Churrasco inteiro",70' in x and '["Boi",70,38,1]' in x,'loja com churrasco próprio: lê a config dela',x[:260]); c.close(); diz(not er,'sem erro',er[:3])
print('Tudo certo' if not ruim else f'{ruim} problema(s)'); sys.exit(bool(ruim))
