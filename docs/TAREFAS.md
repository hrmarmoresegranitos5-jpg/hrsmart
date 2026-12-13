# Tarefas (por prioridade dentro de cada sistema)

## Belo Cavalheiro (repo privado `Cear-`, ramo `belo`) — virada do SMB concluída em 12/12; ver HANDOFF
<!-- histórico -->
Já importado: 235 peças (código, nome, categoria, estoque e preço de venda — relatórios REL_ESTOQUE e Rel_ProdPreco de 11/12).
Falta o Janiel exportar do SMB (Excel .xls, ou PDF/print se não tiver Excel):
1. Estoque atual (REL_ESTOQUE de novo, do dia da virada)
2. Produtos com preço de custo
3. Clientes (nome, telefone, CPF, endereço)
4. Contas a receber / crediário em aberto (parcelas e vencimentos) — o mais importante
5. Fornecedores (se tiver)
6. Vendas dos últimos meses (opcional, histórico)
Depois: criar o importador de clientes + carnê no painel (branch `belo-painel-fonte`), mesmo cuidado do importador de produtos
(mostra resumo, nada grava sem tocar em Importar, nunca regrava o que já existe). Dia da virada: para de vender no SMB, tira os relatórios 1 e 4, importa, e no dia seguinte vende só pelo painel.

## Barbearia (Bittencourtt) — WhatsApp da Bia
- No ar (web v115 + programa 1.3.0): Bia pausa quando a equipe assume; botões de resposta rápida; marca usando o resumo; barbeiro pelo nome corrigido;
  avisos no canto da tela (responder direto do aviso), aviso quando a Bia marca/desmarca, título piscando.
- Botões de toque no WhatsApp: prontos mas DESLIGADOS (não oficial, risco pro número). Caminho seguro: conexão oficial da Meta (coexistência com o WhatsApp Business do Hugo).
- Conferir com o Hugo/Breno se os horários marcados pela Bia aparecem na Agenda com a etiqueta 💬 WhatsApp.

## Domínio hrsmart.app.br
- Nameservers da Cloudflare já postos no Registro.br. Falta (no Chrome do notebook, logado na Cloudflare):
  custom domains hrsmart.app.br, www e bittencourtt no Pages `hrsmart-dominio`; Email Routing contato@hrsmart.app.br → hrsmart.sistemas@gmail.com (clicar Verificar no Gmail).
- Depois: link do site na bio do Instagram.

## Mercadinho (Jacob — Doce Lar)
- Após a apresentação: margens por tipo de produto, Gmail do Jacob, modelo da balança e da maquininha, nº de funcionários, quantidade de produtos.

## Instagram @hrsmart.sistemas
- Reels 3 pronto (HR Smart - Reels 3.mp4) com legenda. Depois: conta profissional e calendário de posts.

## Mercadinho — busca por código
- Testar a pesquisa com a chave do Gemini e o token do Cosmos em Ajustes (feito sem teste real).
