# A tabela de docs/PADRAO-ORCAMENTO-HR.md tem de ser igual ao que o painel sugere.
import re, sys
n = lambda t: float(re.sub(r'[^\d,]', '', t).replace(',', '.'))
T = {c[0]: (n(c[1]), n(c[2]), n(c[3])) for c in ([x.strip() for x in l.strip('|\n ').split('|')] for l in open('docs/PADRAO-ORCAMENTO-HR.md')) if len(c) == 5 and c[1].startswith('R$')}
sug = {a or b: float(v) for a, b, v in re.findall(r"(?:'([^']+)'|(\w+)): ([\d.]+)", re.search(r'const SUG = \{(.*?)\};', open('painel/js/regras.js').read())[1])}
imp = {k: float(v) for k, v in re.findall(r'(\w+): (\d+)', re.search(r'IMPLANTACAO = \{(.*?)\}', open('painel/js/vender.js').read())[1])}
NOME = {'barbearia': 'Barbearia', 'mercadinho': 'Mercadinho', 'padaria': 'Padaria', 'unhas': 'Estúdio de unhas', 'olhar': 'Sobrancelhas e cílios', 'completo': 'Estúdio completo', 'marmoraria': 'Marmoraria', 'atelie': 'Ateliê de costura', 'fotos': 'Fotos na nuvem'}; mal = []
for k, v in sug.items():
    if k not in T or T[k][1] != v: mal.append(f'mensalidade {k}: painel {v}, tabela {T.get(k)}')
for k, v in imp.items():
    if T[NOME[k]][0] != v: mal.append(f'implantação {k}: painel {v}, tabela {T[NOME[k]][0]}')
for k, (i, m, ia) in T.items():
    if round(ia - m, 2) != (50 if k in list(NOME.values())[3:6] else 69): mal.append(f'IA {k}: {ia} - {m}')
P = {k: (float(a), float(b), float(c)) for k, a, b, c in re.findall(r"(\w+): \['[^']+', '\w+', ([\d.]+), ([\d.]+), ([\d.]+)\]", open('sexta/js/proposta.js').read())}; NP = {**NOME, 'celulares': 'Loja de celulares', 'lanchonete': 'Pedido Certo (lanchonete)', 'bar': 'Pedido Certo (bar ou churrascaria)'}
for k, n_ in NP.items():
    if P.get(k) != T[n_]: mal.append(f'proposta do Sexta-feira {k}: {P.get(k)}, tabela {T[n_]}')
print(len(T), 'sistemas na tabela'); [print('ERRO', x) for x in mal]; print('problemas:', len(mal)); sys.exit(bool(mal))
