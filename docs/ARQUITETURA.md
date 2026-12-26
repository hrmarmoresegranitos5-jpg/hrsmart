# Arquitetura
- **Front**: vanilla JS (ES modules), sem build. PWA por pasta (`sw.js` + `manifest.json` próprios). Cache por `?v=N` + nome do `CACHE`.
- **Hospedagem**: GitHub Pages deste repo (publica em 1–2 min após o push). Domínio `hrsmart.app.br` via Cloudflare (`dominio-worker/`).
- **Dados**: Firebase `hr-smart-barbearia` (Auth Google + Firestore). Config em `barbearia/firebase-config.js` (copiada, nunca alterada). Regras em `barbearia/firestore.rules`.
- **Push**: Cloudflare Worker `avisos-worker/` (rotas `/inscrever`, `/avisar`).
- **Windows**: Electron em `desktop-barbearia/` e `desktop-mercadinho/`; instaladores gerados pelo GitHub Actions (`.github/workflows/*-desktop.yml`) em Releases. Abrem o sistema online.
- **IA**: Gemini grátis (modelo flash-lite mais novo, escolhido pela lista da chave). A chave fica no aparelho (`bb_ia_chave` barbearia, `mc_ia_chave` mercadinho).
- `schema.sql` + `index.html` da raiz: app pessoal "Meus Gastos" (Supabase). Não mexer.

## Mapa rápido
| Pasta | Arquivos principais |
|---|---|
| `barbearia/` | `js/app.js` (telas, `ACT.*`, `VIEWS`), `js/db.js`, `js/core.js`, `js/seed.js` (demo), `agendar.html` (agendamento online) |
| `mercadinho/` | `js/app.js` (`PG.*` = telas; `buscarEAN` = busca por código), `js/db.js`, `dono/` (app do dono), `cliente.html` |
| `pedidocerto/` | `index.html` (tudo num arquivo: `vCliente`, `vGarcom`, `vCozinha`, `vCaixa`, `vPainel`; `MARCA_*` = marca injetada), `privacidade.html`, `LEIA-ME.md` |
| `marmoraria/` | `js/app.js` (`V` telas, `A` toques, `F` formulários), `js/calc.js` (conta), `js/folha.js` (PDF), `js/catalogo.js` (página do cliente) |
| `painel/` | `js/painel.js` (`SISTEMAS`, `sincLicenca`, implantação), `js/caixa-planilhas.js` (importa .xlsx de caixa) |
Integração de sistema novo com o painel: `INTEGRAR-NOVO-SISTEMA.md`. Detalhes de cada sistema: `*/LEIA-ME.md`.

## Busca de produto por código (mercadinho)
Catálogo HR Smart (`/catalogo_ean`) → Open Food/Beauty/Products/Pet Facts → Open Library (ISBN) → Cosmos (token no aparelho) → Gemini com pesquisa Google (chave no aparelho) → cadastro manual (fica no catálogo).

## Cadastro sem trabalho (mercadinho)
Importar nota (XML da NF-e) em Produtos → `importarNFe`. Código novo vendido no caixa vira produto `a_completar` (chip "Para completar").

## Cadastro de cliente pela IA
Link curto: `painel/novos/<codigo>.json` + `hrmarmoresegranitos5-jpg.github.io/hrsmart/painel/#novo=<codigo>` (só dados públicos; apagar depois). Link longo: `python3 ferramentas/link-cadastro.py cliente.json` gera `hrmarmoresegranitos5-jpg.github.io/hrsmart/painel/#novo=...`. O Hangel abre logado, confere e toca em "Gerar link pronto". Não salvar Gmail/dados de cliente no repositório (público).
- Enquanto o domínio não estiver no ar, o painel abre em hrmarmoresegranitos5-jpg.github.io/hrsmart/painel/ (links #novo= usam esse endereço).
