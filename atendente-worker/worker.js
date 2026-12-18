// ═══════════════════════════════════════════════════════════════════════════════
// Atendente das lanchonetes — HR Smart (Pedido Certo)
// WhatsApp oficial da Meta em COEXISTÊNCIA: o dono continua usando o WhatsApp Business no celular,
// e a atendente responde pela API oficial no mesmo número. Uma atendente para várias lojas, cada uma separada.
//
// Regra de ouro: NENHUM cliente fica sem resposta e NENHUMA mensagem é respondida duas vezes.
//   1. A mensagem é gravada no banco ANTES de a Meta receber o "ok" (se o banco falhar, a Meta manda de novo).
//   2. O código da mensagem (wamid) é único: a Meta reenviar não gera resposta repetida.
//   3. Quem vai responder "pega" a mensagem no banco (trava): nunca dois respondem a mesma.
//   4. IA principal (Gemini) → reserva (Groq) → resposta fixa com o link do cardápio. Cada uma com tempo limite.
//   5. Envio para a Meta com novas tentativas; se não sair, o vigia (a cada minuto) tenta de novo.
//   6. O vigia avisa o Hangel se alguma mensagem passar de 90 s sem resposta, e a /saude mostra se o vigia parou.
//   7. Dono respondeu pelo celular → a atendente fica quieta naquela conversa por 30 min (não atropela o dono).
// Sem segredo no código: APP_SECRET, VERIFY_TOKEN, CHAVE_TOKENS, ADMIN_TOKEN, GEMINI_KEY, GROQ_KEY, ALERTA_URL/ALERTA_TOKEN.
// ═══════════════════════════════════════════════════════════════════════════════

const MIN = 60000;
const cfg = (env, k, padrao) => { const v = Number(env[k]); return Number.isFinite(v) && String(env[k] ?? '') !== '' ? v : padrao; };
const agora = () => Date.now();
const dorme = ms => new Promise(r => setTimeout(r, ms));
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    try {
      if (url.pathname === '/saude') return json(await saude(env));
      if (url.pathname.startsWith('/admin/')) return await admin(req, env, url);
      if (url.pathname === '/' || url.pathname === '/webhook') return await webhook(req, env, ctx, url);
      return json({ erro: 'rota' }, 404);
    } catch (e) {
      console.error('falha', e && e.message);
      return json({ erro: 'falha' }, 500); // 500 no webhook = a Meta tenta de novo (nada se perde)
    }
  },
  async scheduled(evento, env, ctx) { ctx.waitUntil(vigia(env)); },
};

// ── Webhook da Meta ───────────────────────────────────────────────────────────────
async function webhook(req, env, ctx, url) {
  if (req.method === 'GET') {
    const ok = url.searchParams.get('hub.mode') === 'subscribe' && env.VERIFY_TOKEN && igual(url.searchParams.get('hub.verify_token') || '', env.VERIFY_TOKEN);
    return ok ? new Response(url.searchParams.get('hub.challenge') || '') : new Response('Forbidden', { status: 403 });
  }
  if (req.method !== 'POST') return new Response('Método', { status: 405 });
  const raw = await req.text();
  if (raw.length > 512 * 1024) return new Response('grande', { status: 413 });
  if (!(await assinaturaValida(raw, req.headers.get('x-hub-signature-256'), env.APP_SECRET))) return new Response('Assinatura', { status: 401 });
  let p; try { p = JSON.parse(raw); } catch (e) { return new Response('ok'); }
  const novas = [];
  for (const en of (p.entry || [])) for (const ch of (en.changes || [])) {
    const v = ch.value || {}, phoneId = v.metadata && v.metadata.phone_number_id;
    if (!phoneId) continue;
    const loja = await lojaPorPhone(env, phoneId);
    if (!loja) { await evento(env, null, 'loja_desconhecida', String(phoneId).slice(-4)); continue; }
    // Coexistência: o dono mandou mensagem pelo app do celular → atendente fica quieta nessa conversa
    if (ch.field === 'smb_message_echoes') {
      for (const ec of (v.message_echoes || [])) if (ec.to) await pausar(env, loja.id, soDigitos(ec.to), cfg(env, 'PAUSA_DONO_MS', 30 * MIN));
      continue;
    }
    for (const m of (v.messages || [])) {
      if (!m.id || !m.from) continue;
      const tipo = String(m.type || 'text').slice(0, 20);
      const texto = tipo === 'text' ? String((m.text && m.text.body) || '')
        : tipo === 'interactive' ? String((m.interactive && ((m.interactive.button_reply && m.interactive.button_reply.title) || (m.interactive.list_reply && m.interactive.list_reply.title))) || '')
        : tipo === 'button' ? String((m.button && m.button.text) || '') : '';
      const t = agora();
      const r = await env.DB.prepare('INSERT OR IGNORE INTO msgs (wamid, loja, contato, texto, tipo, recebida, status, atualizado) VALUES (?,?,?,?,?,?,?,?)')
        .bind(String(m.id).slice(0, 200), loja.id, soDigitos(m.from), texto.slice(0, 2000), tipo, t, 'nova', t).run();
      if (r.meta && r.meta.changes === 1) novas.push(String(m.id).slice(0, 200)); // repetida da Meta: já está no banco, ignora
    }
  }
  // Já está tudo gravado: responde à Meta na hora e atende em segundo plano (o vigia cobre se isso morrer no meio)
  for (const w of novas) ctx.waitUntil(atender(env, w).catch(e => console.error('atender', e && e.message)));
  return new Response('ok');
}

