# Demonstração do provedor: apresentação completa com voz. Uso: python3 testes/provedor-palestra.py [pasta dos prints]   |   --roteiro grava midia/roteiro-provedor.json com as falas
import http.server,threading,functools,sys,os,json
from playwright.sync_api import sync_playwright
RZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));RO='--roteiro' in sys.argv;A=[a for a in sys.argv[1:] if a[0]!='-'];PR=A[0] if A else None;er=[]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=RZ));threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_port}/provedor/'
def ok(c,t,x=''):print('ok ' if c else 'ERRO',t,'' if c else str(x)[:400],flush=True);er.append(t) if not c else None
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    for n,w,h,cs in(('note',1366,768,'light'),('cel',390,844,'dark')):
        c=b.new_context(viewport={'width':w,'height':h},color_scheme=cs,is_mobile=w<500,has_touch=w<500,locale='pt-BR',timezone_id='America/Bahia',service_workers='block');c.route('**/*workers.dev/**',lambda r:r.abort());p=c.new_page();p.on('pageerror',lambda e:ok(0,n+': sem erro na tela',e));J=p.evaluate
        p.goto(U+'#/p/inicio');p.wait_for_timeout(1500)
        if RO:
            t=J("PALESTRA.textos()");f=J("PALESTRA.falas()");d=dict(zip(J("PALESTRA.textos().map(HRVoz.codigo)"),t));json.dump({'voz':'pt-BR-ThalitaMultilingualNeural','taxa':'+8%','tom':'+3Hz','falas':[[k,v] for k,v in d.items()]},open(RZ+'/midia/roteiro-provedor.json','w'),ensure_ascii=False,indent=1);print(len(d),'falas');sys.exit()
        lista=set(json.load(open(RZ+'/kit/apresentacao/voz/lista.json')));falta=[k for k in J("PALESTRA.falas()") if k not in lista or not os.path.exists(f'{RZ}/kit/apresentacao/voz/{k}.mp3')];ok(not falta,n+': todas as falas gravadas',falta)
        antes=J("JSON.stringify(DADOS.B)");J("PROV.S.palestra()");p.wait_for_timeout(400)
        if PR:p.screenshot(path=f'{PR}/p-{n}-abre.png')
        p.click('[data-a=palcheia]');N=J("PALESTRA.CENAS.length");ruim=[]
        for i in range(N):
            J(f"PALESTRA.mostra({i})");p.wait_for_timeout(1500 if i not in(6,11) else 9000)
            q=J("""()=>{const c=PALESTRA.CENAS[PALESTRA.n],b=document.querySelector('.pa-b').getBoundingClientRect(),a=document.querySelector('.pa-alvo')?.getBoundingClientRect(),t=document.querySelector('.pa-t p'),s=document.querySelector('.pa-s');return {n:PALESTRA.n,t:c.t,alvo:!c.a||!!a,vis:!a||(a.top<b.top-60&&a.bottom>60),barra:b.bottom<=innerHeight+1&&b.height<innerHeight*.42,lado:document.documentElement.scrollWidth<=innerWidth+1,corta:t.scrollHeight>t.clientHeight+2,slide:!s||s.scrollHeight<=s.clientHeight+2}}""")
            if q['n']!=i or not all(q[k] for k in('alvo','vis','barra','lado','slide')) or q['corta']:ruim.append((i,q))
            if PR:p.screenshot(path=f'{PR}/p-{n}-{i:02d}.png')
        ok(not ruim,n+f': {N} partes apontam certo e cabem',ruim);ok(J("U=>PROV.U.mo.i")>=0,n+': história rodou')
        # anda sozinha pela voz; pausa; toque no sistema pausa
        J("PALESTRA.mostra(2)")
        try:p.wait_for_function('()=>PALESTRA.n===3',timeout=30000);ok(True,n+': passa sozinha quando a fala acaba')
        except Exception:ok(0,n+': passa sozinha quando a fala acaba',J("[HRVoz.estado(),PALESTRA.n]"))
        p.click('[data-pa=play]');p.wait_for_timeout(300);a=J("HRVoz.estado()?.t");p.wait_for_timeout(900);ok(J("PALESTRA.parado")==1 and J("HRVoz.estado()?.t")==a and J("PALESTRA.n")==3,n+': pausar segura a voz e a parte');p.click('[data-pa=play]');p.wait_for_timeout(700);ok((J("HRVoz.estado()?.t") or 0)>(a or 0),n+': continuar segue de onde parou',J("HRVoz.estado()"))
        p.mouse.click(w/2,200);p.wait_for_timeout(200);ok(J("PALESTRA.parado")==1,n+': tocar no sistema pausa sozinho')
        if w>500:p.keyboard.press('Escape')
        else:p.click('[data-pa=x]')
        p.wait_for_timeout(500);ok(J("JSON.stringify(DADOS.B)")==antes and not J("PALESTRA.ativo") and p.locator('#pal').count()==0 and J("HRVoz.estado()") is None,n+': sair cala a voz e devolve os dados de exemplo')
        # sem voz: anda pelo tempo de leitura. Rápida é menor
        J("PALESTRA.comeca(1);HRVoz.ligar(false)");ok(J("document.querySelectorAll('.pa-c button').length")>=6,n+': rápida abre')
        try:p.wait_for_function('()=>PALESTRA.n===1',timeout=20000);ok(True,n+': sem voz também anda')
        except Exception:ok(0,n+': sem voz também anda')
        J("PALESTRA.sai()");c.close()
    b.close()
print('\nTUDO CERTO' if not er else f'\n{len(er)} ERRO(S)');sys.exit(1 if er else 0)
