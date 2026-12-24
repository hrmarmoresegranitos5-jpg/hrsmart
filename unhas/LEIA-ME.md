# Estúdios de beleza (HR Smart)
Ramos: unhas (primeira cliente: Ellen Nails), sobrancelhas e cílios, e completo (os três juntos, `completo.html`). Vanilla JS, sem build. Dados em `/estudios/{bid}` no Firebase `hr-smart-barbearia`.

| Endereço | O que é |
|---|---|
| `index.html` | painel da dona (login Google) |
| `index.html?demo` | demonstração com apresentação e voz; dados inventados, só no aparelho |
| `agendar.html?b=<código>` | página da cliente (link da bio) |
| `agendar.html?b=<código>&p=<pedido>` | acompanhar, pagar o sinal, ficha de saúde, remarcar |

## Ramos (22/12, v8) · `js/ramos.js`
Um sistema só; o ramo fica em `loja.ramo` (`unhas`, `olhar` ou `completo`, que junta os dois) e muda serviços iniciais, ficha de saúde, preferências da cliente, textos da atendente e exemplo. **Ramo novo** = mais um bloco em `RAMOS`, um exemplo e a opção no painel (Apps › Novo estúdio › O que ela faz).
- Teste: `olhar.html?loja=Nome&cor=a0655a` (com `&cliente` abre a página de agendamento). As imagens do exemplo são desenhos nossos.
- Página da cliente: `agendar.html` tem a prévia da Ellen; os outros estúdios usam `agenda.html`, com prévia geral (`paginaDe`).
- Abertura e ícone: marca guardada no aparelho; no primeiro acesso aparece a HR Smart. Ícone próprio só para a Ellen (`manifest.json`); os outros instalam com `manifest-estudio.json`.

## Marca (22/12, v9)
- **Paletas da logo** (`paletasDaLogo` em `core.js`): até 5 opções com nome, cada uma = destaque (`loja.cor`) + ambiente (`loja.amb`). A escolha aparece na hora em Ajustes › Estúdio e marca e só vale ao salvar. O contraste é garantido em `aplicaCor` (dourado escurece para bronze, não para oliva).
- **Letra do nome:** simples ou clássica (Bodoni Moda, `kit/fontes/`, licença OFL). Só no nome do estúdio.
- **Olho real na capa** (`js/olho.js` + `olho/*.webp`, ramo olhar, `loja.capaOlho`): filmagem de verdade (Pexels, ver `olho/creditos.txt`; receita em `kit/olho-real`), ~370 KB. Começa no **antes** (sobrancelha falhada, cílios curtos), preenche, alonga e abre no **depois**, com etiqueta de cada etapa e "Imagem ilustrativa" no fim; pisca de vez em quando; toque = mostra de novo; com "reduzir movimento" fica aberto e parado.
- **Demonstração com a marca do cliente:** cadastrar em `js/marcas-demo.js` e criar a página com prévia própria (modelo: `suellen-parlandim.html`, noindex, sem telefone).

## Arquivos
`js/core.js` datas, horários, preço, cartão, Pix, cor da logo · `js/db.js` Firebase ou demonstração · `js/loja.js` o que é público · `js/app.js` painel (`V` telas, `A` toques, `F` formulários, `H` segurar) · `js/agendar.js` página da cliente · `js/exemplo.js` demonstração (serviços iniciais em `servicosDe`, `js/ramos.js`).

## Atendente (22/12, v2)
A Ellen usa o **WhatsApp pessoal** por enquanto: robô em número pessoal é contra as regras do WhatsApp e pode bloquear o número. Por isso a atendente **prepara** (`js/atendente.js`) e ela **envia** com um toque; só conta como enviada depois de "Enviei".
- Fila: manutenção (no prazo e mais uma vez após 7 dias), horário de amanhã, cuidados, sumidas. Cliente pode sair dos lembretes (`semRecado`).
- IA: Gemini, chave só no aparelho dela. Não recebe nome, telefone nem ficha de saúde. Texto com preço, desconto, link ou horário inventado é jogado fora e entra o modelo pronto.
- "Ela respondeu?": sugestão só com horário livre e preço do sistema.
- Aviso de manhã: painel manda só dias e quantidades para `/unhas/dias`; o cron do `avisos-worker` avisa a dona.
- Quando ela tiver WhatsApp Business: dá para passar ao envio automático pela conexão oficial da Meta, usando a mesma `fila()`.

## Dia a dia (22/12, v4) · `js/extras.js`
- **Divulgar horários:** conta as vagas que cabem de verdade para o serviço escolhido e monta a imagem 1080×1920 (foto da capa, logo e cor dela) para Story e status, ou só o texto. A imagem é feita no aparelho.
- **Trazer clientes:** agenda do celular (Chrome no Android) ou lista colada; não repete telefone já cadastrado; mostra antes de salvar.
- **Férias:** Fechar horário tem "Até o dia" (até 60). Dia com cliente continua aberto e é listado. Dá para reabrir um dia ou todos.
- **Feriados nacionais:** pergunta em Hoje se vai atender (`loja.feriadosOk` guarda o sim). Feriado sem resposta não entra na imagem.
- Agenda online aberta por 60 dias (padrão), até 90.

