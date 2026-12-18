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