// ── Atender uma mensagem ────────────────────────────────────────────────────────────
async function atender(env, wamid) {
  const t0 = agora();
  // Trava: só um responde. Pega se está "nova", ou se quem pegou antes travou há mais de 60 s.
  const trava = await env.DB.prepare("UPDATE msgs SET status='respondendo', tentativas=tentativas+1, atualizado=? WHERE wamid=? AND (status='nova' OR (status='respondendo' AND atualizado < ?))")
    .bind(t0, wamid, t0 - cfg(env, 'TRAVA_MS', 60000)).run();
  if (!trava.meta || trava.meta.changes !== 1) return 'ocupada';
  const m = await env.DB.prepare('SELECT * FROM msgs WHERE wamid=?').bind(wamid).first();
  if (!m) return 'sumiu';
  const loja = await lojaPorId(env, m.loja);
  if (!loja || !loja.ativo) { await marcar(env, wamid, 'falhou', null, 'loja_inativa'); return 'inativa'; }
  if (await pausado(env, m.loja, m.contato)) { await marcar(env, wamid, 'dono', null, 'dono'); return 'dono'; }

  // Cliente que manda várias mensagens seguidas recebe UMA resposta, a da última (que lê todas)
  await dorme(cfg(env, 'AGRUPAR_MS', 3500));
  const depois = await env.DB.prepare("SELECT wamid FROM msgs WHERE loja=? AND contato=? AND (recebida > ? OR (recebida = ? AND wamid > ?)) AND status IN ('nova','respondendo') LIMIT 1")
    .bind(m.loja, m.contato, m.recebida, m.recebida, wamid).first();
  if (depois) { await marcar(env, wamid, 'agrupada', null, null); return 'agrupada'; }

  // Proteção contra repetição/robô do outro lado: no máximo N respostas por hora por conversa
  const hora = await env.DB.prepare("SELECT COUNT(*) AS n FROM msgs WHERE loja=? AND contato=? AND status='respondida' AND respondida > ?")
    .bind(m.loja, m.contato, agora() - 60 * MIN).first();
  if (hora && hora.n >= cfg(env, 'MAX_RESP_HORA', 30)) { await marcar(env, wamid, 'respondida', null, 'limite'); return 'limite'; }

  // O que o cliente escreveu desde a última resposta (as agrupadas + esta) e um pouco da conversa antes
  const ult = await env.DB.prepare("SELECT MAX(respondida) AS t FROM msgs WHERE loja=? AND contato=? AND status='respondida'").bind(m.loja, m.contato).first();
  const desde = (ult && ult.t) || 0;
  const pend = (await env.DB.prepare("SELECT texto, tipo FROM msgs WHERE loja=? AND contato=? AND recebida > ? AND recebida <= ? AND status IN ('agrupada','respondendo') ORDER BY recebida")
    .bind(m.loja, m.contato, desde, m.recebida).all()).results || [];
  const hist = ((await env.DB.prepare("SELECT texto, resposta FROM msgs WHERE loja=? AND contato=? AND status='respondida' AND resposta IS NOT NULL ORDER BY respondida DESC LIMIT 4")
    .bind(m.loja, m.contato).all()).results || []).reverse();

  let resposta, via;
  const soMidia = pend.length > 0 && pend.every(x => x.tipo !== 'text' && !x.texto);
  const aberta = estaAberta(loja);
  if (!aberta.aberta) { resposta = textoFechada(loja, aberta.proxima); via = 'fechada'; }
  else if (soMidia) { resposta = `Oi! Por aqui eu só consigo ler mensagens escritas. Pode escrever o que precisa? Para ver o cardápio e pedir: ${loja.cardapio_url}`; via = 'fixa'; }
  else if (!(await gastarCota(env, loja))) { resposta = textoFixo(loja); via = 'fixa'; await evento(env, loja.id, 'cota_ia', ''); }
  else {
    const r = await iaComReserva(env, loja, hist, pend.map(x => x.texto).filter(Boolean).join('\n'));
    resposta = r.texto; via = r.via;
  }
  resposta = garantirLink(resposta, loja, pend.map(x => x.texto).join(' '));

  // Dono pode ter entrado na conversa enquanto a IA pensava
  if (await pausado(env, m.loja, m.contato)) { await marcar(env, wamid, 'dono', null, 'dono'); return 'dono'; }

  const enviado = await enviarWhats(env, loja, m.contato, resposta);
  if (!enviado.ok) {
    // não saiu: solta a trava para o vigia tentar de novo (até 6 vezes, depois avisa o Hangel)
    const st = m.tentativas + 1 >= cfg(env, 'MAX_TENTATIVAS', 6) ? 'falhou' : 'nova';
    await env.DB.prepare('UPDATE msgs SET status=?, atualizado=? WHERE wamid=?').bind(st, agora(), wamid).run();
    await evento(env, loja.id, 'envio_falhou', String(enviado.status || 'rede'));
    if (st === 'falhou') await alertar(env, loja.id, `Atendente da ${loja.nome}: uma mensagem não pôde ser respondida depois de várias tentativas (Meta: ${enviado.status || 'sem conexão'}).`);
    return 'reenviar';
  }
  await env.DB.prepare("UPDATE msgs SET status='respondida', resposta=?, via=?, respondida=?, atualizado=? WHERE wamid=?")
    .bind(resposta.slice(0, 2000), via, agora(), agora(), wamid).run();
  if (via !== 'gemini') await evento(env, loja.id, 'via_' + via, String(agora() - m.recebida));
  return via;
}

