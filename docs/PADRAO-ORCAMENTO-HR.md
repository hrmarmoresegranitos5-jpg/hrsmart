# Padrão HR: orçamento de cada sistema (obrigatório)
Decisão do Hangel (25/12/2026): **todo sistema da HR Smart tem preço calculado pelo Claude**, sem ele precisar pedir. Esta é a única tabela de preços; o painel (`SUG` em `painel/js/painel.js` e `IMPLANTACAO` em `painel/js/vender.js`) tem de ser igual. Conferir: `python3 testes/orcamento.py`.

## 1. Quando fazer
- Terminou um sistema novo ou a demonstração de um cliente: o orçamento vai na mesma resposta.
- Entrou uma função grande (IA, WhatsApp, programa do Windows, mais gente usando): dizer se o preço muda e por quê.
- O Hangel perguntou "quanto vale".
- Ajuste pequeno, cor, texto ou conserto: não precisa.

## 2. Como calcular a mensalidade
1. **Partida:** o valor da tabela abaixo. Ramo que não está nela: pesquisar na hora 2 ou 3 concorrentes que vendem no Brasil, com fonte e data.
2. **Tamanho:** quem trabalha sozinho paga o básico. Equipe, várias telas ao mesmo tempo ou mais de uma loja sobe o valor.
3. **Atendente de IA que responde sozinha no WhatsApp:** cobrar à parte. IA que só prepara o texto para a pessoa enviar já faz parte do básico.
4. **Piso:** nunca menos que o dobro do que o cliente custa por mês (servidor, IA, domínio, mensagens). Custo zero hoje não é custo zero sempre: dizer o que passa a custar se crescer.
5. **Teto:** não passar do concorrente que faz a mesma coisa, a não ser com motivo que o cliente entenda.
6. **Cabe no bolso:** um ou dois atendimentos ou vendas médias pagam o mês. Se não pagam, o valor está alto para aquele cliente.

## 3. Como calcular a implantação
Horas de instalar, cadastrar e ensinar × **R$ 40 por hora** (estimativa; o Hangel pode mudar). Equipamento (impressora, tablet) e cadastro grande de produtos vão em linha separada. Cadastro de produtos: até 500, R$ 150; até 1.500, R$ 250; acima, R$ 350.

