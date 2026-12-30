# Camadas das figurinhas da barbearia (atrás e na frente da logo). Precisa da fonte Anton (OFL): npm i @fontsource/anton
import sys, base64, glob, io
from playwright.sync_api import sync_playwright
from PIL import Image
woff = base64.b64encode(open(sys.argv[1], 'rb').read()).decode(); SAI = sys.argv[2]
FITA = lambda t, ls=2: f'''<g transform="rotate(-4 256 408)"><path d="M14 392 L70 392 L70 470 L14 470 L36 431 Z" fill="#8d9196"/><path d="M498 392 L442 392 L442 470 L498 470 L476 431 Z" fill="#8d9196"/><path d="M48 452 L70 470 L70 452Z M464 452 L442 470 L442 452Z" fill="#3a3d41"/><rect x="48" y="364" width="416" height="88" fill="#f4f5f6"/><rect x="48" y="371" width="416" height="3" fill="#15171a"/><rect x="48" y="442" width="416" height="3" fill="#15171a"/><text x="256" y="432" text-anchor="middle" font-family="Anton" font-size="47" letter-spacing="{ls}" fill="#15171a" textLength="380" lengthAdjust="spacingAndGlyphs">{t}</text></g>'''
POSTE = lambda x, g, i: f'''<g transform="translate({x} 196) rotate({g})"><clipPath id="c{i}"><rect x="-23" y="-82" width="46" height="164"/></clipPath><circle cy="-126" r="17" fill="#d5d8db" stroke="#15171a" stroke-width="5"/><rect x="-31" y="-112" width="62" height="30" rx="8" fill="#b9bdc1" stroke="#15171a" stroke-width="5"/><g clip-path="url(#c{i})"><rect x="-23" y="-82" width="46" height="164" fill="#f4f5f6"/>{''.join(f'<path d="M-23 {y} L23 {y-34} L23 {y-14} L-23 {y+20}Z" fill="{c}"/>' for y, c in [(-60,"#b3261e"),(-25,"#1d3557"),(10,"#b3261e"),(45,"#1d3557"),(80,"#b3261e")])}</g><rect x="-23" y="-82" width="46" height="164" fill="none" stroke="#15171a" stroke-width="5"/><rect x="-31" y="82" width="62" height="30" rx="8" fill="#b9bdc1" stroke="#15171a" stroke-width="5"/></g>'''
PENTE = '<g transform="translate(256 200) rotate(-45)"><rect x="-236" y="-30" width="472" height="26" rx="10" fill="#d5d8db" stroke="#15171a" stroke-width="5"/>' + ''.join(f'<rect x="{x}" y="-6" width="7" height="36" rx="2" fill="#d5d8db" stroke="#15171a" stroke-width="3"/>' for x in range(-226, 226, 13)) + '</g>'
TES = '<g transform="translate(256 200) rotate(45)" stroke="#15171a" stroke-width="5"><path d="M-236 -12 L60 -10 L60 6 Z" fill="#e8eaec"/><path d="M-236 12 L60 10 L60 -6 Z" fill="#c3c7cb"/><g fill="none" stroke-width="26"><circle cx="196" cy="-30" r="26"/><circle cx="196" cy="34" r="26"/></g><g fill="none" stroke="#b9bdc1" stroke-width="15"><circle cx="196" cy="-30" r="26"/><circle cx="196" cy="34" r="26"/></g></g>'
CHECK = '<g transform="translate(410 84)"><circle r="54" fill="#1f8a4c" stroke="#f4f5f6" stroke-width="9"/><path d="M-25 2 L-7 21 L27 -18" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/></g>'
F = {'marcado': ('', CHECK + FITA('HORÁRIO MARCADO', 1)), 'obrigada': (PENTE + TES, FITA('MUITO OBRIGADA')), 'regua': (POSTE(66, -16, 1) + POSTE(446, 16, 2), FITA('TÁ NA RÉGUA', 3))}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); g = b.new_page(viewport={'width': 512, 'height': 512})
    for n, cam in F.items():
        for nome, corpo in zip(('tras', 'frente'), cam):
            if not corpo: continue
            g.set_content(f'<style>@font-face{{font-family:Anton;src:url(data:font/woff2;base64,{woff})}}body{{margin:0;background:transparent;font-family:Anton}}svg{{display:block}}</style><svg width="512" height="512" viewBox="0 0 512 512">{corpo}</svg>')
            g.evaluate('document.fonts.load("58px Anton").then(()=>document.fonts.ready)')
            Image.open(io.BytesIO(g.screenshot(omit_background=True))).save(f'{SAI}/{n}-{nome}.webp', quality=88, method=6)
    b.close()