// ── IA: principal → reserva → fixa ─────────────────────────────────────────────────
async function iaComReserva(env, loja, hist, texto) {
  const sistema = promptLoja(loja);
  const lim = cfg(env, 'IA_TEMPO_MS', 8000);
  if (env.GEMINI_KEY) {
    const r = await comTempo(lim, sinal => gemini(env, sistema, hist, texto, sinal));
    if (r.ok && r.valor) return { texto: r.valor, via: 'gemini' };
    await evento(env, loja.id, 'gemini_falhou', r.erro || 'vazio');
  }
  if (env.GROQ_KEY) {
    const r = await comTempo(lim, sinal => groq(env, sistema, hist, texto, sinal));
    if (r.ok && r.valor) return { texto: r.valor, via: 'groq' };
    await evento(env, loja.id, 'groq_falhou', r.erro || 'vazio');
  }
  return { texto: textoFixo(loja), via: 'fixa' };
}
async function comTempo(ms, fn) {
  const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), ms);
  try { const v = await fn(ac.signal); return { ok: true, valor: limparIA(v) }; }
  catch (e) { return { ok: false, erro: ac.signal.aborted ? 'tempo' : String((e && e.message) || e).slice(0, 60) }; }
  finally { clearTimeout(tm); }
}
async function gemini(env, sistema, hist, texto, signal) {
  const base = env.GEMINI_URL || 'https://generativelanguage.googleapis.com';
  const modelo = env.GEMINI_MODELO || 'gemini-2.5-flash';
  const contents = [];
  for (const h of hist) { if (h.texto) contents.push({ role: 'user', parts: [{ text: h.texto }] }); if (h.resposta) contents.push({ role: 'model', parts: [{ text: h.resposta }] }); }
  contents.push({ role: 'user', parts: [{ text: texto || '(sem texto)' }] });
  const r = await fetch(`${base}/v1beta/models/${modelo}:generateContent`, {
    method: 'POST', signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: sistema }] }, contents, generationConfig: { temperature: 0.4, maxOutputTokens: 300, thinkingConfig: { thinkingBudget: 0 } } }),
  });
  if (!r.ok) throw new Error('http ' + r.status);
  const d = await r.json();
  return (((d.candidates || [])[0] || {}).content || { parts: [] }).parts.map(p => p.text || '').join('');
}
async function groq(env, sistema, hist, texto, signal) {
  const base = env.GROQ_URL || 'https://api.groq.com';
  const messages = [{ role: 'system', content: sistema }];
  for (const h of hist) { if (h.texto) messages.push({ role: 'user', content: h.texto }); if (h.resposta) messages.push({ role: 'assistant', content: h.resposta }); }
  messages.push({ role: 'user', content: texto || '(sem texto)' });
  const r = await fetch(`${base}/openai/v1/chat/completions`, {
    method: 'POST', signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env.GROQ_KEY },
    body: JSON.stringify({ model: env.GROQ_MODELO || 'llama-3.3-70b-versatile', messages, temperature: 0.4, max_tokens: 300 }),
  });
  if (!r.ok) throw new Error('http ' + r.status);
  const d = await r.json();
  return (((d.choices || [])[0] || {}).message || {}).content || '';
}
function limparIA(t) {
  t = String(t || '').replace(/\*\*/g, '*').trim();
  if (t.length < 2) return '';
  return t.slice(0, 900);
}
function promptLoja(l) {
  return [
    `Você é a atendente virtual da lanchonete ${l.nome}, respondendo clientes no WhatsApp.`,
    'Regras:',
    '- Respostas curtas (no máximo 3 frases), português simples e educado, sem emojis.',
    `- Para pedir, o cliente usa o link do cardápio: ${l.cardapio_url}. Sempre que o assunto for pedido, preço ou cardápio, mande esse link.`,
    '- Use SÓ as informações abaixo. Nunca invente preço, sabor, promoção, prazo de entrega ou taxa. Se não souber, diga que vai chamar alguém da loja.',
    '- Você não fecha pedido pela conversa e não confirma pagamento: o pedido e o pagamento são feitos pelo link.',
    '- Se o cliente reclamar ou pedir para falar com uma pessoa, diga que alguém da loja vai responder em seguida.',
    '', 'Cardápio:', l.cardapio || '(veja no link)', '', 'Avisos da loja:', l.extra || '(nenhum)', '', 'Horário:', textoHorario(l),
  ].join('\n');
}
function textoFixo(l) {
  return `Oi! Aqui é a atendente do ${l.nome}. Para ver o cardápio e fazer seu pedido, é só tocar aqui: ${l.cardapio_url}\nSe precisar de algo mais, alguém da loja já te responde.`;
}
function textoFechada(l, proxima) {
  return `Oi! O ${l.nome} está fechado agora${proxima ? ' e abre ' + proxima : ''}. Você já pode ver o cardápio aqui: ${l.cardapio_url}`;
}
function garantirLink(resp, loja, perguntou) {
  if (resp.includes(loja.cardapio_url)) return resp;
  if (/pedi|pedido|card[aá]pio|menu|quero|pre[çc]o|quanto|valor|lanche|pastel|hamb|entrega|delivery/i.test(perguntou)) return resp + `\nCardápio e pedido: ${loja.cardapio_url}`;
  return resp;
}

