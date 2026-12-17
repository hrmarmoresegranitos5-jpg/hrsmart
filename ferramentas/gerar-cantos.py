#!/usr/bin/env python3
"""Gera <sistema>/css/cantos.css: cantos estilo Apple iguais no sistema todo (Padrão visual HR, princípio 43).
Lê os border-radius do app.css e do caprichado.css e põe cada um num dos 3 tamanhos (caixa, dentro, etiqueta) ou cápsula.
Rodar de novo sempre que mudar raios no CSS:  python3 ferramentas/gerar-cantos.py barbearia   (ou mercadinho)"""
import re, pathlib, sys
SIS = sys.argv[1] if len(sys.argv) > 1 else 'barbearia'
B = pathlib.Path(__file__).resolve().parent.parent / SIS / 'css'
css = (B / 'app.css').read_text() + '\n' + (B / 'caprichado.css').read_text()
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
regras = re.findall(r'([^{}@]+)\{([^{}]*border-radius\s*:[^{}]*)\}', css)
RAIO = {'var(--r)': 20, 'var(--r-sm)': 10, 'var(--raio)': 12}
def num(v):
    v = v.strip()
    if v in RAIO: return RAIO[v]
    m = re.match(r'^(\d+(?:\.\d+)?)px$', v)
    if m: return float(m.group(1))
    if v.endswith('%'): return 999 if float(v[:-1]) >= 50 else None
    if v == '0': return 0
    return None
def tipo(n):
    if n is None: return None
    if n >= 40: return 'cap'
    if n >= 16: return 'C'
    if n >= 9: return 'I'
    if n >= 3: return 'P'
    return '0'
grupos = {'cap': set(), 'C': set(), 'I': set(), 'P': set()}; esp = []
for sel, corpo in regras:
    val = re.search(r'border-radius\s*:\s*([^;!]+)', corpo).group(1).strip()
    sel = ' '.join(sel.split())
    if not sel or sel.startswith(('from', 'to')) or re.match(r'^\d+%', sel): continue
    ps = val.split()
    if len(ps) == 1:
        k = tipo(num(ps[0]))
        if k and k != '0':
            for g in grupos.values(): g.discard(sel)
            grupos[k].add(sel)
    else:
        ks = [tipo(num(p)) for p in ps]
        if None not in ks: esp.append((sel, ks))
T = {'C': 'var(--canto-c)', 'I': 'var(--canto-i)', 'P': 'var(--canto-p)', 'cap': '999px', '0': '0'}
out = ["/* Cantos estilo Apple — GERADO por ferramentas/gerar-cantos.py (não editar à mão).",
 "   3 tamanhos iguais no sistema todo, encaixados: caixas = --canto-c · botões, campos e itens dentro de caixas = --canto-i · etiquetas = --canto-p · chips/pílulas = cápsula.",
 "   Navegador novo (Chrome 139+): curva contínua da Apple (corner-shape: squircle). */",
 ":root { --canto-c: 22px; --canto-i: 14px; --canto-p: 8px; --r: var(--canto-c); --r-sm: var(--canto-i); --raio: var(--canto-i); }",
 "@supports (corner-shape: squircle) { :root { --canto-c: 30px; --canto-i: 19px; --canto-p: 11px; } }"]
for k in ['C', 'I', 'P']:
    if grupos[k]: out.append(',\n'.join(sorted(grupos[k])) + ' { border-radius: ' + T[k] + ' !important; }')
out.append(',\n'.join(sorted(grupos['cap'])) + ' { border-radius: 999px !important; corner-shape: round; }')
for sel, ks in esp: out.append(f"{sel} {{ border-radius: {' '.join(T[k] for k in ks)} !important; }}")
todos = sorted(grupos['C'] | grupos['I'] | grupos['P']) + [s for s, _ in esp]
out.append("@supports (corner-shape: squircle) { " + ','.join(todos) + " { corner-shape: squircle; } }")
(B / 'cantos.css').write_text('\n'.join(out) + '\n')
print({k: len(v) for k, v in grupos.items()}, 'com 2+ valores:', len(esp))
