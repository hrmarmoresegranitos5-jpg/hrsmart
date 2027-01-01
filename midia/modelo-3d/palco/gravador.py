# Faz a página de gravar a voz natural (Charon, a mesma do Sexta-feira) com as falas do roteiro. Uso: python3 gravador.py roteiro.json "Ano Novo da HR Smart" → gravar-voz-pronto.html
# A chave do Gemini é do dono: ele cola na página, no navegador dele (fora do app, que bloqueia a internet da página). Nunca peça a chave, nunca guarde em arquivo.
import json, os, sys
R = json.load(open(sys.argv[1])); h = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gravar-voz.html')).read()
f = json.dumps([[x.get('fala', x['texto'].replace('|', ' ')), x.get('jeito', 'Natural.')] for x in R['falas']], ensure_ascii=False).replace('</', '<\\/')
open('gravar-voz-pronto.html', 'w').write(h.replace('/*FALAS*/[]', f).replace('/*TITULO*/', f"{sys.argv[2] if len(sys.argv) > 2 else 'Vídeo'}, {len(R['falas'])} falas.")); print('gravar-voz-pronto.html')
