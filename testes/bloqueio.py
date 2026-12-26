# Aviso na tela de bloqueio, na demonstração (o da loja na nuvem está em pedidocerto-worker/teste/bloqueio.py). Uso, na raiz: python3 -m http.server 8765 e python3 testes/bloqueio.py
import sys
from playwright.sync_api import sync_playwright
ruim=0
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chromium'); c=b.new_context(viewport={'width':390,'height':844},permissions=['notifications']); c.add_init_script("sessionStorage.setItem('pc_bar_ab','1');sessionStorage.setItem('pc_mostra_ok','1')")
    g=c.new_page(); g.goto('http://localhost:8765/pedidocerto/index.html?loja=barao&sistema'); g.wait_for_timeout(1000); g.evaluate("navigator.serviceWorker.register('aviso-sw.js').then(()=>navigator.serviceWorker.ready).then(()=>1)")
    g.evaluate("ui.gar.user='Ana';setView('garcom')"); g.wait_for_timeout(300); diz(g.locator('.at-liga').count()==1,'convida a ligar'); g.click('.at-liga .btn'); g.wait_for_timeout(400); diz(g.evaluate("localStorage.getItem('pc_at_av')")=='1','ligou'); g.click('#mbox .btn:has-text("Testar")'); g.wait_for_timeout(7000)
    N="navigator.serviceWorker.getRegistration().then(r=>r.getNotifications()).then(l=>l.map(n=>({t:n.title,b:n.body,fica:n.requireInteraction,bt:n.actions.map(a=>a.title),d:n.data})))"
    n=g.evaluate(N); print(n); diz(len(n)==1 and n[0]['bt']==['Tô indo','Agora não'] and n[0]['fica'],'aviso com o botão Tô indo e que não some sozinho')
    if n: g.evaluate(f"navigator.serviceWorker.dispatchEvent(new MessageEvent('message',{{data:{{avisoAbriu:{{v:'garcom',vou:'{n[0]['d']['vou']}'}}}}}}))"); g.wait_for_timeout(300); diz('Você está indo' in g.inner_text('#app'),'tocou em Tô indo: a mesa é dela')
    b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
