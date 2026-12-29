# Provedor: selo da HR com a versão, atualização sozinha só com o sistema parado e aviso de erros sem dado de cliente (demonstração; a versão instalada fica em provedor-sistema.py).
# Uso: python3 testes/provedor-versao.py [pasta dos prints]
import sys,os,http.server,threading,functools,re,json
from playwright.sync_api import sync_playwright
RZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PR=sys.argv[1] if len(sys.argv)>1 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=RZ));threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_port}/provedor/'
er=[]
def ok(c,t,x=''):print('ok ' if c else 'ERRO',t,'' if c else str(x)[:300],flush=True);er.append(t) if not c else None
HT=open(RZ+'/provedor/index.html').read();V=int(re.search(r'"app\.js\?v=(\d+)',HT)[1])
le=lambda f:open(RZ+'/provedor/'+f).read()
ok(all(str(V)==re.search(r,le(f))[1] for f,r in(('sw.js',r'provedor-v(\d+)'),('padrao.js',r'VERSAO = (\d+)'),('sistema/base.js',r'VER = (\d+)'),('sistema/sw.js',r'provsis-v(\d+)'),('sistema/index.html',r'base\.js\?v=(\d+)'),('index.html',r'data-v="(\d+)'),('sistema/index.html',r'data-v="(\d+)'),('sistema/c/index.html',r'data-v="(\d+)'),('sistema/site/index.html',r'data-v="(\d+)'))),'a versão é a mesma em todos os arquivos')
VIS="[...document.querySelectorAll('[data-hrselo]')].find(e=>e.offsetParent)"
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def ap(w,h,cs,sw='block',rota='#/p/inicio'):
        c=b.new_context(viewport={'width':w,'height':h},color_scheme=cs,locale='pt-BR',timezone_id='America/Bahia',is_mobile=w<500,has_touch=w<500,service_workers=sw);v={'v':V,'e':[]}
        c.add_init_script("try{localStorage.setItem('hr_erros_url','https://erros.teste/erro')}catch{}")
        c.route('**/*workers.dev/**',lambda r:r.abort());c.route('https://erros.teste/**',lambda r:(v['e'].append(json.loads(r.request.post_data)),r.fulfill(status=200,body='{}')))
        if sw=='block':c.route(re.compile(r'/provedor/(index\.html)?(\?|$)'),lambda r:r.fulfill(content_type='text/html',body=re.sub(r'("app\.js\?v=)\d+',lambda m:m[1]+str(v['v']),HT)))
        p=c.new_page();p.on('pageerror',lambda e:v.setdefault('pg',[]).append(str(e)[:200]));p.goto(U+rota);p.wait_for_timeout(1800);return c,p,v
    ESPERA='()=>{HRLoja._par();HRLoja._conf()}'
    for w,h,cs in((1366,768,'light'),(390,844,'dark')):
        n='notebook' if w>500 else 'celular';c,p,v=ap(w,h,cs)
        if w<500:p.evaluate("IR('p/mais')");p.wait_for_timeout(400)
        t=p.evaluate(f'({VIS})?.innerText') or '';ok(f'versão {V}' in t,n+': selo com a versão no menu',t);p.evaluate(f"({VIS}).scrollIntoView({{block:'center'}})");p.wait_for_timeout(500)
        ok(p.evaluate(f"(()=>{{const r=({VIS}).getBoundingClientRect(),k=({VIS}).closest('#ld,main').getBoundingClientRect();return r.left>=k.left&&r.right<=k.right+1&&r.bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth}})()"),n+': cabe')
        p.evaluate(f'({VIS}).click()');p.wait_for_timeout(700);t=p.evaluate(f'({VIS})?.innerText');ok('mais nova' in t,n+': tocar confere',t)
        if PR:p.screenshot(path=f'{PR}/versao-{n}.png')
        p.evaluate("IR('p/ajustes')");p.wait_for_timeout(300);ok(p.locator('main [data-hrselo]').count()==1,n+': selo em Ajustes')
        # gente usando: não recarrega
        p.evaluate("window.MARCA=1;0")
        def fica(t):p.evaluate(ESPERA);p.wait_for_timeout(1500);ok(p.evaluate('window.MARCA')==1,n+': '+t)
        p.evaluate("IR('p/clientes');PROV.S.novocliente()");p.wait_for_timeout(300);p.fill('#folha input >> nth=0','Maria');p.evaluate('document.activeElement.blur()');v['v']=V+1;fica('com cadastro aberto, não atualiza')
        p.evaluate("PROV.fecha();const i=document.createElement('input');i.type='file';i.id='fotox';document.querySelector('main').append(i);i.addEventListener('click',e=>e.preventDefault());i.click()");fica('com a câmera aberta, não atualiza')
        p.evaluate("document.querySelector('#fotox').dispatchEvent(new Event('cancel',{bubbles:true}));document.querySelector('#fotox').remove();document.querySelector('main').insertAdjacentHTML('beforeend','<textarea id=tx></textarea>');document.querySelector('#tx').value='obs'");fica('com texto escrito, não atualiza')
        p.evaluate("document.querySelector('#tx').remove()");q=p.evaluate("DADOS.B.clientes.length")
        try:p.evaluate(ESPERA)
        except Exception:pass
        try:p.wait_for_function('()=>!window.MARCA&&window.PROV',timeout=15000);ok(True,n+': parado, entra na versão nova sozinho')
        except Exception:ok(False,n+': parado, entra na versão nova sozinho')
        p.wait_for_timeout(1500);ok(p.evaluate("DADOS.B.clientes.length")==q and '/clientes' in p.url,n+': volta na mesma tela, com os mesmos dados',p.url);p.evaluate("window.MARCA=2;0");p.evaluate(ESPERA);p.wait_for_timeout(1500);ok(p.evaluate('window.MARCA')==2,n+': não fica recarregando')
        ok(not v['e'] and not v.get('pg'),n+': nenhum erro no uso normal',(v['e'],v.get('pg')));c.close()
    # técnico
    c,p,v=ap(390,844,'light',rota='#/t');ok(p.locator('main [data-hrselo]').count()==1,'técnico também vê a versão');p.evaluate("IR('c')");p.wait_for_timeout(300);ok(p.locator('[data-hrselo]').count()==0,'cliente não vê o selo')
    # erros
    p.evaluate("setTimeout(()=>{throw new Error('Maria da Silva deve R$ 350,00, telefone (74) 99999-1234')})");p.wait_for_timeout(500);s=json.dumps(v['e'],ensure_ascii=False)
    p.add_script_tag(url='data:text/javascript,0');p.evaluate("const s=document.createElement('script');s.src='falha-de-teste.js';document.head.append(s)");p.wait_for_timeout(3800)
    k=[x for x in v['e'] if x['n']=='Arquivo'];ok(len(k)==1 and k[0]['a']=='provedor' and k[0]['v']==V and k[0]['j']=='Demonstração','falha chega na HR Smart com sistema e versão',v['e']);s=json.dumps(v['e'],ensure_ascii=False);ok(not any(t in s for t in('Maria','350','99999')),'sem nome, valor nem telefone',s);c.close()
    # sem internet e sem encher a memória do aparelho
    c,p,v=ap(390,844,'dark','allow');p.wait_for_function("()=>navigator.serviceWorker.controller",timeout=15000);p.wait_for_timeout(1500);p.evaluate("Promise.all([1,2,3].map(i=>fetch('index.html?nc='+i)))");p.wait_for_timeout(500);ok(not p.evaluate("caches.keys().then(async k=>{let n=0;for(const q of k)for(const r of await(await caches.open(q)).keys())if(/nc=/.test(r.url))n++;return n})"),'conferir a versão não ocupa espaço')
    p.reload();p.wait_for_timeout(1500);c.set_offline(True);p.reload();p.wait_for_timeout(2000);p.evaluate("IR('p/mais')");p.wait_for_timeout(300);t=p.evaluate(f'({VIS})?.innerText') or '';ok('sem internet' in t,'sem internet abre e o selo avisa',t);c.close();b.close()
print('TUDO CERTO' if not er else 'ERROS: '+'; '.join(er));sys.exit(1 if er else 0)
