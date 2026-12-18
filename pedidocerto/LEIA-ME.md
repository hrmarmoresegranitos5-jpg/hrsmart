# Pedido Certo (HR Smart)

Sistema para lanchonete, pastelaria e hamburgueria: cardápio na mesa por QR Code, app do garçom, tela da cozinha, caixa e painel do dono.

- Endereço: `hrsmart.app.br/pedidocerto/` (demonstração genérica). QR de teste: `hrsmart.app.br/pedidocerto/#m/TESTE`.
- Um arquivo só (`index.html`, vanilla JS, sem build). Dados hoje no `localStorage` do aparelho (`pc_demo_v1`); várias janelas do mesmo navegador se atualizam juntas.
- Fotos de lojas reais **não** vão para este repositório (público). A versão com o cardápio do Kombinado fica só no notebook do Hangel, com `window.MARCA_*` injetado antes do script.
- PINs com PBKDF2 (150 mil voltas, sal), bloqueio de 5 min após 5 erros. Demo: dono 1234, Ana 1111, João 2222.

- **Programa para Windows sem internet**: `desktop-pedidocerto/` (o notebook serve o sistema no Wi-Fi da loja). Com `window.PC_LOCAL` o `index.html` guarda tudo no notebook em vez do `localStorage`.

## Próxima fase (para o QR funcionar entre celular e notebook)
Firebase (`hr-smart-barbearia`): `/pedidocerto/{bid}` com cardápio público, `mesas/{codigo}` só por `get`, `pedidos` com criação controlada (mesa aberta), equipe por `/acessos/{email}`; login Google; licença em `/licencas/{bid}`. Regras novas: só acrescentar bloco em `barbearia/firestore.rules` (o Hangel publica no Console).

## Ramo churrascaria (18/12)
- Demonstração: `hrsmart.app.br/pedidocerto/?ramo=churrascaria` (guarda em `pc_churr_v1`, separado da lanchonete). Marca de loja: `window.PC_RAMO='churrascaria'` + `MARCA_*` (a versão da Churrascaria Gomes fica fora do repo).
- Liga só com `S.loja.ramo==='churrascaria'` (`CHURR()`); a lanchonete não muda.
- Cardápio próprio (Na tábua, Pratos, Espetos, Marmitas, Acompanhamentos, Bebidas) com `custo`; setores churrasqueira/cozinha/bar; horário 11h–17h, folga `S.loja.folga` (1 = segunda).
- Caixa com login do funcionário (PIN do garçom ou do dono, `pc_cxu`) e **Self-service** (por quilo, prato fixo ou os dois; teclado de peso, "Ler balança" simulada; venda `tipo:'self'` com `custo`). Preços em Configurações › Self-service (PIN do dono).
- Painel do dono (abas liga/desliga): **Plano de marmitas** (assinantes, Pix pendente, "Mandar para a cozinha" cria pedidos de entrega já pagos `pag:'Plano'`), **Reservas** (o garçom vê as de hoje), **Estudo de lucro** (margem por produto, dia do mês em que começa o lucro, simulador do quilo, contas fixas, dicas). Coluna Custo no Cardápio.
- Movimento de exemplo da churrascaria: almoço, sem segunda, 55% self-service.
- Padrão HR (18/12, sw v31): ajuda de cada tela em 1 linha ("💡 título · como funciona", abre ao tocar, "Entendi, não mostrar mais", **?** traz de volta; títulos em `AJ_T`); **Apresentação** guiada na demonstração (botão "▶ Apresentação" na barra; passos por ramo em `PASSOS_CHURR`/`PASSOS_LANCH`, abre cada tela sozinho, card ≤42% no celular, sobe quando o alvo está embaixo, minimiza, setas ←/→; atributo `data-tr`, porque `data-t` é o relógio da cozinha); cantos só `--canto-c/i/p` + cápsula; card de novidades da versão (`NOV_PC`, só dono, uma vez, não para quem acabou de instalar); assinante com "Apagar dados" (LGPD, vendas ficam); reservas com mais de 30 dias somem.
- Fotos da churrascaria (18/12, sw v32): `pedidocerto/fotos/churr/c1..c20.jpg` (640×480, ~40 KB), do Unsplash (licença livre, uso comercial permitido), só para a demonstração; entram sozinhas nos produtos sem foto (`FOTOS_CHURR`; uma loja pode mandar as dela em `window.MARCA_FOTOS`). Farofa (c14) fica com o ícone. A loja troca pela foto dela em Cardápio › Foto.
- Churrascaria v33 (18/12): +11 pratos (`PRODS_CHURR2`, c21–c31: Monte sua tábua com 3 carnes, Tábua família, fraldinha, cupim, maminha, pão de alho, feijão, salada, pudim, mousse, caipirinha; categoria Sobremesas) com fotos; loja antiga recebe os novos uma vez (`migraChurr`, `S.churrV=2`). Funções liga/desliga novas: **Saiu da brasa** (`brasa`: a cozinha avisa, o cardápio mostra 15 min com chama animada) e **Calculadora do churrasco** (`calc`: nº de pessoas → monta a sacola). Reserva com 🎂 aniversário (o garçom vê). Animações: faíscas no cardápio, capa com fotos, peso rolando na balança, prato novo pulando na conta, quadradinhos do lucro acendendo. Tour com 14 passos.
- 18/12 (sw v36): cardápio da Churrascaria Gomes no domínio: **hrsmart.app.br/gomes/** (worker `LOJAS_PC`; marca em `pedidocerto/lojas/gomes.js` + `gomes-logo.jpg`, carregada por `?loja=` ou pelo caminho). Só cardápio, horário real (11h–17h, folga segunda), preços a confirmar com o dono. Sugestões na hora certa: sacola sugere acompanhamento só se tem churrasco e não tem porção, bebida só se não tem bebida, sobremesa no fim; calculadora some com a sacola cheia; banner da brasa só com a loja aberta; tela do pedido mostra "Faltou alguma coisa?" com porções extras. Também v34/v35: rolagem do cardápio corrigida (scroll-spy), toque 44 px, consentimento, bebidas inteiras na foto.
