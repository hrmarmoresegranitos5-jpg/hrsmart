import sys
from playwright.sync_api import sync_playwright
MARCA='''<defs><clipPath id="a"><path d="M250 400H505V640H222L246 574Z"/></clipPath><clipPath id="r"><path d="M560 291H1000V566H662V446H700V400H560Z"/></clipPath><clipPath id="v"><path d="M432 280H900V575H886L870 640H400V500H480V349H410Z"/></clipPath></defs>
<g fill="none" stroke-width="56" stroke-linejoin="round"><path clip-path="url(#a)" d="M190 606H362L402 478H560" stroke="#fff"/><path clip-path="url(#v)" d="M380 318H548L626 606H940" stroke="#e0202f" stroke-width="60"/>
<g clip-path="url(#r)" stroke="#fff"><path d="M600 230L650 360H832A59 59 0 0 1 832 478H600"/><path d="M864 470L913 600"/></g></g><g fill="#e0202f"><circle cx="688" cy="702" r="41"/><circle cx="826" cy="702" r="41"/></g>'''
def svg(texto,vb,fundo='#110b6b'):
    t='''<g fill="#fff" text-anchor="middle" font-family="Fira Sans" font-style="italic"><text x="596" y="848" font-size="118" font-weight="800" textLength="990" lengthAdjust="spacingAndGlyphs">ARMAZÉM ROBERTO</text><text x="585" y="916" font-size="50" font-weight="600" textLength="610" lengthAdjust="spacingAndGlyphs">Fazendo sempre mais por você!</text></g>''' if texto else ''
    x,y,w,h=vb;return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="{w}" height="{h}">'+(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fundo}"/>' if fundo else '')+MARCA+t+'</svg>'
S={'logo':(svg(1,(-60,150,1320,990)),960,720),'app-192':(svg(0,(130,70,900,900)).replace('<defs>','<rect x="130" y="70" width="900" height="900" fill="#110b6b"/><defs>',1),192,192),'app-m':(svg(0,(-50,-110,1260,1260)).replace('<defs>','<rect x="-50" y="-110" width="1260" height="1260" fill="#110b6b"/><defs>',1),332,332),'av':(svg(0,(30,-30,1100,1100)).replace('<defs>','<rect x="30" y="-30" width="1100" height="1100" fill="#110b6b"/><defs>',1),256,256),'app-512':(svg(1,(0,0,1200,1200)),512,512),'g-1200':(svg(1,(0,0,1200,1200)),1200,1200),'m-1200':(svg(0,(130,70,900,900)),1200,1200)}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for n,(s,w,h) in S.items():
        g=b.new_page(viewport={'width':w,'height':h});g.set_content(f'<style>body{{margin:0}}svg{{width:{w}px;height:{h}px;display:block}}</style>'+s);g.screenshot(path=f'lg-{n}.png')

open('marca.svg','w').write(svg(0,(210,270,740,490),None))
