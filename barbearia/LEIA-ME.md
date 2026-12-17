# Sistema de Barbearia — HR Smart

PWA (celular e notebook) com login Google, agenda, agendamento online, caixa, clientes, fidelidade, estoque, comissões e relatórios.

## Testar agora (modo demonstração)
Suba a pasta no GitHub Pages e abra. Com o `firebase-config.js` sem configurar, o sistema roda em demonstração com dados de exemplo da Bittencourtt (ficam só no aparelho).

## Colocar pra valer (≈15 min)
1. https://console.firebase.google.com → **Adicionar projeto** (ex.: `hr-barbearia`). Analytics pode desligar.
2. **Authentication → Começar → Google → Ativar** (e-mail de suporte: o seu).
3. **Authentication → Configurações → Domínios autorizados → Adicionar**: `SEUUSUARIO.github.io` (e o domínio próprio, se tiver).
4. **Firestore Database → Criar banco** → região `southamerica-east1 (São Paulo)` → modo produção.
5. **Firestore → Regras**: apague tudo, cole o conteúdo de `firestore.rules`, **Publicar**.
6. **Configurações do projeto (engrenagem) → Seus apps → Web `</>`** → registre → copie o bloco `firebaseConfig` para `firebase-config.js`.
7. Suba os arquivos. O dono entra com o Gmail dele → "Criar minha barbearia".
8. Em **Ajustes → Barbeiros e acessos**, cadastre cada barbeiro com o Gmail dele.
9. **Ajustes → Link de agendamento → Copiar** e coloque na bio do Instagram.

## Índice do Firestore
Na primeira vez que abrir a ficha de um cliente, o Firestore pode pedir um índice; o link aparece no console do navegador (F12) — é só clicar e criar.

## Atualizações
Ao mudar algum arquivo, aumente `CACHE` em `sw.js` (barbearia-v2…) e os `?v=` do `index.html`/`agendar.html`.

## Vários clientes (HR Smart)
Cada barbearia é um documento separado (`barbearias/{id}`); o mesmo site e o mesmo Firebase atendem várias barbearias. O link público é `agendar.html?b=ID`.


## Cartão fidelidade digital
`cartao.html?b=<barbearia>&k=<token>` (ou `https://<barbearia>.hrsmart.app.br/cartao.html?k=<token>`): o cliente vê os selos, salva na tela inicial e agenda. O sistema cria o token na primeira vez que manda o cartão. Os recados automáticos (cartão depois da visita, chamar quem sumiu, cadeira livre) saem pelo programa do balcão ou pelo servidor 24 h, das 9h às 20h; o cliente que responde "parar" não recebe mais. Precisa da regra `cartoes` publicada no Firestore.
