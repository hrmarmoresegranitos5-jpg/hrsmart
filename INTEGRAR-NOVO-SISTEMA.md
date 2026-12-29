# HR Smart · como integrar um sistema novo (ex.: mercadinho)

Este repositório guarda todos os sistemas da HR Smart publicados no GitHub Pages:

| Pasta | O que é | Endereço |
|---|---|---|
| `painel/` | Painel interno da HR Smart (clientes, cobranças, links de acesso, bloqueio) | `/hrsmart/painel/` |
| `barbearia/` | Sistema da barbearia (modelo de referência) | `/hrsmart/barbearia/` |
| `mercadinho/` | Sistema do mercadinho (caixa, estoque, fiado) — `/mercadinhos/{bid}` | `/hrsmart/mercadinho/` |
| `unhas/` | Sistema do estúdio de unhas (agenda online, clientes, caixa) — `/estudios/{bid}` | `/hrsmart/unhas/` |
| `marmoraria/` | Sistema de marmoraria (orçamento, catálogo, produção) — `/marmorarias/{bid}` | `/hrsmart/marmoraria/` |
| `atelie/` | Sistema de ateliê (encomendas, medidas, tecidos, fotos na nuvem) — `/atelies/{bid}` | `/hrsmart/atelie/` |
| `fotos/` | Fotos na nuvem, para qualquer negócio (gerado de `atelie/` por `ferramentas/gerar-fotos-app.py`) — `/atelies/{bid}` com `geral` | `/hrsmart/fotos/` |
| `poeira/` | Jogo Sertão Bruto Rally (gerado por `ferramentas/gerar-poeira.py`; não editar à mão) | `/hrsmart/poeira/` |
| `pista/` | Jogo Pista Quente, tiro prático (rodar `ferramentas/gerar-pista.py` depois de mexer) | `/hrsmart/pista/` |
| `fotos-worker/` | Cloudflare Worker + R2 das fotos do ateliê | a publicar |
| `desktop-barbearia/` | Programa do Windows (Electron) gerado pelo GitHub Actions | release `barbearia-v1.1.0` |
| `avisos-worker/` | Cloudflare Worker de notificações push (`hrsmart-avisos`) | workers.dev |
| `site/` | Site público da HR Smart com os botões de teste (?demo) de cada sistema | `/hrsmart/site/` |
| `index.html` (raiz) | App "Meus Gastos" do Hangel. **Não mexer.** | `/hrsmart/` |

## Regras pra não quebrar nada

1. **O sistema novo vai na pasta dele**, por exemplo `mercadinho/`. Não altere `barbearia/` nem a raiz.
2. **No `painel/`, mexa o mínimo** e só nos pontos listados abaixo. Outro Claude também mexe no painel e na barbearia.
3. Sempre `git pull --rebase` antes de commitar e antes de dar push.
4. **Nunca sobrescreva `barbearia/firebase-config.js`**. É a configuração real; a cópia local pode ser a de demonstração.
5. **Regras do Firestore** ficam em `barbearia/firestore.rules` e valem pro projeto inteiro. Pra adicionar coleções do mercadinho, **acrescente** um bloco `match` novo e não reescreva os que já existem. Elas são publicadas à mão no Console do Firebase (Firestore → Regras → Publicar), pela conta `giliardhangel18@gmail.com`.
6. Vanilla JS (ES modules), sem build. PWA com `sw.js` e `manifest.json` próprios. Cache por `?v=N` nos imports; ao mudar, suba o N e o nome do CACHE no `sw.js`.
7. Visual: tema escuro, telas fáceis pra quem não é de tecnologia. Cada tela deve ter um quadro curto explicando pra que serve (veja `AJUDA` e `comAjuda()` em `barbearia/js/app.js`).

## Firebase (o mesmo projeto pra tudo)

- Projeto: `hr-smart-barbearia`, Auth com Google e Firestore.
- Use o mesmo `firebase-config.js` (copie o de `barbearia/` pra `mercadinho/` sem alterar).
- Cada empresa cliente tem um **código** (`bid`, ex.: `mercadinho-do-ze`).
- `/acessos/{email}` diz em qual empresa e com qual papel cada Gmail entra: `{ bid, papel: 'dono' | 'atendente' | ..., nome }`. Um Gmail só pertence a uma empresa.
- Os dados de cada empresa ficam embaixo de um documento da empresa. A barbearia usa `/barbearias/{bid}/...`; o mercadinho deve usar uma coleção própria, como `/mercadinhos/{bid}/...`.

## Como o painel controla os sistemas (pontos de integração)

1. **Cliente** (`/hrsm_clientes`): no formulário de cliente, o campo `sistema` vem da lista `SISTEMAS` em `painel/js/painel.js`. Inclua `'Mercadinho'` nessa lista.
2. **Mensalidade e bloqueio** (`/licencas/{bid}`): o painel grava aqui (função `sincLicenca`) o status da mensalidade e `bloqueado: true/false`. O sistema do mercadinho deve **ler** `/licencas/{bid}`:
   - se `bloqueado`, mostrar a tela de sistema suspenso;
   - se tiver mensalidade aberta (`lembrete: true`), mostrar o aviso com o Pix só pro dono, com o botão "Já paguei", que grava `informado`, `informadoEm` e `informadoPor`.

   Copie o comportamento de `bannerLic` e `telaSuspensa` em `barbearia/js/app.js`.
3. **Link de acesso (convite)** (`/convites/{codigo}`): o painel gera o link que o dono abre pra criar a empresa. Hoje a aba Apps e o configurador (`pintaConf`, `criarLink`) são feitos pra barbearia. Pro mercadinho:
   - acrescente um campo `tipo: 'mercadinho'` no convite e um configurador próprio (nome, logo, Gmail do dono, equipe e o que o mercadinho precisar);
   - no `mercadinho/`, a tela de criar empresa só aceita convite válido e não usado, com o `bid` e o e-mail certos (veja `telaCriar` e `criarBarbearia` na barbearia e o bloco `match /convites` nas regras);
   - na aba Apps do painel, liste os mercadinhos no ar ao lado das barbearias.
4. **Equipe**: o dono gera um código de 15 minutos pra cada funcionário (`/entradas/{codigo}`). Veja `ACT.gerarEntrada` e `telaEntrada` na barbearia. Dá pra reaproveitar a mesma coleção, com o `bid` do mercadinho.
5. **Notificações**: o worker `hrsmart-avisos` manda push. Rotas `/inscrever` e `/avisar`, com `{ para: 'donos' | idDoFuncionario, titulo, texto, url }`. Ele valida o usuário lendo `/acessos/{email}`.

## Publicar

```bash
git pull --rebase
git add mercadinho painel barbearia/firestore.rules   # só o que mudou
git commit -m "..."
git push
```

O GitHub Pages publica sozinho em 1 ou 2 minutos.

**Preço:** pôr o sistema novo na tabela de `docs/PADRAO-ORCAMENTO-HR.md` e em `SUG` (`painel/js/painel.js`); `testes/orcamento.py` confere.