## 4. Tabela
| Sistema | Implantação | Mensalidade | Com IA no WhatsApp | De onde veio |
|---|---|---|---|---|
| Estúdio de unhas | R$ 99 | R$ 49,90 | R$ 99,90 | decisão do Hangel, 25/12: promoção de inauguração |
| Sobrancelhas e cílios | R$ 99 | R$ 49,90 | R$ 99,90 | decisão do Hangel, 25/12: promoção de inauguração |
| Estúdio completo | R$ 99 | R$ 69,90 | R$ 119,90 | estimativa: três áreas no mesmo sistema |
| Barbearia | R$ 199 | R$ 99,90 | R$ 168,90 | pesquisa de 23/12 |
| Mercadinho | R$ 299 | R$ 99,90 | R$ 168,90 | pesquisa de 23/12 |
| Padaria | R$ 299 | R$ 99,90 | R$ 168,90 | igual ao mercadinho |
| Pedido Certo (lanchonete) | R$ 199 | R$ 89,90 | R$ 158,90 | pesquisa de 23/12; implantação estimada |
| Pedido Certo (bar ou churrascaria) | R$ 249 | R$ 119,90 | R$ 188,90 | estimativa: comandas, garçons e mais telas |
| Loja / vitrine | R$ 99 | R$ 59,90 | R$ 128,90 | estimativa: só o site |
| Loja completa (site, caixa e estoque) | R$ 249 | R$ 119,90 | R$ 188,90 | estimativa |
| Loja de celulares | R$ 249 | R$ 119,90 | R$ 188,90 | decisão de 14/12, arredondada |
| Ordem de serviço (assistência) | R$ 99 | R$ 49,90 | R$ 118,90 | estimativa |
| Marmoraria | R$ 349 | R$ 129,90 | R$ 198,90 | decisão do Hangel, 26/12: acima de iMarmore (R$ 99) e ERPedra (a partir de R$ 97) por ter o Projeto 2D, abaixo do Marmu (R$ 199,90) |
| Ateliê de costura | R$ 99 | R$ 59,90 | R$ 128,90 | estimativa, 26/12: roupas prontas, tecidos, encomendas e site; o Sistema Moda cobra a partir de R$ 49 (b2bstack.com.br, 26/12/2026) |
| Fotos na nuvem | R$ 49 | R$ 19,90 | R$ 88,90 | estimativa, 27/12: só câmera, galeria na nuvem, álbum por link e post; até 10 GB por cliente custam menos de R$ 1 por mês na Cloudflare |
IA no WhatsApp: mais R$ 50 nos estúdios e mais R$ 69 nos outros.
Concorrentes vistos em 23/12/2026: Trinks a partir de R$ 38 no anual (1 pessoa) e R$ 110 (1 a 2); Booksy R$ 99,99; AppBarber R$ 79,90; BestBarbers a partir de R$ 299; Nex Premium R$ 109; GestãoClick Bronze R$ 183,08; Consumer R$ 59,90 no anual; Anota AI a partir de R$ 99,99; Saipos a partir de R$ 240,79 (hackceleration.com, biz.booksy.com, capterra.com, saipos.com). Marmoraria, vistos em 26/12/2026: iMarmore R$ 99 no mensal, ERPedra a partir de R$ 97, Marmu R$ 199,90 (até 3 usuários), MarmoDraw R$ 69 (só desenho e corte, no Windows) (imarmore.com.br, stonefinder.com.br, marmu.com.br, herograncrm.com.br). **Preço com mais de 60 dias: pesquisar de novo antes de usar numa venda.**

## 5. Como entregar
Curto, nesta ordem, para o Hangel ler no celular:

> **Orçamento: (sistema) para (cliente)**
> **Mensalidade:** R$ … básico; R$ … com IA no WhatsApp
> **Implantação:** R$ … (o que inclui)
> **Por que esse valor:** 1 ou 2 concorrentes com preço e data, e quantas vendas pagam o mês
> **Custo da HR Smart por mês:** R$ … e quanto sobra
> **Promoção de primeiro cliente da área:** sempre que for o 1º do ramo: implantação pela metade, 3 meses grátis e a data da primeira mensalidade
> **Validade:** 15 dias

- Dizer o que é pesquisa, o que é decisão do Hangel e o que é estimativa. Nunca inventar concorrente, preço ou economia.
- Preço combinado com um cliente vale mais que a tabela, e só muda se o Hangel mandar.
- Quem decide é o Hangel. Nada vai para o cliente nem para o painel dele sem ele aprovar.
- **Este repositório é público:** o valor combinado com cada cliente, desconto e permuta ficam no painel, nunca aqui.
- **Promoção de inauguração (25/12):** R$ 49,90 para unhas e para sobrancelhas e cílios; a proposta do painel escreve isso sozinha quando o valor é esse. Nunca mostrar um preço "de" riscado que não foi cobrado de verdade.
- **Promoção de primeiro cliente da área (sempre, decisão do Hangel, 01/01/2027):** todo orçamento para o 1º cliente de um ramo já sai com ela, sem ele precisar lembrar: **metade da implantação e 3 meses grátis** (condição de 14/12). O desconto é sobre o valor da tabela, nunca sobre um valor aumentado antes; a proposta diz "contando da instalação" e a data da primeira mensalidade fica marcada no Fechou. Do 2º cliente do ramo em diante, tabela normal. Teste grátis de 7 dias para quem o Hangel escolher.
- O que fica combinado é digitado no painel (Apps › "Teste, mensalidade ou grátis"); `/licencas/{código}`: `plano` = `teste` | `mensal` | `gratis`, `testeDias`, `testeDe`, `valorMes`.
