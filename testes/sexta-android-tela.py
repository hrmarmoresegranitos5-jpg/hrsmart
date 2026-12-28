# Tela do app Android no navegador (celular de mentira): ouvido grátis, cadastro da voz com instruções e contraste dos textos nos dois temas.
# Uso: python3 -m http.server 8765 e python3 testes/sexta-android-tela.py [pasta dos prints]
import sys, os, json
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/sa'; os.makedirs(D, exist_ok=True); ruim = 0; U = 'http://localhost:8765/sexta/'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:900])
NAT = "window.__n=[];window.__st=%s;window.SextaNativo=new Proxy({},{get:(t,k)=>k==='then'?undefined:(...a)=>{__n.push(k);return k==='status'?JSON.stringify(__st):''}});"
CONTRASTE = """()=>{const L=c=>{const f=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
const P=c=>{cv.clearRect(0,0,1,1);cv.fillStyle=c;cv.fillRect(0,0,1,1);const d=cv.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255]};const mix=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3]));const out=[];
for(const e of document.querySelectorAll('body *')){const t=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).map(n=>n.textContent.trim()).join(' ');if(!t||!e.checkVisibility({visibilityProperty:true,opacityProperty:true})||e.closest('script,style,option,[disabled],#nav'))continue;const cs=getComputedStyle(e);let pilha=[],p=e,img=false;while(p){const s=getComputedStyle(p);if(s.backgroundImage!=='none'&&p!==document.body)img=true;const b=P(s.backgroundColor);if(b[3]>0)pilha.push(b);if(b[3]>=.99)break;p=p.parentElement}
let bg=P(getComputedStyle(document.documentElement).backgroundColor);bg=bg[3]?bg:[7,9,14,1];for(const b of pilha.reverse())bg=[...mix(b,bg),1];if(img)continue;const f=mix(P(cs.color),bg),a=L(f),b=L(bg),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05),g=parseFloat(cs.fontSize)>=24||parseFloat(cs.fontSize)>=18.66&&+cs.fontWeight>=700;if(r<(g?3:4.5))out.push([t.slice(0,40),+r.toFixed(2),e.className&&String(e.className).slice(0,20)])}return out}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for tema in ('dark', 'light'):
        c = b.new_context(viewport={'width': 390, 'height': 844}, color_scheme=tema, locale='pt-BR', service_workers='block', device_scale_factor=2); c.route('**/fonts.g*/**', lambda r: r.abort())
        c.add_init_script(NAT % json.dumps({'gratis': True, 'ouvindo': True, 'querOuvir': True, 'voz': False, 'soMinhaVoz': True, 'erro': '', 'versao': '1.0.24', 'podeAtualizar': True})); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(U + '?demo'); g.wait_for_selector('#txt'); g.wait_for_timeout(900)
        x = g.evaluate(CONTRASTE); ok(f'{tema}: contraste na tela principal', not x, x)
        g.evaluate("document.querySelector('[data-act=ir][data-v=ajustes]').click()"); g.wait_for_timeout(600); ok(f'{tema}: não pede chave da Picovoice', g.locator('#pico').is_hidden() and g.locator('.checklist li').count() == 2); ok(f'{tema}: cadastrar voz liberado', g.locator('[data-act=vozCadastrar]').is_enabled())
        x = g.evaluate(CONTRASTE); ok(f'{tema}: contraste em Ajustes', not x, x)
        g.locator('[data-act=vozCadastrar]').click(); g.evaluate("sextaVozProgresso(62,'Diga: “Sexta-feira, liga a lanterna”')"); g.wait_for_timeout(200); ok(f'{tema}: instrução do cadastro aparece', 'liga a lanterna' in g.locator('#cadTx').inner_text() and g.locator('#cadPct').inner_text() == '62%'); g.evaluate("document.querySelector('.cad').scrollIntoView({block:'center'})"); g.wait_for_timeout(300); g.screenshot(path=f'{D}/{tema}-cadastro.png')
        g.evaluate("__st.voz=true;sextaVozFim(true,'')"); g.wait_for_timeout(300); ok(f'{tema}: terminou o cadastro', 'cadastrarVoz' in g.evaluate('__n') and g.locator('.checklist .feito').count() == 2)
        g.evaluate("document.querySelector('[data-act=ir][data-v=resumo]').click()"); g.wait_for_timeout(500); x = g.evaluate(CONTRASTE); ok(f'{tema}: contraste no Resumo', not x, x); ok(f'{tema}: nada sobra para os lados', g.evaluate('document.documentElement.scrollWidth<=innerWidth')); ok(f'{tema}: sem erro', not er, er); c.close()
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
