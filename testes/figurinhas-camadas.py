# Camadas das figurinhas da barbearia, 2ª versão (atrás e na frente da logo). Substitui ferramentas/gerar-figurinhas.py.
# Precisa da fonte Anton (OFL): npm i @fontsource/anton. Uso: python3 testes/figurinhas-camadas.py anton-latin-400-normal.woff2 barbearia/img/fig
import sys, base64, io
from playwright.sync_api import sync_playwright
from PIL import Image
woff = base64.b64encode(open(sys.argv[1], 'rb').read()).decode(); SAI = sys.argv[2]
T, BR, CZ, CE, VM, AZ, VD = '#15171a', '#f4f5f6', '#b9bdc1', '#8d9196', '#b3261e', '#1d3557', '#1f8a4c'

# fita em dois andares: a palavra de cima pequena e colorida, a de baixo grande, para ler no tamanho da conversa
def fita(cima, baixo, cor, larg, tam=80):
    return f'''<g transform="rotate(-4 256 400)" stroke-linejoin="round">
<path d="M8 384 L76 384 L76 480 L8 480 L34 432Z M504 384 L436 384 L436 480 L504 480 L478 432Z" fill="{CE}" stroke="{T}" stroke-width="6"/>
<path d="M44 456 L76 480 L76 456Z M468 456 L436 480 L436 456Z" fill="{T}" stroke="{T}" stroke-width="6"/>
<rect x="{256-larg/2}" y="306" width="{larg}" height="60" rx="8" fill="{cor}" stroke="{T}" stroke-width="6"/>
<text x="256" y="350" text-anchor="middle" font-size="40" letter-spacing="3" fill="#fff">{cima}</text>
<rect x="44" y="356" width="424" height="102" rx="6" fill="{BR}" stroke="{T}" stroke-width="6"/>
<path d="M47 440 H465 V455 H47Z" fill="#d5d8db"/>
<text x="256" y="437" text-anchor="middle" font-size="{tam}" fill="{T}" textLength="356" lengthAdjust="spacingAndGlyphs">{baixo}</text></g>'''

def poste(x, g, i):
    faixas = ''.join(f'<path d="M-29 {y} L29 {y-40} L29 {y-17} L-29 {y+23}Z" fill="{c}"/>' for y, c in zip(range(-80, 150, 38), [VM, AZ] * 4))
    tampa = lambda y: f'<rect x="-39" y="{y}" width="78" height="32" rx="9" fill="{CZ}"/><path d="M14 {y+3} H31 a5 5 0 0 1 5 5 V{y+24} a5 5 0 0 1 -5 5 H14Z" fill="{CE}" stroke="none"/>'
    return f'''<g transform="translate({x} 190) rotate({g})" stroke="{T}" stroke-width="6"><clipPath id="c{i}"><rect x="-29" y="-92" width="58" height="190"/></clipPath>
<circle cy="-138" r="21" fill="#d5d8db"/><circle cx="-6" cy="-144" r="6" fill="#fff" stroke="none"/>
<g clip-path="url(#c{i})" stroke="none"><rect x="-29" y="-92" width="58" height="190" fill="{BR}"/>{faixas}<rect x="-20" y="-92" width="8" height="190" fill="#fff" opacity=".6"/><rect x="15" y="-92" width="14" height="190" fill="#000" opacity=".2"/></g>
<rect x="-29" y="-92" width="58" height="190" fill="none"/>{tampa(-122)}{tampa(96)}</g>'''

# tesoura em pé, com os anéis para cima, inteira do lado da logo
TESOURA = f'''<g transform="translate(76 172) rotate(-11) scale(.9)" stroke="{T}" stroke-width="6" stroke-linejoin="round">
<path d="M-10 -40 L18 -46 L26 20 L2 168 L-8 20Z" fill="{CZ}"/><path d="M10 -40 L-18 -46 L-26 20 L-4 168 L8 20Z" fill="#e8eaec"/>
<g fill="none"><ellipse cx="-27" cy="-92" rx="24" ry="35" transform="rotate(-16 -27 -92)" stroke-width="27"/><ellipse cx="27" cy="-92" rx="24" ry="35" transform="rotate(16 27 -92)" stroke-width="27"/>
<ellipse cx="-27" cy="-92" rx="24" ry="35" transform="rotate(-16 -27 -92)" stroke="{VM}" stroke-width="15"/><ellipse cx="27" cy="-92" rx="24" ry="35" transform="rotate(16 27 -92)" stroke="{VM}" stroke-width="15"/></g>
<circle cy="-8" r="9" fill="{BR}" stroke-width="5"/></g>'''
PENTE = f'''<g transform="translate(434 178) rotate(11) scale(.92)" stroke="{T}" stroke-width="5" stroke-linejoin="round">
{''.join(f'<rect x="-4" y="{y}" width="52" height="10" rx="4" fill="#e8eaec"/>' for y in range(-126, 140, 17))}
<rect x="-36" y="-146" width="44" height="300" rx="14" fill="{AZ}" stroke-width="6"/><rect x="-26" y="-130" width="8" height="268" rx="4" fill="#fff" opacity=".35" stroke="none"/></g>'''
RELOGIO = f'''<g transform="translate(76 84)" stroke="{T}" stroke-linecap="round"><circle r="66" fill="{CZ}" stroke-width="6"/><circle r="49" fill="{BR}" stroke-width="5"/>
{''.join(f'<path d="M0 -40 V-34" stroke-width="5" transform="rotate({a})"/>' for a in range(0, 360, 90))}<path d="M0 0 V-28 M0 0 L-20 10" stroke-width="8" fill="none"/><circle r="5" fill="{VM}" stroke="none"/></g>'''
AGENDA = f'''<g transform="translate(436 84) rotate(8) scale(.84)" stroke="{T}" stroke-width="6" stroke-linejoin="round"><rect x="-68" y="-60" width="136" height="132" rx="16" fill="{BR}"/>
<path d="M-68 -22 V-44 a16 16 0 0 1 16 -16 H52 a16 16 0 0 1 16 16 V-22Z" fill="{VM}"/><rect x="-40" y="-78" width="15" height="34" rx="7" fill="{CZ}" stroke-width="5"/><rect x="25" y="-78" width="15" height="34" rx="7" fill="{CZ}" stroke-width="5"/>
<path d="M-32 24 L-9 48 L34 2" fill="none" stroke="{VD}" stroke-width="19" stroke-linecap="round"/></g>'''
F = {'marcado': (RELOGIO, AGENDA + fita('HORÁRIO', 'MARCADO', VD, 210)),
     'obrigada': (TESOURA + PENTE, fita('MUITO', 'OBRIGADA', VM, 176)),
     'regua': (poste(70, -11, 1) + poste(442, 11, 2), fita('TÁ NA', 'RÉGUA', AZ, 170, 69))}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); g = b.new_page(viewport={'width': 512, 'height': 512})
    for n, cam in F.items():
        for nome, corpo in zip(('tras', 'frente'), cam):
            g.set_content(f'<style>@font-face{{font-family:Anton;src:url(data:font/woff2;base64,{woff})}}body{{margin:0;background:transparent}}svg{{display:block;font-family:Anton}}</style><svg width="512" height="512" viewBox="0 0 512 512">{corpo}</svg>')
            g.evaluate('document.fonts.load("58px Anton").then(()=>document.fonts.ready)')
            Image.open(io.BytesIO(g.screenshot(omit_background=True))).save(f'{SAI}/{n}-{nome}.webp', quality=90, method=6)
    b.close()
