import http.server,threading,functools
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='bv'));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=b.new_context(viewport={'width':1366,'height':886},color_scheme='light',service_workers='block',device_scale_factor=1.5);g=c.new_page()
    g.goto(f'http://127.0.0.1:{s.server_port}/hr/mercadinho/index.html?demo&como=caixa');g.wait_for_timeout(3000);g.click('#btGoogle');g.wait_for_timeout(4000);
    g.evaluate("[...document.querySelectorAll('button')].find(b=>b.innerText.trim()=='Explorar').click()");g.wait_for_timeout(800)
    g.add_style_tag(content='#vivoChip,#btTour{visibility:hidden!important}#toast,.toast{display:none!important}');g.screenshot(path='cx0.png')
    for n,q in enumerate(['arroz','feij','leite','caf'],1):
        g.click('#scan');g.keyboard.type(q);g.wait_for_timeout(700);g.keyboard.press('Enter');g.wait_for_timeout(1500);g.screenshot(path=f'cx{n}.png');print(g.evaluate("document.body.innerText").replace('\n',' ')[330:560])
    b.close()
