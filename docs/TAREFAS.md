# Tarefas (por prioridade dentro de cada sistema)

## Levar o PADRAO-LOJA-HR para os sistemas (23/12/2026)
- [x] Regras 1 a 3 e teclado do celular: barbearia v193, mercadinho v77, estúdio v31 (`kit/loja/`). Falta Pedido Certo e Celulares.
- [x] Regras 9 (só desativar), 10 (números) e 11 (atualização sozinha) nos três. Falta: números de Mês/6 meses/Ano da barbearia.
1. Não perder cadastro, configuração não lida e internet ruim (regras 1 a 3): mercadinho, barbearia, estúdio, Pedido Certo, celulares.
2. Teclado do celular e números do resumo que abrem a lista (regra 10).
3. Só desativar (regra 9) e atualização sozinha quando parado (regra 11).
4. Orçamento (regra 5): mercadinho e estúdio, se o cliente quiser.

## Belo Cavalheiro (repositório privado próprio) — virada do SMB concluída em 12/12; ver HANDOFF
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

## Padrão HR Smart (segurança + LGPD) — ver docs/PADRAO-HR-SMART.md
Ordem sugerida:
1. ✅ Belo Cavalheiro (15/12): `firestore.rules` no repo + 10 testes no emulador (workflow regras.yml); privacidade/termos/trocas (loja/privacidade.html); consentimento com data/hora; aviso de armazenamento; rodapé legal; painel "Dados do cliente (LGPD)" com anonimização. Regras publicadas no Console em 15/12 (loja conferida sem erros). **Falta:** preencher `legal.razaoSocial/documento` no config.js; storage.rules se usar Firebase Storage.
2. ✅ Mercadinho v32 (15/12): PIN PBKDF2 210 mil voltas + sal, bloqueio 5 min após 5 erros (por aparelho), formato antigo aceito e trocado; consentimento no fiado; exclusão = anonimização + registro; cópia de tudo (JSON) e clientes do fiado (CSV). Política de privacidade e termos (mercadinho/privacidade.html, v33). **Falta:** bloqueio do PIN também na nuvem.
3. Barbearia: revisar firestore.rules; consentimento no agendamento/WhatsApp; política de privacidade (Bia/WhatsApp guarda conversas).
4. Painel HR Smart e demais (Ceará Planejados, Líder Encantadora, Conect Cell): mesma lista.
5. Criar docs/legal/ com modelos (privacidade, termos, troca/devolução, contrato lojista-operador).

## Padrão visual HR — ver docs/PADRAO-VISUAL-HR.md
Feito (15/12): Belo loja (rodapé livre, degradê do rodapé, busca com um ✕, esqueleto, busca vazia com próximo passo); celulares (destaque sem vermelho, meta verde, plural); painel HR Smart (cartão "Vence em 7 dias"); mercadinho (ajuda do caixa em uma linha).
Feito (16/12): padaria/mercadinho (tema claro, barra de baixo com 5 itens + Mais, títulos curtos no celular, caixa sem sobreposição, demo sem cobrança, ajuda com "padaria"; contraste ok nos dois temas).
A conferir, um sistema por vez (prints 390 px e 1366×768): barbearia, painel da Belo, Líder Encantadora, Ceará Planejados, Conect Cell, site da HR Smart.
- 15/12: kit Vidro HR (Liquid Glass) nas barras do painel HR Smart, mercadinho, celulares, barbearia e loja da Belo; kit Efeitos no site da HR Smart (todos) e na vitrine da Belo (surge + inclina). Falta: painel da Belo, Líder Encantadora, Conect Cell, padaria.
- Movimento (19 princípios, docs/PADRAO-VISUAL-HR.md §6): aplicar sistema por sistema — origem do toque nas janelas, achatar ao apertar (feito no kit), número da sacola que pula, profundidade ao abrir janela, vitória no fim (venda feita/pedido enviado).
- 15/12 movimento: kit com abrir/fundo/pula/voa/continua/vitória/menu/chave/deslizante (kit/demo.html); aplicado na Belo e no mercadinho. Vidro v2 sem distorção (cortava texto no celular). Falta: levar ao painel HR Smart, celulares, barbearia, painel da Belo; usar hr-chave nos ajustes liga/desliga.

## Pedido Certo (lanchonete) — pendências
- [ ] Fase 2: Firebase (login Google da equipe, `/pedidocerto/{bid}`, pedidos do QR com criação controlada, licença `/licencas/{bid}`); bloco novo em `barbearia/firestore.rules` (Hangel publica).
- [ ] Pix automático de verdade (Mercado Pago/Efí) — hoje é simulado na demonstração.
- [ ] Convite/configurador no painel (`tipo: 'pedidocerto'`).
- [ ] Fotos do Kombinado só com autorização por escrito antes de qualquer publicação.
- Padrão HR Smart conferido na fase 1: PIN PBKDF2 + bloqueio 5 min, ações sensíveis com PIN do dono e registro, IDs aleatórios, consentimento (delivery e fidelidade) com data/hora, aviso de armazenamento, privacidade/termos, Meus dados, apagar/anonimizar cliente, backup JSON, tema claro/escuro, contraste (kit/contraste.js vazio), botões ≥ 44 px, ajuda por tela, vitória no fim. Falta: login Firebase, regras.

## Bittencourtt — placa
- Antes de publicar, revisar permissões da conta de serviço e os bindings descritos em dominio-worker/LEIA-ME.md, conferir regras vigentes e obter autorização. Falta validar NFC físico e inclusão na Carteira do Google.
