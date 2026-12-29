#!/usr/bin/env python3
"""Pista Quente: refaz pista/sw.js com a marca de cada arquivo. Rodar depois de QUALQUER mudança em pista/ (e subir o V em pista/jogo.js).
O molde do service worker é o do Sertão Bruto Rally (ferramentas/poeira/sw.js)."""
import hashlib, json, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent; P = R / 'pista'
V = int(re.search(r'const V=(\d+)', (P / 'jogo.js').read_text()).group(1))
arqs = ['../kit/instalar/instalar.css', '../kit/instalar/instalar.js', '../kit/marca/apps/pista-192.png'] + sorted(str(f.relative_to(P)) for f in P.rglob('*') if f.is_file() and f.name not in ('sw.js', 'fonte-licenca.txt'))
L = {a: hashlib.sha256((P / a).read_bytes()).hexdigest()[:12] for a in arqs}
corpo = (R / 'poeira/sw.js').read_text(); corpo = corpo[corpo.index("B=new URL('./'"):]
(P / 'sw.js').write_text("// Pista Quente (gerado por ferramentas/gerar-pista.py). Cada arquivo é guardado com a marca do conteúdo: na atualização baixa só o que mudou.\nconst V=%d,L=%s,N='pista-arquivos',%s" % (V, json.dumps(L, separators=(',', ':')), corpo))
print('versão', V, len(L), 'arquivos', sum((P / a).stat().st_size for a in arqs) // 1024, 'KB')
