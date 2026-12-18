-- Atendente das lanchonetes (HR Smart) — banco D1 "atendente"
-- Rodar uma vez: wrangler d1 execute atendente --remote --file=atendente-worker/schema.sql

-- Cada lanchonete é separada: tudo é filtrado por "loja".
CREATE TABLE IF NOT EXISTS lojas (
  id            TEXT PRIMARY KEY,           -- ex.: mcpasteis
  phone_id      TEXT NOT NULL UNIQUE,       -- phone_number_id da Meta (coexistência)
  nome          TEXT NOT NULL,
  cardapio_url  TEXT NOT NULL,              -- link do cardápio/pedido (Pedido Certo)
  cardapio      TEXT NOT NULL DEFAULT '',   -- resumo do cardápio para a IA (produtos e preços)
  horario       TEXT NOT NULL DEFAULT '{}', -- {"0":[["18:00","23:30"]],"5":[...]}  0=domingo
  extra         TEXT NOT NULL DEFAULT '',   -- avisos da loja (taxa de entrega, bairros, Pix...)
  token_cifrado TEXT NOT NULL,              -- token da Meta, cifrado com AES-GCM (chave em CHAVE_TOKENS)
  cota_ia_dia   INTEGER NOT NULL DEFAULT 1500,
  ativo         INTEGER NOT NULL DEFAULT 1,
  criado        INTEGER NOT NULL
);

-- Cada mensagem recebida (wamid único = a Meta reenviar não gera resposta repetida)
CREATE TABLE IF NOT EXISTS msgs (
  wamid       TEXT PRIMARY KEY,
  loja        TEXT NOT NULL,
  contato     TEXT NOT NULL,
  texto       TEXT NOT NULL DEFAULT '',
  tipo        TEXT NOT NULL DEFAULT 'text',
  recebida    INTEGER NOT NULL,
  status      TEXT NOT NULL DEFAULT 'nova',  -- nova | respondendo | respondida | agrupada | dono | falhou
  tentativas  INTEGER NOT NULL DEFAULT 0,
  atualizado  INTEGER NOT NULL,
  resposta    TEXT,
  via         TEXT,                           -- gemini | groq | fixa | fechada | limite
  respondida  INTEGER
);
CREATE INDEX IF NOT EXISTS msgs_pend ON msgs (status, atualizado);
CREATE INDEX IF NOT EXISTS msgs_conv ON msgs (loja, contato, recebida);

-- Pausa por conversa: quando o dono responde pelo celular (coexistência), a atendente fica quieta naquela conversa
CREATE TABLE IF NOT EXISTS contatos (
  loja      TEXT NOT NULL,
  contato   TEXT NOT NULL,
  pausa_ate INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (loja, contato)
);

-- Contadores (cota de IA por loja/dia, avisos já mandados) — sem dados pessoais
CREATE TABLE IF NOT EXISTS contadores (
  chave TEXT PRIMARY KEY,
  n     INTEGER NOT NULL DEFAULT 0,
  ate   INTEGER NOT NULL
);

-- Registro do que aconteceu (para o vigia e o relatório), sem texto de cliente
CREATE TABLE IF NOT EXISTS eventos (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  loja  TEXT,
  tipo  TEXT NOT NULL,
  info  TEXT,
  em    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS eventos_em ON eventos (em);