// ── Horário (America/Bahia, UTC-3, sem horário de verão) ──────────────────────────────
function relogioBahia(t = agora()) { const d = new Date(t - 3 * 3600000); return { dia: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes() }; }
const paraMin = s => { const [h, m] = String(s).split(':').map(Number); return h * 60 + (m || 0); };
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
function horarioDe(l) { try { const h = JSON.parse(l.horario || '{}'); return h && typeof h === 'object' ? h : {}; } catch (e) { return {}; } }
function estaAberta(l, t) {
  const h = horarioDe(l); if (!Object.keys(h).length) return { aberta: true }; // sem horário cadastrado: sempre atende
  const { dia, min } = relogioBahia(t);
  const faixas = d => (h[String(d)] || []).map(f => [paraMin(f[0]), paraMin(f[1])]);
  for (const [a, b] of faixas(dia)) if (b > a ? (min >= a && min < b) : (min >= a || min < b)) return { aberta: true };
  for (const [a, b] of faixas((dia + 6) % 7)) if (b < a && min < b) return { aberta: true }; // turno que passou da meia-noite
  for (let k = 0; k < 7; k++) {
    const d = (dia + k) % 7;
    const f = faixas(d).filter(([a]) => k > 0 || a > min).sort((x, y) => x[0] - y[0])[0];
    if (f) { const hh = String(Math.floor(f[0] / 60)).padStart(2, '0') + ':' + String(f[0] % 60).padStart(2, '0'); return { aberta: false, proxima: (k === 0 ? 'hoje' : k === 1 ? 'amanhã' : DIAS[d]) + ' às ' + hh }; }
  }
  return { aberta: false };
}
function textoHorario(l) {
  const h = horarioDe(l); if (!Object.keys(h).length) return '(não informado)';
  return DIAS.map((n, i) => (h[String(i)] || []).length ? n + ': ' + h[String(i)].map(f => f[0] + ' às ' + f[1]).join(', ') : null).filter(Boolean).join('; ');
}

