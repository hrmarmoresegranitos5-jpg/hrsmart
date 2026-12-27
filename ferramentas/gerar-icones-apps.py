# Ícones da família HR Smart (mesmo fundo da marca, um desenho por sistema). Uso: python3 ferramentas/gerar-icones-apps.py
# Ao redesenhar, mude o nome do arquivo: o Android só troca o ícone instalado quando o endereço muda.
import cairosvg
FUNDO = '''<defs><radialGradient id="a" cx=".18" cy=".08" r=".85"><stop offset="0" stop-color="#4f63f2"/><stop offset=".45" stop-color="#2a2f9c"/><stop offset="1" stop-color="#14175a"/></radialGradient>
<radialGradient id="b" cx=".95" cy="1" r=".62"><stop offset="0" stop-color="#12a884"/><stop offset=".55" stop-color="#0f6d86" stop-opacity=".55"/><stop offset="1" stop-color="#14175a" stop-opacity="0"/></radialGradient></defs>
<rect width="512" height="512" fill="url(#a)"/><rect width="512" height="512" fill="url(#b)"/>'''
V = '#7df0d0'  # verde-água da marca: um detalhe só em cada desenho
D = {
 'mercadinho': f'''<path d="M150 214h212l-20 134a26 26 0 0 1-26 22H196a26 26 0 0 1-26-22z" fill="#fff"/><path d="M196 210l38-72M316 210l-38-72" stroke="#fff" stroke-width="24" stroke-linecap="round" fill="none"/><rect x="128" y="200" width="256" height="42" rx="21" fill="#fff"/><g stroke="#232a8c" stroke-width="18" stroke-linecap="round"><path d="M218 276v56M294 276v56"/></g><path d="M256 276v56" stroke="#12a884" stroke-width="18" stroke-linecap="round"/>''',
 'padaria': f'''<path d="M136 262c-28-10-34-88 42-104h156c76 16 70 94 42 104v92a22 22 0 0 1-22 22H158a22 22 0 0 1-22-22z" fill="#fff"/><g stroke-width="20" stroke-linecap="round" fill="none"><path d="M206 214l28 44M306 214l28 44" stroke="#232a8c"/><path d="M256 214l28 44" stroke="#12a884"/></g>''',
 'celulares': f'''<rect x="168" y="112" width="176" height="288" rx="38" fill="#fff"/><rect x="190" y="150" width="132" height="196" rx="14" fill="#232a8c"/><rect x="232" y="362" width="48" height="12" rx="6" fill="#232a8c"/><path d="M222 250l24 24 46-50" fill="none" stroke="{V}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>''',
 'pedidocerto': f'''<path d="M160 116h192a18 18 0 0 1 18 18v262l-38-24-38 24-38-24-38 24-38-24-38 24V134a18 18 0 0 1 18-18z" fill="#fff"/><path d="M196 176h120M196 222h76" stroke="#232a8c" stroke-width="20" stroke-linecap="round"/><path d="M212 296l32 32 60-64" fill="none" stroke="#12a884" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>''',
 'dono': f'''<g fill="#fff"><rect x="136" y="268" width="58" height="112" rx="16"/><rect x="227" y="212" width="58" height="168" rx="16"/><rect x="318" y="148" width="58" height="232" rx="16"/></g><path d="M140 214l74-66 44 28 66-58" fill="none" stroke="{V}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>''',
 'marmoraria': f'''<path d="M126 196h260v58H126z" fill="#fff"/><path d="M126 254h260v26H126z" fill="#c9d2ff"/><path d="M206 196v30a50 26 0 0 0 100 0v-30z" fill="#232a8c"/><path d="M152 300h52v84h-52zM308 300h52v84h-52z" fill="#fff"/><path d="M256 176v-34a24 24 0 0 1 48 0" fill="none" stroke="{V}" stroke-width="20" stroke-linecap="round"/>''',
 'atelie': f'''<path d="M132 356h248v26a14 14 0 0 1-14 14H146a14 14 0 0 1-14-14z" fill="#fff"/><path d="M150 168a30 30 0 0 1 30-30h152a48 48 0 0 1 48 48v170h-72V232H222v22a14 14 0 0 1-14 14h-22a14 14 0 0 1-14-14v-26h-8a14 14 0 0 1-14-14z" fill="#fff"/><path d="M197 268v66" stroke="#fff" stroke-width="14" stroke-linecap="round"/><circle cx="344" cy="196" r="19" fill="#232a8c"/><path d="M240 138v-22M222 116h36" stroke="#fff" stroke-width="14" stroke-linecap="round"/><path d="M160 336h84" stroke="{V}" stroke-width="18" stroke-linecap="round"/>''',
 'barbearia': f'''<g fill="none" stroke="#fff" stroke-linecap="round"><circle cx="190" cy="352" r="40" stroke-width="26"/><circle cx="322" cy="352" r="40" stroke-width="26"/><path d="M212 316L330 122M300 316L182 122" stroke-width="30"/></g><circle cx="256" cy="244" r="13" fill="{V}"/>''',
 'estudio': f'''<path d="M218 116h76a14 14 0 0 1 14 14l12 100H192l12-100a14 14 0 0 1 14-14z" fill="#fff"/><path d="M194 250h124c42 18 60 52 60 88 0 40-22 62-58 62H192c-36 0-58-22-58-62 0-36 18-70 60-88z" fill="#fff"/><path d="M172 338c2-20 12-34 30-42" fill="none" stroke="#232a8c" stroke-width="18" stroke-linecap="round"/><path d="M178 230h156" stroke="{V}" stroke-width="18" stroke-linecap="round"/>''',
}
import sys
for n, d in D.items():
    if sys.argv[1:] and n not in sys.argv: continue
    for arq, w, e in ((f'{n}-180', 180, 1), (f'{n}-192', 192, 1), (f'{n}-512', 512, 1), (f'{n}-m-512', 512, .8)):
        s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{FUNDO}<g transform="translate(256 256) scale({e}) translate(-256 -256)">{d}</g></svg>'
        cairosvg.svg2png(s.encode(), write_to=(f'pedidocerto/icons/{arq.replace(n, "app")}.png' if n == 'pedidocerto' else f'kit/marca/apps/{arq}.png'), output_width=w, output_height=w)
