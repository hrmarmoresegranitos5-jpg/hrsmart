# Padrão HR — leia primeiro (vale pra qualquer Claude, em qualquer sistema da HR Smart)

**Fonte única:** esta pasta `docs/` do repositório público `hrmarmoresegranitos5-jpg/hrsmart` (ramo `main`).
Os outros repositórios (Hr, Cear-, Novo-app, lider…) e os chats seguem ESTES arquivos — se lá tiver uma cópia antiga, vale esta.

| Arquivo | O que tem |
|---|---|
| `PADRAO-HR-SMART.md` | segurança, pagamentos e LGPD (obrigatório) |
| `PLANO-VAZAMENTO.md` | **o que fazer se vazar dado (31/12/2026)**: quem avisa, prazos e mensagens prontas (obrigatório) |
| `PADRAO-VISUAL-HR.md` | aparência, tema claro/escuro, movimento, princípios 1–69 (**59: vidro jateado é a aparência padrão; 60: todo link com foto; 61: aviso flutuante; 62: gestos; 63: botões que respondem; 64: cliente lembrada, escreve o nome uma vez só; 65: som na abertura da HR Smart; 66: vídeo sem pausa, animado e com voz empolgada; 67: vídeo mostra celular e notebook**) (obrigatório) |
| `PADRAO-LOJA-HR.md` | **a loja no dia a dia (23/12/2026)**: não perder cadastro, internet ruim, venda rápida, orçamento, carnê, impressão, estoque, teclado do celular, atualização e virada do sistema antigo; com a tabela do que falta em cada sistema (obrigatório em sistema com caixa, estoque, papel ou equipe) |
| `PADRAO-ORCAMENTO-HR.md` | **quanto vale cada sistema (25/12/2026)**: o Claude sempre faz o orçamento ao terminar um sistema, uma demonstração de cliente ou uma função grande; tabela única de implantação e mensalidade (obrigatório) |
| `PADRAO-VIDEO-HR.md` | **vídeos (27/12/2026)**: telas, tamanho, voz, som, roteiro, animação e conferência; arquivos prontos em `midia/modelo-video/` (obrigatório em todo vídeo) |
| `PADRAO-JOGO-HR.md` | **jogos (28/12/2026)**: aparência, física, leveza no celular, som e conferência automática (obrigatório em jogo) |
| `ANDAMENTO.md` | **o que foi feito e o que falta (01/01/2027)**: ao terminar, atualizar `sexta/andamento.json`, que o Sexta-feira lê para o Hangel |
| `BIBLIOTECA-PADROES.md` | as referências que o Hangel monta a partir de vídeos (obrigatório) |
| `HR-SMART-COMO-COMBINAR.md` | **manual 3.1 (19/12/2026)**: como escolher e combinar funções por sistema e etapa, tema, e a direção de animação para sites (cena de rolagem com começo, transformação e destino). Receita executável em `receitas/HR-Smart-Brasa.html` (obrigatório) |
| `AUDITORIA-ATENDIMENTO.md` | modelo da auditoria de atendimento que a HR Smart faz em cada cliente (roteiro, checklist, equipamentos com preço) |

Endereços pra ler de fora do repositório (chat, outro projeto):
- https://raw.githubusercontent.com/hrmarmoresegranitos5-jpg/hrsmart/main/docs/PADRAO-HR-SMART.md
- https://raw.githubusercontent.com/hrmarmoresegranitos5-jpg/hrsmart/main/docs/PADRAO-VISUAL-HR.md
- https://raw.githubusercontent.com/hrmarmoresegranitos5-jpg/hrsmart/main/docs/PADRAO-LOJA-HR.md
- https://raw.githubusercontent.com/hrmarmoresegranitos5-jpg/hrsmart/main/docs/PADRAO-ORCAMENTO-HR.md
- https://raw.githubusercontent.com/hrmarmoresegranitos5-jpg/hrsmart/main/docs/PADRAO-VIDEO-HR.md
- https://raw.githubusercontent.com/hrmarmoresegranitos5-jpg/hrsmart/main/docs/PADRAO-JOGO-HR.md
- https://raw.githubusercontent.com/hrmarmoresegranitos5-jpg/hrsmart/main/docs/BIBLIOTECA-PADROES.md

## Como editar (qualquer Claude pode)
1. Só o Hangel decide o que entra. Mudar quando ele pedir, ou quando ele aprovar uma sugestão.
2. Abrir o repositório `hrsmart` (no Claude Code: adicionar o repositório), `git pull --rebase`, editar o arquivo certo.
3. **Não renumerar** princípios nem referências: o novo vai no fim (o próximo princípio visual é o 70; a próxima referência da Biblioteca é a 329).
4. Anotar em uma linha no `docs/HANDOFF.md` o que mudou e por quê; commit "Padrão HR: …"; `git pull --rebase` e push.
5. Se a habilidade **padrao-hr** do Claude ficar desatualizada (resumo diferente destes arquivos), propor a atualização dela ao Hangel.
6. Nada de dados de cliente, senhas ou vídeos aqui: o repositório é público.
