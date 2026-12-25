# CLAUDE.md
Siga `AGENTS.md` (regras comuns a todas as IAs) e comece por `docs/HANDOFF.md`.
**Obrigatório:** ler e cumprir `docs/PADRAO-HR-SMART.md`, `docs/PADRAO-VISUAL-HR.md`, `docs/PADRAO-LOJA-HR.md` (caixa, estoque, impressão) e `docs/BIBLIOTECA-PADROES.md` — índice e como editar em `docs/PADRAO-HR-LEIA-PRIMEIRO.md` (segurança, LGPD, visual e a biblioteca de referências do Hangel) antes de alterar qualquer sistema; dizer na resposta o que foi conferido.


Específico do Claude:
- **Orçamento sempre:** ao terminar sistema novo, demonstração de cliente ou função grande, dizer quanto vale (implantação e mensalidade) seguindo `docs/PADRAO-ORCAMENTO-HR.md`. Ajuste pequeno não precisa.
- Esforço adaptado: texto/cor/ajuste visual = baixo; funcionalidade/integração = médio; segurança, Firestore, login, arquitetura = alto. Avise quando um modelo mais barato (Sonnet/Haiku) bastar.
- Sem subagentes paralelos sem necessidade concreta. Sem pesquisa na web quando a informação já estiver nos docs ou no código.
- Saída de comandos curta (`| tail`, `| head`, `--quiet`), mas sem esconder erros.
- Editar arquivos direto; não colar código inteiro no chat.
- Ao fim de uma sessão longa ou antes de compactar: atualizar `docs/HANDOFF.md`.
