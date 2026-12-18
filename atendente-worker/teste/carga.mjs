// Teste de carga e de falhas da atendente — roda o worker de verdade no Node, com um banco igual ao D1
// e uma Meta/Gemini/Groq de mentira que caem quando o roteiro manda.
// Uso: node --no-warnings teste/carga.mjs [clientesPorLoja=250]
// Tudo acelerado: 1 "minuto" do vigia = 2 s.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac, randomBytes } from 'node:crypto';
import http from 'node:http';
import worker from '../worker.js';

const N = Number(process.argv[2]) || 250;
const DUR = 40000; // chegada das mensagens espalhada em 40 s
const t0 = Date.now(); const rel = () => Date.now() - t0;
const sorte = (() => { let s = 12345; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; })();

// ── Banco (igual ao D1: prepare/bind/run/first/all, com um atraso pequeno como na nuvem) ──
const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
const atraso = () => new Promise(r => setTimeout(r, 1 + Math.floor(sorte() * 6)));
function D1(morto) {
  return { prepare(sql) { let a = []; const st = {
    bind(...x) { a = x; return st; },
    async run() { await atraso(); if (morto && morto()) throw new Error('worker morreu'); const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; },
    async first() { await atraso(); if (morto && morto()) throw new Error('worker morreu'); return db.prepare(sql).get(...a) ?? null; },
    async all() { await atraso(); if (morto && morto()) throw new Error('worker morreu'); return { results: db.prepare(sql).all(...a) }; },
  }; return st; } };
}

