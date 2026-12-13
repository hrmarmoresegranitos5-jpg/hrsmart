# Handoff — onde paramos (13/12/2026)
- Último trabalho (mercadinho, app.js v24): **Importar nota (XML da NF-e)** em Produtos (`importarNFe`: cadastra os novos, soma estoque via `entradaEstoque`, custo = vProd ÷ qTrib, código = cEANTrib/cEAN, sem GTIN casa por `ref_fornecedor` = CNPJ:cProd, acréscimo padrão em `mc_margem_padrao`, notas já importadas em `mc_nfes_<loja>`) e **produto "a completar"**: código desconhecido vendido no caixa vira produto com `a_completar: true` (chip "Para completar" em Produtos; salvar no editar limpa a marca).
- Corrigido: `carregarDados` não existia (quebrava também a importação de planilha CSV).
- Testado no ?demo com Playwright. Não testado com nota real de fornecedor nem no Firebase.
- Pendências abertas: ver `docs/TAREFAS.md`.
- Antes de continuar: `git pull --rebase`, ler a seção do sistema em `docs/ARQUITETURA.md`.
- Atenção: outra sessão de IA pode estar mexendo em `painel/` e `barbearia/`. Commits pequenos e por sistema.
