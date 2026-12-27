# Pedido Certo para Windows (HR Smart)

Programa (Electron) em que o **notebook é o servidor da loja** e funciona **sem internet**.
O cardápio do QR da mesa e os celulares da equipe abrem pelo **Wi-Fi da loja** (o roteador não precisa ter internet).

Instalador (gerado pelo GitHub Actions a cada mudança aqui ou em `pedidocerto/`):
https://github.com/hrmarmoresegranitos5-jpg/hrsmart/releases/download/pedidocerto-app/Pedido-Certo-Instalador.exe

## Como funciona
- `servidor.js`: servidor HTTP na porta 8090 (ou a próxima livre), em todas as redes do notebook. Entrega `pedidocerto/` (copiado para `app/` no build) e a API:
  - `GET/PUT /api/estado` — estado da loja (o mesmo objeto `S` do index.html). Cada aparelho manda o estado com a versão de onde partiu; `mesclar.js` junta as mudanças (pedidos, chamados, mesas…) sem perder as dos outros.
  - `GET /api/eventos` — avisa todos os aparelhos na hora (Server-Sent Events).
  - `POST /api/pin` — PBKDF2 do PIN feito pelo notebook (no celular em `http://` o navegador não tem `crypto.subtle`).
- **Cliente** (QR da mesa, sem chave): não recebe WhatsApp/endereço de outros clientes, hashes de PIN nem registro; só consegue criar pedido (mesa aberta ou delivery), chamar garçom/conta e pagar.
- **Equipe**: o notebook (localhost) e os celulares que leram o QR "Celular da equipe" (Painel › Mesas e QR). A chave fica num cookie do celular. Menu › "Trocar a chave" desliga todos.
- Dados em `%APPDATA%\Pedido Certo\dados\estado.json` + uma cópia por dia em `copias/` (30 dias). Menu › "Restaurar uma cópia" aceita o backup baixado no painel.
- `marca.js` na pasta dos dados (opcional) é carregado antes do sistema: é onde fica o cardápio com fotos de uma loja real (`window.MARCA_*`), fora deste repositório público.

## Impressora
No Caixa, botão **Impressora**: escolha a da cozinha, a do bar e a da conta, o papel (58 ou 80 mm) e toque em Imprimir um teste. Sai direto, sem abrir janela. Se não sair, o Caixa avisa e deixa imprimir de novo. O Windows nem sempre avisa que o papel acabou.

## Limites (dizer ao cliente)
- O QR das mesas usa o endereço do notebook na rede (ex.: `http://192.168.0.10:8090/`). Só abre para quem está no Wi-Fi da loja. Se o roteador trocar o endereço, reimprimir os QR (ou fixar o IP do notebook no roteador).
- Na primeira vez o Windows pergunta se o programa pode usar a rede: marcar **Redes privadas** e **Permitir**. A rede Wi-Fi precisa estar como "Rede privada".
- Ainda não manda os pedidos para a nuvem: isso entra quando a parte online (D1 + Worker) existir.
- Instalador sem assinatura: o Windows pode avisar ("O Windows protegeu o computador") → **Mais informações → Executar assim mesmo**.

## Testar no computador
`npm install && npm start`

## Noite cheia (18/12/2026)
- **Fotos fora do estado**: logo/capa/fotos em `data:` viram arquivos em `<pasta>/mimg/` e o estado guarda só `/mimg/<hash>.jpg` (antes cada mudança mandava 1 MB+ de fotos para cada celular).
- **Aviso só com o que mudou**: `/api/eventos` manda `{ver, de, mud, fora}` (diffEstado em `mesclar.js`); o aparelho aplica em cima do que tem (`pcAplica`) e, se perdeu algum aviso, pede o estado inteiro. Cada aviso é montado uma vez para todos.
- **Aparelho muito atrasado não perde a ação**: equipe recebe 409 → reenvia com `baseEstado` e a mudança entra por cima; cliente da mesa com base velha usa o estado atual como base.
- **Pedido recusado avisa o cliente** ("Seu pedido não entrou", ex.: mesa fechada no meio).
- Teste: `node teste/carga-loja.js 180 1200` (com `REBASE=1` simula o index.html novo). Resultado: 675 pedidos em 3 min, 0 perdidos pela equipe, 0 duplicados, 9/9 aparelhos iguais ao notebook no fim, avisos de 1,25 GB → 19 MB/min.

## Importar cardápio do Anota AI (18/12/2026)
- Menu › **Importar cardápio do Anota AI (copie o link antes)**: o dono copia o link do cardápio (app.anota.ai/m/… ou pedido.anota.ai/loja/…), o programa abre a página escondida, lê categorias, produtos, descrição, preço, preço riscado, destaques e fotos, abre cada produto e lê os grupos ("Escolha 1 item", "Escolha até N", "Escolha entre A a B") com o preço de cada opção.
- Tamanho com preço: o menor vira o preço do produto e os outros viram acréscimo. Sim/Não vira escolha única. "Escolha o tamanho" vira "Tamanho".
- Mostra o resumo (produtos, categorias, fotos, avisos), guarda o arquivo em `dados/importacoes/` e, se o dono quiser, troca o cardápio (cópia de antes em `copias/antes-de-importar-*.json`; pedidos, clientes e vendas ficam).
- Lê pela estrutura da página (títulos, listas e textos), não por classes; conferido com o cardápio real do MC Pastéis pelo navegador e testado com `teste/anota-mock.html`. Primeiro teste real é no notebook (aqui o site do Anota AI não abre).
