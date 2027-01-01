# AGENTS.md — regras para qualquer IA (Claude Code, Codex, Gemini CLI, agentes locais)

**Obrigatório:** ler e cumprir `docs/PADRAO-HR-SMART.md`, `docs/PADRAO-VISUAL-HR.md` e `docs/BIBLIOTECA-PADROES.md` — índice e como editar em `docs/PADRAO-HR-LEIA-PRIMEIRO.md` (segurança, LGPD, visual e a biblioteca de referências do Hangel) antes de alterar qualquer sistema; dizer na resposta o que foi conferido.

Repositório público `hrmarmoresegranitos5-jpg/hrsmart`: os sistemas da **HR Smart** (empresa do Giliarde Hangel), publicados pelo GitHub Pages.
Comece por `docs/HANDOFF.md` (onde paramos). Depois só o que a tarefa exige.

## Como trabalhar (economia de contexto)
1. Leia `docs/HANDOFF.md` e a seção do sistema afetado em `docs/ARQUITETURA.md`. Não releia tudo a cada mudança.
2. Ache o código com `grep -n` antes de abrir arquivos; abra só o trecho necessário (os `app.js` têm milhares de linhas).
3. `git status` e `git pull --rebase` antes de mexer. **Outra sessão também trabalha aqui.**
4. Implemente, valide (node --check, Playwright ou navegador), depois atualize só os docs afetados.
   No `docs/HANDOFF.md`, trabalho que ficou no meio leva também: arquivos em uso, **o que foi tentado e não deu certo (e por quê)** e o próximo passo. Assim outro chat não repete o erro.
   Publicou algo que o cliente percebe? Acrescente uma linha em `sexta/js/melhorias-dados.js` (tela Melhorias, que o Hangel manda ao cliente todo mês).
   **Terminou, publicou ou deixou algo esperando? Atualize `sexta/andamento.json`** (regras em `docs/ANDAMENTO.md`): é de lá que o Sexta-feira conta ao Hangel o que foi feito e o que falta. **E anote a conversa no diário** (`node ferramentas/diario.mjs`, mesma página).
5. Respostas curtas no formato: Implementado / Arquivos alterados / Validação / Pendências.
6. Sistema novo, demonstração de cliente ou função grande: fechar com o **orçamento** (`docs/PADRAO-ORCAMENTO-HR.md`), sem o Hangel precisar pedir.

## Regras que não podem ser quebradas
- `git pull --rebase` antes de commitar **e** antes do push.
- **Nunca** sobrescrever `barbearia/firebase-config.js`. **Não mexer** no `index.html` da raiz (app pessoal "Meus Gastos").
- Regras do Firestore (`barbearia/firestore.rules`): só **acrescentar** blocos. Quem publica é o Hangel, à mão no Console.
- A cada mudança num sistema: subir o `?v=N` dos imports e o nome do `CACHE` no `sw.js` daquele sistema.
- Cada sistema na sua pasta; no `painel/` mexer o mínimo (ver `INTEGRAR-NOVO-SISTEMA.md`).
- Nada de senhas, tokens ou chaves de API no repositório (ele é público). Chaves de cliente ficam no aparelho (localStorage) ou em segredos do GitHub/Cloudflare.
- Sem dependências novas sem necessidade: vanilla JS (ES modules), sem build.
- Ao mudar uma tela: mandar prints das telas que mudaram para o Hangel.

## Público e idioma
Usuários são pequenos comerciantes do interior da Bahia: textos em português simples, telas grandes e claras, cada tela com um quadro curto de ajuda.