// ── Meta, Gemini, Groq e alerta de mentira ──
const enviados = [], alertas = [];
const fase = () => { const t = rel(); return t < 12000 ? 'normal' : t < 24000 ? 'gemini_lento' : t < 32000 ? 'ias_fora' : t < 40000 ? 'meta_instavel' : 'normal'; };
const lerCorpo = req => new Promise(r => { let b = ''; req.on('data', c => b += c); req.on('end', () => r(b)); });
const srv = http.createServer(async (req, res) => {
  const b = await lerCorpo(req); const f = fase();
  const resp = (s, o) => { res.writeHead(s, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
  if (req.url.includes('/messages')) {
    const t = rel();
    if (f === 'meta_instavel' && (t > 34000 && t < 37000 || sorte() < 0.3)) return resp(500, { error: 'instavel' });
    const d = JSON.parse(b); const phone = req.url.split('/')[2];
    enviados.push({ phone, to: d.to, body: d.text.body, t: Date.now() });
    return resp(200, { messages: [{ id: 'out' + enviados.length }] });
  }
  if (req.url.includes('generateContent')) {
    if (f === 'gemini_lento') { await new Promise(r => setTimeout(r, 3000)); }
    if (f === 'ias_fora') return resp(500, { error: 'fora' });
    const d = JSON.parse(b); const nome = /lanchonete (.+?), respondendo/.exec(d.systemInstruction.parts[0].text)[1];
    await new Promise(r => setTimeout(r, 150 + sorte() * 400));
    return resp(200, { candidates: [{ content: { parts: [{ text: `Oi! Aqui é do ${nome}. Pode pedir pelo cardápio.` }] } }] });
  }
  if (req.url.includes('chat/completions')) {
    if (f === 'ias_fora') return resp(503, { error: 'fora' });
    const d = JSON.parse(b); const nome = /lanchonete (.+?), respondendo/.exec(d.messages[0].content)[1];
    await new Promise(r => setTimeout(r, 100 + sorte() * 300));
    return resp(200, { choices: [{ message: { content: `Olá, ${nome} aqui (reserva).` } }] });
  }
  if (req.url.includes('/alerta')) { alertas.push({ t: rel(), ...JSON.parse(b) }); return resp(200, { ok: true }); }
  resp(404, {});
});
await new Promise(r => srv.listen(0, r));
const BASE = 'http://127.0.0.1:' + srv.address().port;

const env0 = {
  APP_SECRET: 'segredo-teste', VERIFY_TOKEN: 'v', ADMIN_TOKEN: 'adm', CHAVE_TOKENS: randomBytes(32).toString('base64'),
  GEMINI_KEY: 'g', GROQ_KEY: 'q', GEMINI_URL: BASE, GROQ_URL: BASE, GRAPH_URL: BASE, ALERTA_URL: BASE + '/alerta',
  AGRUPAR_MS: '300', IA_TEMPO_MS: '800', TRAVA_MS: '4000', VIGIA_NOVA_MS: '1500', ENVIO_ESPERA_MS: '60', ENVIO_TEMPO_MS: '2000',
  ALERTA_ESPERA_MS: '6000', ALERTA_INTERVALO_MS: '5000', MAX_TENTATIVAS: '30',
};
const env = { ...env0, DB: D1() };
const ctxBase = () => { const l = []; return { l, waitUntil: p => l.push(p) }; };
const todos = [];

// ── Cadastra as duas lanchonetes ──
const LOJAS = [{ id: 'mcpasteis', phone_id: '1000000001', nome: 'MC Pastéis' }, { id: 'kombinado', phone_id: '1000000002', nome: 'Kombinado' }];
for (const l of LOJAS) {
  const r = await worker.fetch(new Request('http://x/admin/loja', { method: 'POST', headers: { Authorization: 'Bearer adm' },
    body: JSON.stringify({ ...l, cardapio_url: `https://hrsmart.app.br/p/${l.id}`, token: 'tok-' + l.id, cardapio: 'Pastel de carne R$ 10', horario: {} }) }), env, ctxBase());
  if (r.status !== 200) throw new Error('cadastro ' + r.status + ' ' + await r.text());
}

// ── Webhook assinado como a Meta ──
let seq = 0;
async function mandarWebhook(payload, opts = {}) {
  const body = JSON.stringify(payload);
  const sig = 'sha256=' + createHmac('sha256', env0.APP_SECRET).update(body).digest('hex');
  let dead = false; const e = opts.morre ? { ...env0, DB: D1(() => dead) } : env;
  const c = ctxBase();
  const r = await worker.fetch(new Request('http://x/webhook', { method: 'POST', body, headers: { 'x-hub-signature-256': sig } }), e, c);
  if (opts.morre) { setTimeout(() => { dead = true; }, 120); } // o Worker "morre" logo depois de responder à Meta
  todos.push(...c.l.map(p => p.catch(() => null)));
  return r.status;
}
const msgPayload = (loja, from, texto) => ({ object: 'whatsapp_business_account', entry: [{ changes: [{ field: 'messages', value: { metadata: { phone_number_id: loja.phone_id }, messages: [{ id: 'wamid.' + (++seq) + '.' + randomBytes(3).toString('hex'), from, type: 'text', text: { body: texto } }] } }] }] });
const ecoPayload = (loja, to) => ({ object: 'whatsapp_business_account', entry: [{ changes: [{ field: 'smb_message_echoes', value: { metadata: { phone_number_id: loja.phone_id }, message_echoes: [{ id: 'eco' + (++seq), to, type: 'text', text: { body: 'oi, aqui é o dono' } }] } }] }] });

// ── Roteiro: N clientes por loja, 1 a 3 mensagens cada; 20% de reenvio da Meta; 5% de Worker morrendo; 10 conversas com o dono ──
const ultimaDe = new Map(), clienteLoja = new Map(), dono = new Set(); let falhasWebhook = 0, webhooks = 0;
const agenda = [];
for (const l of LOJAS) for (let i = 0; i < N; i++) {
  const num = '5574' + (l.id === 'mcpasteis' ? '1' : '2') + String(i).padStart(7, '0'); clienteLoja.set(num, l);
  const ini = sorte() * DUR, q = 1 + Math.floor(sorte() * 3);
  if (i < 5) { dono.add(num); agenda.push({ t: ini - 50, f: () => mandarWebhook(ecoPayload(l, num)) }); }
  for (let k = 0; k < q; k++) {
    const t = ini + k * sorte() * 400;
    agenda.push({ t, num, f: async () => {
      const p = msgPayload(l, num, ['oi', 'quero pedir', 'quanto custa o pastel?', 'vocês entregam no centro?'][Math.floor(sorte() * 4)]);
      ultimaDe.set(num, Math.max(ultimaDe.get(num) || 0, Date.now()));
      const morre = sorte() < 0.05, rep = sorte() < 0.2;
      webhooks++; let s = await mandarWebhook(p, { morre });
      if (s !== 200) falhasWebhook++;
      if (rep) { webhooks++; s = await mandarWebhook(p); if (s !== 200) falhasWebhook++; } // Meta mandando a mesma de novo
    } });
  }
}
agenda.sort((a, b) => a.t - b.t);
const vigiaIv = setInterval(() => { const c = ctxBase(); todos.push(worker.scheduled({}, env, c).then(() => Promise.all(c.l))); }, 2000);
console.log(`Simulando ${LOJAS.length} lanchonetes x ${N} clientes (${agenda.length} eventos) em ${DUR / 1000}s…`);
for (const ev of agenda) { const w = ev.t - rel(); if (w > 0) await new Promise(r => setTimeout(r, w)); ev.f(); }

// espera esvaziar (no máximo 30 s depois da última mensagem)
const fim = Date.now() + 30000;
while (Date.now() < fim) {
  await new Promise(r => setTimeout(r, 1000));
  const p = db.prepare("SELECT COUNT(*) n FROM msgs WHERE status IN ('nova','respondendo')").get().n;
  if (!p) break;
}
clearInterval(vigiaIv); await Promise.all(todos);

// ── Conferência ──
const erros = [];
const porContato = new Map(); for (const e of enviados) { if (!porContato.has(e.to)) porContato.set(e.to, []); porContato.get(e.to).push(e); }
let semResposta = 0, respondeuDono = 0, misturou = 0, duplicadas = 0;
const esperas = [];
for (const [num, ult] of ultimaDe) {
  const l = clienteLoja.get(num), env_ = porContato.get(num) || [];
  if (dono.has(num)) { if (env_.length) respondeuDono++; continue; }
  const depois = env_.filter(e => e.t >= ult - 5); // resposta que veio depois da última mensagem
  if (!depois.length) { semResposta++; if (semResposta <= 3) erros.push('sem resposta: ' + num); }
  for (const e of env_) {
    const outra = LOJAS.find(x => x !== l);
    if (e.phone !== l.phone_id || !e.body.includes(l.nome) && !e.body.includes(l.id) || e.body.includes(outra.nome)) misturou++;
  }
}
const resp = db.prepare("SELECT contato, COUNT(*) n FROM msgs WHERE status='respondida' AND resposta IS NOT NULL GROUP BY contato").all();
const mapResp = new Map(resp.map(r => [r.contato, r.n]));
for (const [num, l] of porContato) if (l.length > (mapResp.get(num) || 0)) duplicadas += l.length - (mapResp.get(num) || 0);
for (const r of db.prepare("SELECT respondida - recebida AS ms FROM msgs WHERE status='respondida' AND resposta IS NOT NULL").all()) esperas.push(r.ms);
esperas.sort((a, b) => a - b);
const pct = p => esperas.length ? (esperas[Math.min(esperas.length - 1, Math.floor(esperas.length * p))] / 1000).toFixed(1) + ' s' : '-';
const vias = db.prepare("SELECT via, COUNT(*) n FROM msgs WHERE status='respondida' GROUP BY via").all();
const st = db.prepare('SELECT status, COUNT(*) n FROM msgs GROUP BY status').all();
const contatosAtendidos = [...ultimaDe.keys()].filter(n => !dono.has(n)).length;

console.log('\n══ RESULTADO ══');
console.log(`Mensagens de clientes: ${db.prepare('SELECT COUNT(*) n FROM msgs').get().n} (webhooks enviados: ${webhooks}, com reenvio da Meta)`);
console.log(`Clientes que precisavam de resposta: ${contatosAtendidos} · respostas enviadas: ${enviados.length}`);
console.log(`Sem resposta: ${semResposta}`);
console.log(`Resposta duplicada: ${duplicadas}`);
console.log(`Resposta com nome/número da loja errada: ${misturou}`);
console.log(`Conversas com o dono respondidas pela IA (devia ser 0): ${respondeuDono}`);
console.log(`Webhook com erro para a Meta: ${falhasWebhook}`);
console.log(`Tempo até a resposta: metade em ${pct(0.5)}, 95% em ${pct(0.95)}, pior ${pct(1)}`);
console.log('Quem respondeu:', vias.map(v => `${v.via}=${v.n}`).join(' '));
console.log('Situação das mensagens:', st.map(v => `${v.status}=${v.n}`).join(' '));
console.log(`Avisos para o Hangel: ${alertas.length}${alertas.length ? ' (ex.: "' + alertas[0].texto + '")' : ''}`);
const passou = semResposta === 0 && duplicadas === 0 && misturou === 0 && respondeuDono === 0 && falhasWebhook === 0;
console.log(passou ? '\n✅ PASSOU: ninguém sem resposta, nada repetido, nada misturado.' : '\n❌ FALHOU\n' + erros.join('\n'));
srv.close(); process.exit(passou ? 0 : 1);
