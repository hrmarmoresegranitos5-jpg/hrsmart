# Bar que fecha às 2h: o fechamento pega a noite inteira. Uso, na raiz: python3 -m http.server 8765 e python3 testes/fechamento-madrugada.py
import sys
from playwright.sync_api import sync_playwright
ruim=0
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':390,'height':844},service_workers='block',locale='pt-BR',timezone_id='America/Bahia'); g=c.new_page()
    g.goto('http://localhost:8765/pedidocerto/index.html?loja=barao&sistema'); g.wait_for_timeout(2500)
    ini=lambda a,f,t:g.evaluate("([a,f,t])=>{S.loja.abre=a;S.loja.fecha=f;return new Date(inicioDoDia(new Date(t).getTime())).toLocaleString('pt-BR').slice(0,17)}",[a,f,t])
    diz(ini('17:00','02:00','2026-12-29T01:30:00')=='28/12/2026, 06:00','1h30 ainda é a noite de ontem',ini('17:00','02:00','2026-12-29T01:30:00'))
    diz(ini('17:00','02:00','2026-12-28T23:00:00')=='28/12/2026, 06:00','23h: noite de hoje')
    diz(ini('17:00','02:00','2026-12-29T18:00:00')=='29/12/2026, 06:00','no dia seguinte começa do zero')
    diz(ini('17:00','23:00','2026-12-29T01:30:00')=='29/12/2026, 00:00','loja que fecha antes da meia-noite: igual a antes')
    diz(ini('18:00','00:00','2026-12-29T00:40:00')=='28/12/2026, 04:00','fecha à meia-noite e atrasa')
    diz(ini('00:00','00:00','2026-12-29T01:30:00')=='29/12/2026, 00:00','24 horas: dia do calendário')
    g.evaluate("S.loja.abre='17:00';S.loja.fecha='02:00';window.now=()=>new Date('2026-12-29T01:30:00').getTime();S.vendas=[['2026-12-28T20:00:00',50],['2026-12-29T01:00:00',30],['2026-12-27T21:00:00',999]].map(([e,v],i)=>({id:i,em:new Date(e).getTime(),total:v,itens:[],formas:[{forma:'Pix',valor:v}]}));fechamentoDia()")
    t=g.inner_text('#mbox').replace('\xa0',' '); diz('28/12/2026' in t and 'R$ 80,00' in t and '999' not in t,'soma antes e depois da meia-noite',t[:120].replace('\n',' '))
    b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
