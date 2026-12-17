# Sistema de Mercadinho — HR Smart

PWA (computador do caixa e celular) com login Google: caixa (PDV) com leitor de código de barras, produtos e estoque, fiado (caderneta), abertura/fechamento de caixa e relatórios. Mesmo Firebase (`hr-smart-barbearia`) e mesmo padrão da barbearia.

## Testar
Abra `mercadinho/index.html?demo`: mercadinho de exemplo, dados só no aparelho. Senha do dono na demonstração: **1234**. Para ver como caixa: `?demo&como=caixa`.

## Como um mercadinho entra
1. No painel HR Smart → **Apps → Novo mercadinho**: configura nome, logo, Gmail do dono, impressora, balança e equipe → **Gerar link pronto**.
2. O dono abre o link (`mercadinho/index.html?convite=CODIGO`), entra com o Gmail e toca em **Criar meu mercadinho**.
3. Em **Ajustes → Equipe**, o dono gera um código de 15 min para cada caixa (`/entradas`, papel `atendente`). Em **Ajustes → Senha do dono**, cria a senha que autoriza cancelamentos, sangria e fechamento no computador do caixa.

## Marca da loja
Em **Ajustes → Marca do mercadinho** o dono coloca a logo e escolhe a cor. Aparecem no sistema (abertura, menu, aba do navegador), no cupom (opção "Logo no topo do cupom"), no app do dono e no programa do Windows.

## App do dono (`mercadinho/dono/`)
App separado pro celular, só para quem é dono: vendido no período (comparando com o anterior), lucro das vendas, gastos, lucro líquido, caixas abertos agora, vendas por hora/dia, formas de pagamento, mais vendidos; gastos (lançar e apagar); estoque (dinheiro parado, pra repor com lista no WhatsApp, vencendo, consulta); fiado (quem deve, cobrar no WhatsApp).
O link e o QR ficam em Ajustes → App do dono no celular. Demonstração: abra `index.html?demo` uma vez e depois `dono/index.html?demo`.

## Programa do Windows
Pasta `desktop-mercadinho/` (veja o LEIA-ME de lá). Imprime o cupom direto na impressora térmica e usa a marca da loja.

## Dados (Firestore)
- `/mercadinhos/{bid}`: nome, logo, config (cupom, balança), `pinDono` (hash), `equipePrevista`
- `/mercadinhos/{bid}/produtos | clientes | vendas | fiado_movs | caixas | caixa_movs | estoque_movs`
- `/mercadinhos/{bid}/despesas`: gastos (só o dono lê e grava)
- `/acessos/{email}`: `{ bid, papel: 'dono' | 'atendente', nome, sistema: 'mercadinho' }`
- `/licencas/{bid}`: lido do painel (bloqueio e aviso de mensalidade com Pix e "Já paguei")
- Venda, baixa do estoque e fiado vão numa gravação só (`writeBatch` + `increment`). Sem internet, o Firestore guarda no aparelho e envia depois.

## Regras
Os blocos do mercadinho estão no fim de `barbearia/firestore.rules` (seção MERCADINHO). Publicar à mão no Console do Firebase → Firestore → Regras → Publicar.

## Visual
`css/caprichado.css` (carregado depois do `app.css`) dá o acabamento do Padrão visual HR: vidro fosco, pílula que escorrega (`../kit/micro.js`), botões com volume, números que rolam. Só aparência: pode desligar tirando o `<link>`.

## Atualizações
Ao mudar arquivos, aumente `CACHE` em `sw.js` e os `?v=` do `index.html` e dos imports em `js/app.js`.
