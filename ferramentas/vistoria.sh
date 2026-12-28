#!/bin/bash
# Vistoria de todos os sistemas: roda os testes automáticos e mostra só o que quebrou. Uso, na raiz: bash ferramentas/vistoria.sh [pasta do resultado]
# Para rodar em partes: SO='atelie|estudio' (só os que têm isso no nome) ou PULA='...' (tira esses).
# Demora uns 15 a 25 minutos. O que falha roda de novo sozinho no fim (máquina lenta não é defeito). Não publica e não mexe em dado de cliente.
cd "$(dirname "$0")/.." || exit 1
export R=${1:-/tmp/vistoria}; mkdir -p "$R"; rm -f "$R"/*.txt "$R"/fim
python3 -c 'import playwright' 2>/dev/null || { echo "falta o playwright: pip install playwright --break-system-packages"; exit 2; }
python3 -m http.server 8765 >/dev/null 2>&1 & S=$!; python3 -m http.server 8123 >/dev/null 2>&1 & S2=$!; node testes/atelie-nuvem.mjs 8766 >"$R/_nuvem.log" 2>&1 & N=$!; node testes/conversa-servidor.mjs >"$R/_conversa.log" 2>&1 & C=$!
trap 'kill $S $S2 $N $C 2>/dev/null' EXIT; sleep 2
um() { f=$1; shift; n=$(basename "$f" | tr . _); case $f in *.mjs) r=node;; *) r=python3;; esac; timeout "${T:-280}" $r "$f" "$@" >"$R/$n.txt" 2>&1; echo "$? $f $*" >>"$R/fim"; }
export -f um
# de fora: ajudantes, servidores de teste, os que só rodam no GitHub (Windows, Linux 24 h) e os que precisam do servidor de verdade ou do wrangler/miniflare
FORA='servidor|programa-windows|atelie-nuvem|loja-automatica|numeros-pedidocerto|provedor-aovivo|cerebro-nuvem|provedor-sistema|roberto-real|sexta-ajudante-windows|sexta-android-tela|estudio-cartao|estudio-combo|estudio-completo|robo-estudio'
ls testes/*.py testes/*.mjs | grep -vE "$FORA" | grep -E "${SO:-.}" | grep -vE "${PULA:-^$}" | xargs -P "${P:-3}" -I{} bash -c 'um {}'
[ -n "$SO$PULA" ] || um testes/erros-servidor.mjs
[ -n "$SO$PULA" ] || for t in estudio-cartao-carne-fotos estudio-combo estudio-completo; do um testes/$t.py 390 dark; done; [ -n "$SO$PULA" ] || um testes/robo-estudio.py 390 dark ''
grep -v '^0 ' "$R/fim" | cut -d' ' -f2- >"$R/repetir"; cp "$R/fim" "$R/primeira"; : >"$R/segunda"
while read -r l; do [ -n "$l" ] && { : >"$R/fim"; T=420 um $l </dev/null; cat "$R/fim" >>"$R/segunda"; }; done <"$R/repetir"
echo "testes: $(wc -l <"$R/primeira") · passaram de primeira: $(grep -c '^0 ' "$R/primeira") · passaram na segunda: $(grep -c '^0 ' "$R/segunda") · quebrados: $(grep -vc '^0 ' "$R/segunda")"
grep -v '^0 ' "$R/segunda" | while read -r c f x; do n=$(basename "$f" | tr . _); echo "QUEBRADO $f (saída $c$([ "$c" = 124 ] && echo ', demorou demais'))"; grep -E 'ERRO|Error:|problema' "$R/$n.txt" | head -4 | cut -c1-260; done
