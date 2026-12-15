# Handoff — onde paramos (14/12/2026, noite)
- Último trabalho (mercadinho v27–v30): bipe de código novo abre o cadastro; demonstração geral `?demo` com marca do Sistema HR (Mercadinho HR; a do Jacob fica em `?demo&loja=Doce%20Lar`); **Modo PDV** (frente de caixa sem painel, barra F2–F12, F12 = Fiscal com senha do dono, `pdvAtivo()`/`menuFiscal()`); **venda em espera** F3 (`porEmEspera`/`retomarEspera`, LS `mc_espera_<loja>`). Senha da demo: 1234.
- Testado no ?demo com Playwright. Usuário tem leitor 2D USB (modo teclado) e vai testar com produtos reais.
- Belo Cavalheiro (repo Cear-, ramo belo): domínio belo-cavalheiro-pa.com.br ligado; loja com topo compacto no celular; pendente: vitrine Novidades 'voltando ao topo' no celular dele (não reproduzido), regravar tag NFC com cartao.belo-cavalheiro-pa.com.br.
- Último trabalho (mercadinho, app.js v24): **Importar nota (XML da NF-e)** em Produtos (`importarNFe`: cadastra os novos, soma estoque via `entradaEstoque`, custo = vProd ÷ qTrib, código = cEANTrib/cEAN, sem GTIN casa por `ref_fornecedor` = CNPJ:cProd, acréscimo padrão em `mc_margem_padrao`, notas já importadas em `mc_nfes_<loja>`) e **produto "a completar"**: código desconhecido vendido no caixa vira produto com `a_completar: true` (chip "Para completar" em Produtos; salvar no editar limpa a marca).
- Corrigido: `carregarDados` não existia (quebrava também a importação de planilha CSV).
- Testado no ?demo com Playwright. Não testado com nota real de fornecedor nem no Firebase.
- Pendências abertas: ver `docs/TAREFAS.md`.
- Antes de continuar: `git pull --rebase`, ler a seção do sistema em `docs/ARQUITETURA.md`.
- Atenção: outra sessão de IA pode estar mexendo em `painel/` e `barbearia/`. Commits pequenos e por sistema.
