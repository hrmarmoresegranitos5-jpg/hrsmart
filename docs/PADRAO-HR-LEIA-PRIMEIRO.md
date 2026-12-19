# Padrão HR — leia primeiro (vale pra qualquer Claude, em qualquer sistema da HR Smart)

**Fonte única:** esta pasta `docs/` do repositório público `hrmarmoresegranitos5-jpg/hrsmart` (ramo `main`).
Os outros repositórios (Hr, Cear-, Novo-app, lider…) e os chats seguem ESTES arquivos — se lá tiver uma cópia antiga, vale esta.

| Arquivo | O que tem |
|---|---|
| `PADRAO-HR-SMART.md` | segurança, pagamentos e LGPD (obrigatório) |
| `PADRAO-VISUAL-HR.md` | aparência, tema claro/escuro, movimento, princípios 1–51 (obrigatório) |
| `BIBLIOTECA-PADROES.md` | as referências que o Hangel monta a partir de vídeos (obrigatório) |
| `AUDITORIA-ATENDIMENTO.md` | modelo da auditoria de atendimento que a HR Smart faz em cada cliente (roteiro, checklist, equipamentos com preço) |

Endereços pra ler de fora do repositório (chat, outro projeto):
- https://raw.githubusercontent.com/hrmarmoresegranitos5-jpg/hrsmart/main/docs/PADRAO-HR-SMART.md
- https://raw.githubusercontent.com/hrmarmoresegranitos5-jpg/hrsmart/main/docs/PADRAO-VISUAL-HR.md
- https://raw.githubusercontent.com/hrmarmoresegranitos5-jpg/hrsmart/main/docs/BIBLIOTECA-PADROES.md

## Como editar (qualquer Claude pode)
1. Só o Hangel decide o que entra. Mudar quando ele pedir, ou quando ele aprovar uma sugestão.
2. Abrir o repositório `hrsmart` (no Claude Code: adicionar o repositório), `git pull --rebase`, editar o arquivo certo.
3. **Não renumerar** princípios nem referências: o novo vai no fim (o próximo princípio visual é o 54).
4. Anotar em uma linha no `docs/HANDOFF.md` o que mudou e por quê; commit "Padrão HR: …"; `git pull --rebase` e push.
5. Se a habilidade **padrao-hr** do Claude ficar desatualizada (resumo diferente destes arquivos), propor a atualização dela ao Hangel.
6. Nada de dados de cliente, senhas ou vídeos aqui: o repositório é público.