## Bancada (22/12, v14) · `js/bancada.js`
Para quem atende sozinha. Dois botões em Ajustes › Funções: **Ficha técnica e tempo** e **Rotina do dia**.
- **Começar** (cartão da próxima cliente): conta o tempo, mostra alerta de saúde e "Da última vez" com **Repetir igual**, avisa quando vai atrasar a próxima (mensagem pronta) e copia "estou atendendo". Fechar a janela não perde o que foi anotado. **Terminou, receber** guarda e abre o recebimento.
- **Ficha técnica por visita** (`agendamentos.tecnica`): campos por ramo em `RAMOS[..].tecnica`. Cílios têm o mapping desenhado em 5 zonas; o efeito já sugere os milímetros (sugestão nossa, ela ajusta). Atualiza sozinha o "Do jeito dela". Sai junto quando a cliente é apagada.
- **Rotina** (`estudios.rotina`, `rotinaFeita`): lista para abrir e para fechar, editável, recomeça todo dia.
- **Intervalo entre clientes** (`online.intervalo`, 0 ou 30 min): vale no painel, na página da cliente e na imagem de divulgar. Desligado por padrão.
- **Validade depois de aberto** nos materiais, com aviso 3 dias antes. **Quanto tempo você leva** em Números (a partir de 3 visitas do mesmo serviço).
- A demonstração recomeça sozinha todo dia e a cada versão (`db.js`).
- Não precisou mudar as regras do banco: só a dona lê e escreve esses campos.

## Crescer (23/12, v17) · `js/crescer.js`
- **Encaixe e lista de espera** (`clientes.espera`): calcula o tempo livre seguido e mostra quem cabe, nesta ordem: lista de espera, quem está na hora de voltar, quem pode adiantar. Cancelou um horário, a lista abre sozinha (sem quem desmarcou). Marcar tira da espera.
- **Antes e depois**: imagem 1080×1350 ou 1080×1920 com a marca, feita no aparelho; só monta com `fotosOk`. Na demonstração sai carimbada "Imagem de exemplo".
- **Termo assinado** (`fichas/termo_<cliente>`) e **teste de alergia** (`fichas/teste_<cliente>`): só a dona lê; saem quando a cliente é apagada. O texto é modelo inicial (`RAMOS[..].termo`), editável em Ajustes; precisa de revisão da dona e, de preferência, de advogado. Reação vira alerta nos atendimentos.
- **Meta do mês** e **lucro por hora** (`estudios.meta`, `estudios.custos`): `servicos` e `publico` são de leitura pública, então custo e meta **nunca** vão para lá.
- Sem mudança nas regras do banco.

## Aparência (22/12, v3)
Vidro jateado (Padrão HR 59): `css/vidro.css`, liga com `html.vidro`. Em Ajustes › Aparência a dona escolhe Vidro jateado (padrão), Vidro com a logo ou Liso. Transparência 30, 50 (padrão, escolha do Hangel) ou 70%. Cor tirada da logo; grão em SVG; desfoque de verdade só em barras, janelas e na foto.

## Decisões
- Preço, tempo e sinal de pedido da internet são recalculados no painel pela tabela de serviços.
- Horário é reservado em espaços de 30 min numa transação: duas pessoas no mesmo horário = uma reserva.
- Lançamento do caixa tem código fixo por atendimento (`ag_`, `sinal_`, `dev_`): tocar duas vezes não duplica.
- Pix nunca é confirmado sozinho: a dona confere no banco.
- Fidelidade é contada pelas visitas, não por carimbo.
- Ficha de saúde: opcional, com autorização; a HR Smart não lê.

## Ligar de verdade
1. Publicar `barbearia/firestore.rules` no Console do Firebase. 2. Publicar o `avisos-worker` e criar nele o gatilho cron `0 12 * * *` (9h na Bahia). 3. Painel HR Smart › Apps › Novo estúdio de unhas › gerar o link com o Gmail da dona. 4. Ela entra, põe preços, Pix, WhatsApp e horários, e liga a agenda online.

## Ainda não tem
Mais de uma profissional; card de "Tá resolvido" (princípio 51); voz gravada das falas novas (usa a do aparelho); envio automático de WhatsApp.

Ao mudar arquivo: subir os `?v=` e o `CACHE` do `sw.js`.

## Entrada e convite
- A conta só nasce por convite do painel (Apps › Novo estúdio). O convite cria um estúdio e deixa de valer: quem garante são as regras do banco (`convites/{id}.usado`), não a tela.
- E-mail e senha: a senha vai direto ao Firebase, digitada duas vezes no cadastro. Sem confirmar o e-mail a conta não lê nem grava nada (`email_verified` nas regras).
- Apple: ligar o provedor no Firebase (Services ID e chave da conta de desenvolvedor da Apple) e pôr `ENTRADA_APPLE = true`.

## Pedir mudança e teste grátis (`js/suporte.js`)
- A dona manda até 6 fotos com legenda e um círculo no lugar exato. No painel: "Mandar pro Claude" (imagens com a legenda embaixo e o texto pronto), "Estou fazendo" e "Resolvido". Ao resolver, as fotos são apagadas.
- Teste: `licencas/{código}.plano = 'teste'`. No fim, a tela pausa mas mostra as clientes já marcadas e deixa baixar os dados. `gratis` e `mensal` não mostram nada.