// ── Envio pela API oficial (com novas tentativas) ──────────────────────────────────────
async function enviarWhats(env, loja, para, texto) {
  const token = await abrirToken(env, loja.token_cifrado);
  const base = env.GRAPH_URL || 'https://graph.facebook.com';
  const body = JSON.stringify({ messaging_product: 'whatsapp', recipient_type: 'individual', to: para, type: 'text', text: { body: texto, preview_url: true } });
  let status = 0;
  for (let i = 0; i < 3; i++) {
    const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), cfg(env, 'ENVIO_TEMPO_MS', 10000));
    try {
      const r = await fetch(`${base}/${env.GRAPH_VERSAO || 'v23.0'}/${loja.phone_id}/messages`, { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body });
      status = r.status;
      if (r.ok) return { ok: true };
      if (r.status < 500 && r.status !== 429) return { ok: false, status }; // erro de dados/permissão: tentar de novo não resolve agora
    } catch (e) { status = 0; } finally { clearTimeout(tm); }
    await dorme(cfg(env, 'ENVIO_ESPERA_MS', 700) * (i + 1));
  }
  return { ok: false, status };
}

// ── Vigia (Cron a cada minuto) ─────────────────────────────────────────────────────
async function vigia(env) {
  const t = agora();
  await env.DB.prepare("INSERT INTO contadores (chave, n, ate) VALUES ('vigia', ?, ?) ON CONFLICT(chave) DO UPDATE SET n=excluded.n, ate=excluded.ate").bind(t, t + 10 * 365 * 86400000).run();
  // 1) retoma o que ficou para trás (Worker interrompido, Meta fora do ar, IA lenta)
  const pend = (await env.DB.prepare("SELECT wamid FROM msgs WHERE (status='nova' AND atualizado < ?) OR (status='respondendo' AND atualizado < ?) ORDER BY recebida LIMIT 60")
    .bind(t - cfg(env, 'VIGIA_NOVA_MS', 15000), t - cfg(env, 'TRAVA_MS', 60000)).all()).results || [];
  for (let i = 0; i < pend.length; i += 10) await Promise.all(pend.slice(i, i + 10).map(p => atender(env, p.wamid).catch(() => null)));
  // 2) avisa o Hangel se alguma loja tem cliente esperando demais
  const atras = (await env.DB.prepare("SELECT loja, COUNT(*) AS n, MIN(recebida) AS mais FROM msgs WHERE status IN ('nova','respondendo') AND recebida < ? GROUP BY loja")
    .bind(agora() - cfg(env, 'ALERTA_ESPERA_MS', 90000)).all()).results || [];
  for (const a of atras) {
    const l = await lojaPorId(env, a.loja);
    await alertar(env, a.loja, `Atendente da ${(l && l.nome) || a.loja}: ${a.n} cliente(s) esperando resposta há mais de ${Math.round((agora() - a.mais) / 60000) || 1} min. Estou tentando de novo sozinha.`);
  }
  // 3) limpeza LGPD: texto de conversa fica 30 dias; registros 60 dias
  await env.DB.prepare('DELETE FROM msgs WHERE recebida < ?').bind(t - 30 * 86400000).run();
  await env.DB.prepare('DELETE FROM eventos WHERE em < ?').bind(t - 60 * 86400000).run();
  await env.DB.prepare('DELETE FROM contadores WHERE ate < ?').bind(t).run();
  return { retomadas: pend.length, atrasadas: atras.length };
}
async function alertar(env, loja, texto) {
  // um aviso por loja a cada 15 min, para não encher o WhatsApp do Hangel
  const k = 'alerta:' + (loja || '-');
  const r = await env.DB.prepare('INSERT INTO contadores (chave, n, ate) VALUES (?, 1, ?) ON CONFLICT(chave) DO NOTHING').bind(k, agora() + cfg(env, 'ALERTA_INTERVALO_MS', 15 * MIN)).run();
  if (!r.meta || r.meta.changes !== 1) return false;
  await evento(env, loja, 'alerta', texto.slice(0, 200));
  if (!env.ALERTA_URL) return true;
  try {
    await fetch(env.ALERTA_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (env.ALERTA_TOKEN || '') }, body: JSON.stringify({ origem: 'atendente', loja, texto }) });
  } catch (e) { /* o vigia tenta de novo na próxima volta */ }
  return true;
}
async function saude(env) {
  const t = agora();
  const v = await env.DB.prepare("SELECT n FROM contadores WHERE chave='vigia'").first();
  const p = await env.DB.prepare("SELECT COUNT(*) AS n, MIN(recebida) AS mais FROM msgs WHERE status IN ('nova','respondendo')").first();
  const vigiaSeg = v ? Math.round((t - v.n) / 1000) : null;
  const esperaSeg = p && p.mais ? Math.round((t - p.mais) / 1000) : 0;
  return { ok: vigiaSeg !== null && vigiaSeg < 180 && esperaSeg < 120, vigia_ha_seg: vigiaSeg, esperando: (p && p.n) || 0, maior_espera_seg: esperaSeg };
}

