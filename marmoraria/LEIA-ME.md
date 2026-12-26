# Marmoraria (HR Smart)
Sistema para vender a marmorarias, feito a partir do que funciona na HR Mármores (orçamento, catálogo e ficha de corte). Código novo e separado: não usa nem mostra dados, custos ou marca da HR Mármores. Vanilla JS, sem build. Dados em `/marmorarias/{bid}` no Firebase `hr-smart-barbearia`.

| Endereço | O que é |
|---|---|
| `index.html` | sistema do dono (Google ou e-mail e senha) |
| `index.html?demo` | demonstração com apresentação e voz; `&loja=Nome&cor=2f6b5e` põe a marca; `&quieto` abre sem o convite da apresentação |
| `catalogo.html?m=<código>` | catálogo do cliente: escolhe a pedra e o pedido vai no WhatsApp |
| `convite.html?convite=` | convite gerado em painel › Apps › Novo sistema › Marmoraria |

## Arquivos
`js/calc.js` conta do orçamento, cartão, lista de corte e encaixe (puro, testado) · `js/simples.js` peça pela medida (acabamento por lado) e a passagem dela para o desenho · `js/projeto.js` montagem da peça (módulos, planta de arrastar, 3D, folha da oficina e plano de corte), vinda do Projeto 2D da HR Mármores sem marca nem servidor · `js/acab.js` sainhas, frontões e polimentos · `js/dados.js` pedras, cubas, serviços iniciais e exemplo · `js/pedra.js` desenho das pedras sem foto · `js/folha.js` proposta e ficha em PDF, sem biblioteca · `js/app.js` telas (`V`), toques (`A`), formulários (`F`) · `js/catalogo.js` página do cliente · `js/db.js` e `js/entrada.js` vieram do estúdio.

## Regras de conta
- Pedra = m² das peças + faixas de sainha e frontão (comprimento × altura). Polido, boleado, chanfrado, slim e pingadeira são só mão de obra.
- A tela de orçamento segue a da HR Mármores: cliente, ambientes (1 tipo, 2 pedra, 3 peças, 4 serviços), Calcular e resultado (preço à vista, urgência, prazo, texto, conferência). Há dois tipos de peça no mesmo ambiente: pela medida (`{desc,w,h,q,bordas}`) e desenhada (`tipo`). "Projeto 2D" passa uma para a outra (`paraDesenho`), guarda `a.antes` para voltar, e o valor tem de ser igual.
- Rebaixo americano (decisão do Hangel, 26/12): cobra o serviço e soma a pedra do tampo (126 × 54 cm) no m². Peça só pela medida: o lugar da cuba na ficha é sugestão e a ficha avisa.
- Peças = modelo do Projeto 2D (`A` comprimento, `p` largura, `B` perna do L, `saia`, `fr`, `cuba`, `reb`, `cook`, `pe`...). O preço sai de `gasto(p)` em `calc.js`, que usa a MESMA lista de corte da folha (`MProj.corte`).
- Regras iguais às da HR Mármores (26/12): valor a prazo = à vista + 15% em 8x ou 10x (Ajustes, Cartão: dá para trocar pela taxa de cada parcela); fixação perguntada, com instalação cobrada pela mesma quantidade de tubo ou perfil; balcão com cantoneira e argamassa, sem instalação; pedra de retenção na soleira; túmulo com dados e construção; desconto rápido, presente, ficha de corte e medição no resultado. O que não veio: tela para TV, consultor com IA, foto com IA, sobras e Helena.
- L: cada pedra pelo próprio tamanho. Frontão inteiro até 2,20 m. Rebaixo normal corta em três, 2 cm mais baixo. Soleira: 1 lateral polida; peitoril: as duas.
- Abrir o 3D nunca muda o valor: antes de abrir, as peças ganham `bordaManual`.
- `op()` liga o módulo ao orçamento (marca, cor, chapa, valor ao vivo, cuba do catálogo, PDF). Sem a parte de foto/rabisco por IA e sem estoque de sobras, que na HR dependem do servidor dela.
- A perda da chapa entra só no custo do dono, nunca no preço nem na proposta.
- Orçamento salvo guarda a própria tabela (`tab`): mudar o catálogo não muda o que já foi passado. Copiar um orçamento usa os preços de hoje.
- Cartão: PADRAO-HR-SMART 1b. Encaixe na chapa é estimativa por faixas, não é plano de máquina.

## Banco
`itens` (com custo, só o dono) · `vitrine` (cópia pública, sem custo; as regras recusam `custo`) · `publico/loja` · `orcamentos` (com `obra` e `pag`) · `clientes` · `contador/orc` (número em sequência).

## Testes
`node testes/marmoraria-calc.mjs` · `python3 testes/marmoraria.py 390 light` · `python3 testes/marmoraria-entrada.py` · regras em `testes/regras` (roda no GitHub).
