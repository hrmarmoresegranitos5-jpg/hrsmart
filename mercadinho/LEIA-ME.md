# Sistema de Mercadinho — HR Smart

PWA (computador do caixa e celular) com login Google: caixa (PDV) com leitor de código de barras, produtos e estoque, fiado (caderneta), abertura/fechamento de caixa e relatórios. Mesmo Firebase (`hr-smart-barbearia`) e mesmo padrão da barbearia.

## Testar
Abra `mercadinho/index.html?demo`: mercadinho de exemplo, dados só no aparelho. Senha do dono na demonstração: **1234**. Para ver como caixa: `?demo&como=caixa`.

## Como um mercadinho entra
1. No painel HR Smart → **Apps → Novo mercadinho**: configura nome, logo, Gmail do dono, impressora, balança e equipe → **Gerar link pronto**.
2. O dono abre o link (`mercadinho/index.html?convite=CODIGO`), entra com o Gmail e toca em **Criar meu mercadinho**.
3. Em **Ajustes → Equipe**, o dono gera um código de 15 min para cada caixa (`/entradas`, papel `atendente`). Em **Ajustes → Senha do dono**, cria a senha que autoriza cancelamentos, sangria e fechamento no computador do caixa.

## Dados (Firestore)
- `/mercadinhos/{bid}`: nome, logo, config (cupom, balança), `pinDono` (hash), `equipePrevista`
- `/mercadinhos/{bid}/produtos | clientes | vendas | fiado_movs | caixas | caixa_movs | estoque_movs`
- `/acessos/{email}`: `{ bid, papel: 'dono' | 'atendente', nome, sistema: 'mercadinho' }`
- `/licencas/{bid}`: lido do painel (bloqueio e aviso de mensalidade com Pix e "Já paguei")
- Venda, baixa do estoque e fiado vão numa gravação só (`writeBatch` + `increment`). Sem internet, o Firestore guarda no aparelho e envia depois.

## Regras
Os blocos do mercadinho estão no fim de `barbearia/firestore.rules` (seção MERCADINHO). Publicar à mão no Console do Firebase → Firestore → Regras → Publicar.

## Atualizações
Ao mudar arquivos, aumente `CACHE` em `sw.js` e os `?v=` do `index.html` e dos imports em `js/app.js`.