// ── Administração (só com ADMIN_TOKEN): cadastrar loja e relatório ───────────────────────
async function admin(req, env, url) {
  const tk = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!env.ADMIN_TOKEN || !igual(tk, env.ADMIN_TOKEN)) return json({ erro: 'acesso' }, 401);
  if (url.pathname === '/admin/loja' && req.method === 'POST') {
    const d = await req.json().catch(() => null);
    if (!d || !/^[a-z0-9-]{2,30}$/.test(d.id || '') || !/^\d{5,30}$/.test(String(d.phone_id || '')) || !d.nome || !/^https:\/\//.test(d.cardapio_url || '')) return json({ erro: 'dados' }, 400);
    const atual = await lojaPorId(env, d.id);
    const tokenCif = d.token ? await fecharToken(env, String(d.token)) : atual && atual.token_cifrado;
    if (!tokenCif) return json({ erro: 'token' }, 400);
    await env.DB.prepare(`INSERT INTO lojas (id, phone_id, nome, cardapio_url, cardapio, horario, extra, token_cifrado, cota_ia_dia, ativo, criado) VALUES (?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET phone_id=excluded.phone_id, nome=excluded.nome, cardapio_url=excluded.cardapio_url, cardapio=excluded.cardapio, horario=excluded.horario,
      extra=excluded.extra, token_cifrado=excluded.token_cifrado, cota_ia_dia=excluded.cota_ia_dia, ativo=excluded.ativo`)
      .bind(d.id, String(d.phone_id), String(d.nome).slice(0, 60), d.cardapio_url, String(d.cardapio || '').slice(0, 6000), JSON.stringify(d.horario || {}), String(d.extra || '').slice(0, 2000),
        tokenCif, Math.max(50, Number(d.cota_ia_dia) || 1500), d.ativo === false ? 0 : 1, agora()).run();
    cacheLojas.clear();
    return json({ ok: true });
  }
  if (url.pathname === '/admin/relatorio') {
    const desde = agora() - Math.min(30, Math.max(1, Number(url.searchParams.get('dias')) || 1)) * 86400000;
    const por = (await env.DB.prepare("SELECT loja, status, via, COUNT(*) AS n, AVG(respondida - recebida) AS media_ms, MAX(respondida - recebida) AS max_ms FROM msgs WHERE recebida > ? GROUP BY loja, status, via").bind(desde).all()).results;
    const ev = (await env.DB.prepare('SELECT loja, tipo, COUNT(*) AS n FROM eventos WHERE em > ? GROUP BY loja, tipo').bind(desde).all()).results;
    return json({ ok: true, mensagens: por, eventos: ev, saude: await saude(env) });
  }
  if (url.pathname === '/admin/vigia' && req.method === 'POST') return json(await vigia(env));
  return json({ erro: 'rota' }, 404);
}

// ── Lojas (com cache curto na memória do Worker) ────────────────────────────────────────
const cacheLojas = new Map();
async function lojaPorPhone(env, phoneId) {
  const k = 'p:' + phoneId, c = cacheLojas.get(k);
  if (c && c.ate > agora()) return c.v;
  const v = await env.DB.prepare('SELECT * FROM lojas WHERE phone_id=? AND ativo=1').bind(String(phoneId)).first();
  cacheLojas.set(k, { v, ate: agora() + 60000 });
  return v;
}
async function lojaPorId(env, id) {
  const k = 'i:' + id, c = cacheLojas.get(k);
  if (c && c.ate > agora()) return c.v;
  const v = await env.DB.prepare('SELECT * FROM lojas WHERE id=?').bind(id).first();
  cacheLojas.set(k, { v, ate: agora() + 60000 });
  return v;
}

// ── Utilidades ─────────────────────────────────────────────────────────────────────
async function pausar(env, loja, contato, ms) {
  await env.DB.prepare('INSERT INTO contatos (loja, contato, pausa_ate) VALUES (?,?,?) ON CONFLICT(loja, contato) DO UPDATE SET pausa_ate=excluded.pausa_ate').bind(loja, contato, agora() + ms).run();
}
async function pausado(env, loja, contato) {
  const r = await env.DB.prepare('SELECT pausa_ate FROM contatos WHERE loja=? AND contato=?').bind(loja, contato).first();
  return !!(r && r.pausa_ate > agora());
}
async function marcar(env, wamid, status, resposta, via) {
  await env.DB.prepare('UPDATE msgs SET status=?, resposta=?, via=?, atualizado=? WHERE wamid=?').bind(status, resposta, via, agora(), wamid).run();
}
async function gastarCota(env, loja) {
  const k = 'cota:' + loja.id + ':' + new Date(agora() - 3 * 3600000).toISOString().slice(0, 10);
  await env.DB.prepare('INSERT INTO contadores (chave, n, ate) VALUES (?, 1, ?) ON CONFLICT(chave) DO UPDATE SET n = n + 1').bind(k, agora() + 2 * 86400000).run();
  const r = await env.DB.prepare('SELECT n FROM contadores WHERE chave=?').bind(k).first();
  return !r || r.n <= (loja.cota_ia_dia || 1500);
}
async function evento(env, loja, tipo, info) {
  try { await env.DB.prepare('INSERT INTO eventos (loja, tipo, info, em) VALUES (?,?,?,?)').bind(loja, tipo, String(info || '').slice(0, 200), agora()).run(); } catch (e) {}
}
const soDigitos = s => String(s || '').replace(/\D/g, '').slice(0, 20);
function igual(a, b) {
  a = String(a); b = String(b); if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0;
}
async function assinaturaValida(raw, header, secret) {
  if (!header || !secret) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(raw));
  return igual('sha256=' + [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join(''), header);
}
// Token da Meta de cada loja guardado cifrado (AES-GCM); a chave fica só no segredo CHAVE_TOKENS
const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u)));
const deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function chaveTokens(env) { return crypto.subtle.importKey('raw', deB64(env.CHAVE_TOKENS || ''), 'AES-GCM', false, ['encrypt', 'decrypt']); }
async function fecharToken(env, token) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await chaveTokens(env), new TextEncoder().encode(token));
  return b64(iv) + ':' + b64(ct);
}
const cacheTokens = new Map();
async function abrirToken(env, cif) {
  if (cacheTokens.has(cif)) return cacheTokens.get(cif);
  const [iv, ct] = String(cif).split(':');
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(iv) }, await chaveTokens(env), deB64(ct));
  const t = new TextDecoder().decode(pt); cacheTokens.set(cif, t); return t;
}

export const _teste = { atender, vigia, estaAberta, garantirLink, fecharToken };
