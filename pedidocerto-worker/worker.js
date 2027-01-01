// Pedido Certo pela internet. Cada loja = um Durable Object com banco próprio (SQLite).
//   /<loja>/            cardápio do cliente          /<loja>/m/<código>   QR da mesa
//   /<loja>/equipe/<chave>  liga um aparelho da equipe    /admin/...       só a HR Smart (ADMIN_TOKEN)
import { DurableObject } from 'cloudflare:workers';
import mesclar from '../desktop-pedidocerto/mesclar.js';
import nuvem from '../pedidocerto/nuvem.js';
import painelAdmin from './painel-admin.html';
import { NM, novaChave, valeInscricao, mandar, novidades, chama, libera, AT, onde } from './avisos.js';
import { CONFIG, chavesGoogle, conferirToken } from './login.js';
import { adminHR, limpaDados, apelido, RESERVADO } from './painel-hr.js';
import { MARCAS } from './marcas.js';
import { mp, cobranca, vale as valePix, alvo, lanca, VALE } from './pix.js';
import { ajusta, chama as chamaEnsaio, movimento, confere, resultado, vista } from './hr.js';
import { semDono, emMovimento, comecaEnsaio, voltaEnsaio, aplicaCliente, pedidosNovos, protege, separaVelhos, achaCupom, numeroLivre } from './regras.js';
import { Diario, Indice, NADA, baseDe, parteEquipe, partePublica, parteCliente, ecoCliente, afetados, visaoRapida, comEco } from './envio.js';
const { merge3 } = mesclar, { dif, vazio, comCh, ch, obj, juntaDif, baseDaVolta } = nuvem;
const RAJADA = 150, PUBLICO = 3000, CHEIA = 500;   // ms entre avisos; ms entre avisos do que é igual para todos quando há mais de CHEIA clientes ligados

const SEG = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY', 'Strict-Transport-Security': 'max-age=31536000' };
const J = (d, s = 200, h = {}) => new Response(JSON.stringify(d), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...SEG, ...h } });
const HTML = (t, corpo, s = 200, h = {}) => new Response(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="color-scheme" content="light dark"><title>${t}</title><style>body{font:17px/1.5 system-ui,sans-serif;max-width:420px;margin:0 auto;padding:48px 20px;background:#fff;color:#111}h1{font-size:26px;line-height:1.2;margin:0 0 8px}p{color:#555;margin:0 0 20px}label{display:block;font-weight:600;margin-bottom:6px}input,button{box-sizing:border-box;width:100%;min-height:52px;font:inherit;border-radius:14px;padding:0 16px}input{border:1px solid #bbb;background:#fff;color:#111;margin-bottom:14px}button{border:0;background:#111;color:#fff;font-weight:650}@media(prefers-color-scheme:dark){body{background:#121212;color:#f2f2f2}p{color:#aaa}input{background:#1b1b1b;color:#f2f2f2;border-color:#555}button{background:#f2f2f2;color:#111}}</style>${corpo}</html>`, { status: s, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...SEG, ...h } });
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const sorteia = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
const resumo = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
const cookies = r => Object.fromEntries((r.headers.get('Cookie') || '').split(';').map(x => { const i = x.indexOf('='); return [x.slice(0, i).trim(), x.slice(i + 1).trim()]; }));
const SLUG = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;
class Grande extends Error { }
const FIXO = /^\?v=[0-9a-f]{10}$/, GUARDA = 'public, max-age=31536000, immutable';   // o ?v= é o resumo do conteúdo (montar.js): mudou a peça, muda o endereço. O celular não pergunta de novo
async function corpo(req, max) {
  if (Number(req.headers.get('Content-Length')) > max) throw new Grande();
  const l = req.body && req.body.getReader(); if (!l) return {}; const p = []; let n = 0;
  for (; ;) { const { done, value } = await l.read(); if (done) break; n += value.length; if (n > max) { l.cancel(); throw new Grande(); } p.push(value); }
  const b = new Uint8Array(n); let o = 0; for (const x of p) { b.set(x, o); o += x.length; } return JSON.parse(new TextDecoder().decode(b) || '{}');
}

const TERMOS = '2026-12-27';   // a mesma de kit/termos/termos.js e da data em site/termos.html (teste/termos.py confere)
const VERSAO = 121;   // a mesma do sw.js (montar.js confere)
/* ---------- vigia: erro no servidor vai para o painel da HR Smart (hrsmart-avisos, em outra conta). Só tipo, lugar e loja: nada de cliente, valor ou texto ---------- */
const jaFoi = new Map();
function contaErro(env, ctx, e, loja) {
  const n = String(e && e.name || 'Error').replace(/[^A-Za-z]/g, '').slice(0, 40), x = String(e && e.stack || '').match(/at (?:async )?([\w$.]+) .*?:(\d+):(\d+)/) || [], k = n + x[1] + x[2] + loja, t = Date.now(); if (t - (jaFoi.get(k) || 0) < 6 * 36e5) return; if (jaFoi.size > 200) jaFoi.clear(); jaFoi.set(k, t);
  const m = String(e && e.message || '').match(/^(Cannot (?:read|set) propert(?:y|ies) of (?:null|undefined) \((?:reading|setting) '[\w$]{1,40}'\)|[\w$.]{1,60} is not (?:a function|defined|iterable))/) || (/exceeded|limit|too many|overloaded/i.test(e && e.message || '') ? ['', 'Limite da conta ou servidor cheio'] : ['', 'texto oculto']);
  ctx.waitUntil(fetch((env.AVISOS_URL || 'https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev') + '/erro', { method: 'POST', headers: { 'Content-Type': 'text/plain', Origin: 'https://hrsmart.app.br' }, body: JSON.stringify({ a: 'pedidocerto', n: n.length > 2 && /^[A-Z]/.test(n) ? n : 'Error', m: m[1], f: 'servidor/worker.js', fn: (x[1] || '').slice(0, 40), l: +x[2] || 0, c: +x[3] || 0, p: '', v: VERSAO, d: '', j: loja }) }).catch(() => { }));
}
// o vigia pergunta aqui de meia em meia hora: o banco lê e grava? quanto do limite do dia já foi? Só somas, sem nome de loja
let saudeV = null, saudeEm = 0;
async function saude(env) {
  if (saudeV && Date.now() - saudeEm < 6e4) return J(saudeV);
  const livro = env.LOJA.get(env.LOJA.idFromName('_livro')), l = Object.keys(await livro.pulso()).slice(0, 200), u = await Promise.all(l.map(s => env.LOJA.get(env.LOJA.idFromName(s)).uso().catch(() => null))), so = k => u.reduce((a, x) => a + (x ? x[k] : 0), 0), falhas = u.filter(x => !x).length;
  saudeV = { ok: !falhas, v: VERSAO, lojas: l.length, falhas, gravacoes: so('g'), pedidosRede: so('r') + so('p') * 30, limite: 100000 }; saudeEm = Date.now(); return J(saudeV, falhas ? 503 : 200);
}

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url), [, loja = '', ...resto] = u.pathname.split('/'), sub = resto.join('/');
    try {
      if (loja === '_tem') { const s = resto[0] || ''; return J({ tem: SLUG.test(s) && !RESERVADO.has(s) && await env.LOJA.get(env.LOJA.idFromName(s)).tem() }); }   // o domínio pergunta se o endereço é de uma loja
      if (loja === 'admin' && resto[0] === 'painel') return await doPainel(req, env, u);
      if (loja === 'admin') return await admin(req, env, u, resto);
      if (!loja) return HTML('Pedido Certo', '<h1>Pedido Certo</h1><p>Abra pelo link ou pelo QR da loja.</p>');
      if (loja === 'kit' && ['GET', 'HEAD'].includes(req.method)) { const r = await env.TELAS.fetch(req), h = new Headers(r.headers); for (const k in SEG) h.set(k, SEG[k]); if (r.ok && (FIXO.test(u.search) || /\.woff2$/.test(u.pathname))) h.set('Cache-Control', GUARDA); return new Response(r.body, { status: r.status, headers: h }); }
      if (!SLUG.test(loja) || RESERVADO.has(loja)) return HTML('Não encontrado', '<h1>Página não encontrada</h1><p>Confira o link da loja.</p>', 404);
      if (!u.pathname.slice(1).includes('/')) return Response.redirect(`${u.origin}/${loja}/${u.search}`, 302);
      if (sub === '_saude') return await saude(env);   // pelo mesmo caminho do cliente: domínio, servidor e banco
      const dinamico = sub === '' || sub === 'index.html' || sub === 'manifest.json' || sub === 'dono' || /^(api|mimg|m|equipe)\//.test(sub);
      if (!dinamico) {
        if (sub.startsWith('lojas/') && !/^lojas\/[a-z0-9-]+\.(jpg|png)$/.test(sub)) return new Response('', { headers: { 'Content-Type': 'text/javascript', ...SEG } }); // marcas da demonstração não existem aqui
        if (sub === 'sw.js') return new Response('', { status: 404 }); // a página muda por loja: nada de cópia guardada no aparelho
        const r = await env.TELAS.fetch(new Request(`${u.origin}/${sub}${u.search}`, { headers: req.headers })), h = new Headers(r.headers);
        for (const k in SEG) h.set(k, SEG[k]); if (r.ok && /^(fotos|icons|lojas)\//.test(sub)) h.set('Cache-Control', 'public, max-age=604800'); if (r.ok && FIXO.test(u.search)) h.set('Cache-Control', GUARDA);
        return new Response(r.body, { status: r.status, headers: h });
      }
      if (!['GET', 'HEAD'].includes(req.method) || req.headers.get('Upgrade')) { const o = req.headers.get('Origin'); if (o && o !== u.origin) return J({ erro: 'origem' }, 403); }
      const h = new Headers(req.headers); h.set('x-loja', loja);
      const r = await env.LOJA.get(env.LOJA.idFromName(loja)).fetch(new Request(req, { headers: h }));
      if (r.headers.get('x-tela')) return await tela(r, env, u, req);
      return r;
    } catch (e) {
      if (e instanceof Grande) return J({ erro: 'Muita coisa de uma vez. Tente com uma foto menor.' }, 413);
      if (e instanceof SyntaxError) return J({ erro: 'dados' }, 400);
      console.error(e && e.stack || e); contaErro(env, ctx, e, SLUG.test(loja) ? loja : ''); return J({ erro: 'falha' }, 500);
    }
  },
};

// PIN do dono: 8 caracteres com letra e número (sem 0/O e 1/I nos sorteados)
const PIN8 = /^(?=.*[A-Z])(?=.*\d)[A-Z0-9]{8}$/;
function pinDono() { const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ', N = '23456789', r = crypto.getRandomValues(new Uint32Array(8)); return [...r].map((x, i) => i % 2 ? N[x % 8] : L[x % 24]).join(''); }
// A página é a mesma do Pedido Certo; os dados da loja entram nela já filtrados para quem abriu
async function tela(r, env, u, req) {
  const d = await r.json(); let html = await (await env.TELAS.fetch(new Request(`${u.origin}/`, { headers: { Accept: 'text/html' } }))).text();
  const inj = `<script>window.PC_LOCAL=${JSON.stringify(d.pc).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ')};window.HR_LOJA=${JSON.stringify(String(d.nome).slice(0, 40)).replace(/</g, '\\u003c')};${d.pc.treino || /-treino$/.test(d.pc.loja) ? 'window.HR_DEMO=1;' : ''}</script>${d.pc.treino ? '<script src="exemplo.js"></script>' : ''}`;
  const m = '<!--loja-->'; if (!html.includes(m)) throw new Error('tela sem o lugar dos dados');
  html = html.replace(m, () => inj).replace(/<title>[^<]*<\/title>/, () => `<title>${esc(d.nome)}</title>`).replace(/(apple-mobile-web-app-title" content=")[^"]*/, (_, a) => a + esc((MARCAS[d.pc.loja] || {}).curto || d.nome));
  const M = MARCAS[d.pc.loja], og = (p, v) => { html = html.replace(new RegExp(`(<meta (?:property|name)="${p}" content=")[^"]*`), (_, a) => a + esc(v)); };   // prévia do link no WhatsApp com a loja, não com o Pedido Certo
  og('og:site_name', d.nome); og('og:title', 'Cardápio · ' + d.nome); og('og:description', M && M.desc || 'Veja o cardápio e faça o seu pedido.'); og('description', M && M.desc || 'Veja o cardápio e faça o seu pedido.');
  if (M) { og('og:image', d.pc.lan + M.previa); html = html.replace('href="icons/app-180.png"', `href="${M.icone}180.png"`).replace('href="icons/app-192.png"', `href="${M.icone}192.png"`); }
  const h = new Headers({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...SEG, ...(d.pc.treino ? { 'X-Frame-Options': 'SAMEORIGIN' } : {}) }); /* loja de treino mostra os celulares da equipe dentro da própria tela (palco.js) */ if (d.pc.equipe) h.set('x-equipe', '1');   // só a tela da equipe pode ser guardada no aparelho (equipe-sw.js)
  for (const c of r.headers.getSetCookie()) h.append('Set-Cookie', c);
  return new Response(req.method === 'HEAD' ? null : html, { headers: h });
}

/* ---------- HR Smart: criar, pausar e apagar loja ---------- */
async function admin(req, env, u, [oque, slug, acao]) {
  if (!oque && req.method === 'GET') return new Response(painelAdmin, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...SEG } });
  if (!env.ADMIN_TOKEN || env.ADMIN_TOKEN.length < 24) return J({ erro: 'ADMIN_TOKEN não configurado' }, 503);
  const t = (req.headers.get('Authorization') || '').replace(/^Bearer /, ''); if (await resumo(t) !== await resumo(env.ADMIN_TOKEN)) return J({ erro: 'não autorizado' }, 401);
  if (oque !== 'lojas') return J({ erro: 'rota' }, 404);
  const livro = env.LOJA.get(env.LOJA.idFromName('_livro')); if (!slug && req.method === 'GET') return J({ lojas: await livro.livro() });
  if (req.method !== 'POST') return J({ erro: 'método' }, 405);
  const d = await corpo(req, 1e4);
  if (!slug) {
    const s = String(d.loja || ''), nome = String(d.nome || '').trim().slice(0, 60); if (!SLUG.test(s) || RESERVADO.has(s) || !nome) return J({ erro: 'Confira o nome e o endereço da loja' }, 400);
    const email = String(d.email || '').trim().toLowerCase(); if (email && !MAIL.test(email)) return J({ erro: 'Confira o Gmail do dono' }, 400);
    const r = await env.LOJA.get(env.LOJA.idFromName(s)).criar({ loja: s, nome, ramo: String(d.ramo || 'lanchonete'), email }); if (r.erro) return J(r, 409);
    await livro.livro({ loja: s, nome, em: Date.now() });
    return J({ cardapio: `${u.origin}/${s}/`, linkDono: email ? `${u.origin}/${s}/dono` : `${u.origin}/${s}/equipe/${r.dono}`, pinDono: r.pin }, 201);
  }
  if (!SLUG.test(slug)) return J({ erro: 'loja' }, 400); const o = env.LOJA.get(env.LOJA.idFromName(slug));
  if (acao === 'pausar' || acao === 'ativar') { const r = await o.situacao(acao === 'pausar'); if (r.erro) return J(r, 404); await livro.livro({ loja: slug, pausada: acao === 'pausar' }); return J(r); }
  if (acao === 'email') { const e = String(d.email || '').trim().toLowerCase(); if (!MAIL.test(e)) return J({ erro: 'Confira o Gmail' }, 400); const r = await o.trocarEmail(e); return J(r, r.erro ? 404 : 200); }
  if (acao === 'linkdono') { const r = await o.trocarDono(); return r.erro ? J(r, 404) : J({ linkDono: `${u.origin}/${slug}/equipe/${r.dono}` }); }
  if (acao === 'apagar') { if (d.confirma !== slug) return J({ erro: 'Repita o nome da loja em "confirma"' }, 400); await o.apagarTudo(); await livro.livro({ loja: slug, sai: 1 }); return J({ ok: true }); }
  return J({ erro: 'ação' }, 404);
}

/* ---------- painel da HR Smart: cria a loja sozinho com o que o cliente respondeu. Entra com o login do painel, sem a senha do /admin/ ---------- */
const PAINEIS = ['https://hrsmart.app.br', 'https://hrmarmoresegranitos5-jpg.github.io'];
async function doPainel(req, env, u) {
  const o = req.headers.get('Origin') || '', h = { 'Access-Control-Allow-Origin': PAINEIS.includes(o) ? o : PAINEIS[0], 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'content-type', Vary: 'Origin' };
  if (req.method === 'OPTIONS') return new Response(null, { headers: h }); if (req.method !== 'POST') return J({ erro: 'método' }, 405, h);
  const d = await corpo(req, 1.5e6), eu = await adminHR(d.idToken, env); if (eu.erro) return J(eu, eu.erro === 'sem login' ? 401 : 403, h);
  const de = s => env.LOJA.get(env.LOJA.idFromName(s)), livro = de('_livro'), base = PAINEIS[0];
  if (d.acao === 'criar') {
    const nome = String(d.nome || '').replace(/\s+/g, ' ').trim().slice(0, 60), ref = String(d.ref || ''), email = String(d.email || '').trim().toLowerCase(); if (!nome || !/^[a-z0-9]{8,40}$/.test(ref)) return J({ erro: 'Falta o nome do negócio' }, 400, h); if (email && !MAIL.test(email)) return J({ erro: 'Confira o Gmail do dono' }, 400, h);
    const lojas = await livro.livro(), dados = limpaDados(d.dados), raiz = apelido(nome, MARCAS); let r, s;
    const minha = Object.keys(lojas).find(k => lojas[k].ref === ref);   // repetir o toque não cria outra
    for (const t of minha ? [minha] : [raiz, ...[2, 3, 4, 5, 6, 7, 8, 9].map(n => raiz.slice(0, 36) + '-' + n)]) { if (RESERVADO.has(t)) continue; r = await de(t).criarPronta({ loja: t, nome, ramo: String(d.ramo || 'lanchonete'), email, ref, dados }); if (!r.ocupada) { s = t; break; } }
    if (!s) return J({ erro: 'Não achei um endereço livre para esta loja' }, 409, h);
    if (!r.repetida) await livro.livro({ loja: s, nome, em: Date.now(), ref, pausada: true });
    for (const k of Object.keys(lojas)) if (k !== s && !lojas[k].ref && lojas[k].nome.toLowerCase() === nome.toLowerCase() && await de(k).vazia()) { await de(k).apagarTudo(); await livro.livro({ loja: k, sai: 1 }); }   // sobra da criação manual, com o mesmo nome e nunca aberta
    return J({ loja: s, cardapio: `${base}/${s}/`, abrir: `${base}/${s}/equipe/${r.dono}?n=HR%20Smart`, pin: r.pin || '', equipe: r.equipe || [], repetida: !!r.repetida }, 200, h);
  }
  if (d.acao === 'numeros') {   // Cérebro HR: só quantidades por loja, nada de nome, telefone ou valor
    const l = Object.entries(await livro.livro()).slice(0, 60); return J({ lojas: await Promise.all(l.map(async ([loja, x]) => ({ loja, nome: x.nome, pausada: !!x.pausada, ...await de(loja).numeros().catch(() => ({ erro: 1 })) }))) }, 200, h);
  }
  const s = String(d.loja || ''); if (!SLUG.test(s) || !await de(s).tem()) return J({ erro: 'Loja não encontrada' }, 404, h);
  if (d.acao === 'abrir' && await de(s).soDono()) return J({ erro: 'Esta loja já está em uso: só o dono entra. Os ajustes são na Visita, no Sexta-feira.' }, 409, h);
  if (d.acao === 'abrir') { const r = await de(s).trocarDono(); return J({ abrir: `${base}/${s}/equipe/${r.dono}?n=HR%20Smart` }, 200, h); }
  if (d.acao === 'ativar' || d.acao === 'pausar') { if (d.acao === 'ativar' && !await de(s).aberta()) return J({ erro: 'Abra a loja e confira antes de colocar no ar' }, 409, h); const r = await de(s).situacao(d.acao === 'pausar'); await livro.livro({ loja: s, pausada: d.acao === 'pausar' }); return J(r, 200, h); }
  return J({ erro: 'ação' }, 404, h);
}

const MAIL = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,100}\.[a-z]{2,}$/;
const manha = t => { const h = Math.floor(t / 864e5) * 864e5 + 11 * 36e5; return h > t + 36e5 ? h : h + 864e5; };   // limpeza às 8 h da Bahia: nunca no meio do movimento
const PARTE = 500000; // letras por linha (o banco aceita até 2 MB por linha)
export class Loja extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); const q = ctx.storage.sql; this.u = { d: 0, g: 0, r: 0, p: 0 }; this.sql = { exec: (...a) => { const c = q.exec(...a), l = c.toArray(); this.u.g += c.rowsWritten; return { toArray: () => l, one: () => l[0] }; } }; this.freio = new Map(); this.S = null; this.ver = 0; this.zera();
    this.existe = this.sql.exec("SELECT 1 FROM sqlite_master WHERE type='table' AND name='meta'").toArray().length > 0;
    if (this.existe) { this.u = this.meta('uso') || this.u; this.uN = this.u.g + this.u.r + this.u.p; this.carrega(); }
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  zera() { this.diario = new Diario(this.ver); this.ix = new Indice(this.S); this.tipos = null; this.fim = new Map(); }
  tabelas() {
    for (const t of ['meta(k TEXT PRIMARY KEY, v TEXT) WITHOUT ROWID', 'tipo(k TEXT PRIMARY KEY, t TEXT) WITHOUT ROWID', 'dado(k TEXT, i TEXT, o INTEGER, v TEXT, PRIMARY KEY(k,i)) WITHOUT ROWID', 'sessao(h TEXT PRIMARY KEY, id TEXT, nome TEXT, papel TEXT, em INTEGER, visto INTEGER)', 'foto(nome TEXT PRIMARY KEY, tipo TEXT, em INTEGER, b BLOB)', 'velho(k TEXT, i TEXT, em INTEGER, v TEXT, PRIMARY KEY(k,i))', 'aviso(ep TEXT PRIMARY KEY, sid TEXT, cli TEXT, sub TEXT, em INTEGER)']) this.sql.exec('CREATE TABLE IF NOT EXISTS ' + t);
    this.existe = true;
  }
  meta(k, v) { if (v === undefined) { const r = this.sql.exec('SELECT v FROM meta WHERE k=?', k).toArray()[0]; return r ? JSON.parse(r.v) : null; } if (v === null) this.sql.exec('DELETE FROM meta WHERE k=?', k); else this.sql.exec('INSERT INTO meta(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, JSON.stringify(v)); return v; }

  /* --- guardar só o que mudou --- */
  carrega() {
    this.ver = this.meta('ver') || 0; const S = {}, tipos = this.sql.exec('SELECT k,t FROM tipo').toArray(); if (!tipos.length) return;
    for (const { k, t } of tipos) {
      const l = this.sql.exec('SELECT i,v FROM dado WHERE k=? ORDER BY o', k).toArray();
      S[k] = t === 'v' ? JSON.parse(l.map(x => x.v).join('')) : t === 'a' ? l.map(x => JSON.parse(x.v)) : Object.fromEntries(l.map(x => [x.i, JSON.parse(x.v)]));
    }
    this.S = S; this.zera();
  }
  grava(velho, novo, d) {
    const poe = (k, i, o, v) => this.sql.exec('INSERT INTO dado(k,i,o,v) VALUES(?,?,?,?) ON CONFLICT(k,i) DO UPDATE SET v=excluded.v', k, i, o, v), zera = k => this.sql.exec('DELETE FROM dado WHERE k=?', k);
    const tipoDe = v => Array.isArray(v) && (!v.length || comCh(v)) ? 'a' : obj(v) ? 'o' : 'v', inteiro = (k, v) => {
      zera(k); const t = tipoDe(v); tipos.set(k, t); this.fim.set(k, Array.isArray(v) ? v.length : obj(v) ? Object.keys(v).length : 0); this.sql.exec('INSERT INTO tipo(k,t) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET t=excluded.t', k, t);
      if (t === 'a') v.forEach((x, n) => poe(k, ch(x), n, JSON.stringify(x))); else if (t === 'o') Object.entries(v).forEach(([c, x], n) => poe(k, c, n, JSON.stringify(x)));
      else { const s = JSON.stringify(v); for (let n = 0; n * PARTE < s.length; n++) poe(k, '#' + n, n, s.slice(n * PARTE, (n + 1) * PARTE)); }
    };
    const tipos = this.tipos || (this.tipos = new Map(this.sql.exec('SELECT k,t FROM tipo').toArray().map(x => [x.k, x.t])));
    try { this.ctx.storage.transactionSync(() => {
      for (const k of d.f) { zera(k); this.sql.exec('DELETE FROM tipo WHERE k=?', k); tipos.delete(k); this.fim.delete(k); }
      for (const [k, x] of Object.entries(d.m)) {
        const t = x.s ? 'a' : x.os ? 'o' : tipoDe(novo[k]); if (x.v !== undefined || x.o || t !== tipos.get(k) || t === 'v') { inteiro(k, novo[k]); continue; }
        for (const c of x.d || x.od || []) this.sql.exec('DELETE FROM dado WHERE k=? AND i=?', k, c);
        let o = this.fim.has(k) ? this.fim.get(k) : ((this.sql.exec('SELECT MAX(o) m FROM dado WHERE k=?', k).toArray()[0] || {}).m ?? -1) + 1;
        if (x.s) for (const i of x.s) poe(k, ch(i), o++, JSON.stringify(i)); else for (const c in x.os) poe(k, c, o++, JSON.stringify(x.os[c]));
        this.fim.set(k, o);
      }
      this.meta('ver', this.ver);
    }); } catch (e) { this.tipos = null; this.fim.clear(); throw e; }
  }
  mostra(c) { return !this.S ? this.S : c.eq ? c.papel === 'dono' ? this.S : semDono(this.S) : visaoRapida(this.S, this.ix, c); }
  mudar(novo) {
    if (novo === this.S) return; if (novo.ens) novo = confere(novo); const velho = this.S, d = dif(velho, novo, 1); if (velho && vazio(d)) return;
    const de = this.ver; this.ver++;
    try { this.grava(velho, novo, d); } catch (e) { this.ver = de; throw e; }
    if (velho && d.velhos.canceladas && d.m.canceladas.s && novo.arq) for (const x of d.m.canceladas.s) this.sql.exec("DELETE FROM velho WHERE k='vendas' AND i=?", x.id + '@' + x.em);   // venda antiga cancelada sai do arquivo também
    this.S = novo; if (!velho) { this.zera(); this.juntaAf(null); this.solta(); return; }
    this.diario.anota(this.ver, d, velho); this.ix.muda(d, novo);
    const so = k => d.velhos[k] && d.m[k] && !d.m[k].o ? [[...d.velhos[k].values()].filter(x => x !== NADA), d.m[k].s] : [velho[k], novo[k]], [pa, pb] = so('pedidos'), [ca, cb] = so('chamados');
    const l = novidades({ ...velho, pedidos: pa, chamados: ca }, { ...novo, pedidos: pb, chamados: cb }); if (l.length) this.ctx.waitUntil(this.avisar(l).catch(e => console.warn('aviso', e))); if (velho.chamados !== novo.chamados || velho.espera !== novo.espera) this.agenda();
    this.juntaAf(afetados(novo, velho, d)); this.solta();
  }

  /* --- avisar os aparelhos: em rajadas, e só quem foi afetado --- */
  ligados() {
    if (this.lig) return this.lig; this.lig = { eq: new Set(), mesa: new Map(), cli: new Map(), tudo: new Map() };
    for (const ws of this.ctx.getWebSockets()) this.entra(ws, ws.deserializeAttachment() || {}, this.ver); return this.lig;
  }
  entra(ws, a, at) { const g = this.lig, o = { ws, a, at }; g.tudo.set(ws, o); if (a.eq) g.eq.add(o); else for (const [m, k] of [[g.mesa, a.mesa], [g.cli, a.cli]]) if (k) { let s = m.get(k); if (!s) m.set(k, s = new Set()); s.add(o); } return o; }
  sai(ws) { const g = this.lig, o = g && g.tudo.get(ws); if (!o) return; g.tudo.delete(ws); g.eq.delete(o); for (const [m, k] of [[g.mesa, o.a.mesa], [g.cli, o.a.cli]]) { const s = m.get(k); if (s) { s.delete(o); if (!s.size) m.delete(k); } } }
  juntaAf(a) { if (!a) this.af = null; else if (this.af === undefined) this.af = a; else if (this.af) { for (const x of a.mesas) this.af.mesas.add(x); for (const x of a.clis) this.af.clis.add(x); } }
  solta() { if (this.tF) return; const f = Date.now() - (this.ultF || 0); if (f >= RAJADA) return this.manda(); this.tF = setTimeout(() => { this.tF = 0; this.manda(); }, RAJADA - f); }
  manda() {
    const g = this.ligados(), t = Date.now(), feitas = new Map(); this.ultF = t; for (const o of g.eq) this.passa(o, feitas);
    const nc = g.tudo.size - g.eq.size; if (!nc) { this.af = undefined; return; }
    if (this.af === null || nc <= CHEIA || t - (this.ultP || 0) >= PUBLICO) return this.todos(feitas);
    if (this.af) { const v = new Set(); for (const [m, l] of [[g.mesa, this.af.mesas], [g.cli, this.af.clis]]) for (const k of l) for (const o of m.get(k) || []) v.add(o); for (const o of v) this.passa(o, feitas); } this.af = undefined;
    if (!this.tP) this.tP = setTimeout(() => { this.tP = 0; this.todos(new Map()); }, PUBLICO - (t - this.ultP));
  }
  // todos os clientes: quem não foi afetado recebe a mesma mensagem, já pronta. Casa cheia: em grupos, para um pedido poder entrar no meio
  todos(feitas) {
    const af = this.af, fora = (a, o) => a === undefined || a !== null && !a.mesas.has(o.a.mesa) && !a.clis.has(o.a.cli), l = [...this.ligados().tudo.values()].filter(o => !o.a.eq); this.ultP = Date.now(); clearTimeout(this.tP); this.tP = 0; this.af = undefined;
    const grupo = i => { const ate = l.length > CHEIA ? i + 200 : l.length; for (; i < ate && i < l.length; i++) this.passa(l[i], feitas, fora(af, l[i]) && fora(this.af, l[i])); if (i < l.length) setTimeout(() => grupo(i), 0); }; grupo(0);
  }
  passa(o, feitas, comum) {
    if (o.at >= this.ver || !this.S) return; const c = o.a, k = this.ver + '|' + o.at + '|' + (c.eq ? 'eq' + (c.p || '') + (c.papel === 'dono' ? 'D' : '') : comum ? '' : c.cli + '|' + (c.mesa || '')); let msg = feitas.get(k);
    if (!msg) {
      const t = this.diario.desde(o.at), pub = !c.eq && t ? this.publica(o.at, t) : null, x = !t ? null : c.eq ? parteEquipe(this.S, t, this.ix, !c.p, c.papel !== 'dono') : comum && pub ? pub : parteCliente(this.S, t, this.ix, c, pub);
      feitas.set(k, msg = JSON.stringify({ ver: this.ver, de: x ? o.at : -1, ...(c.eq ? {} : this.calma()), ...(x && !vazio(x) ? { dif: { m: x.m, f: x.f } } : {}) }));
    }
    o.at = this.ver; try { o.ws.send(msg); } catch (e) { }
  }
  publica(at, t) { if (this.pubV !== this.ver) { this.pubV = this.ver; this.pubs = new Map(); } let p = this.pubs.get(at); if (p === undefined) this.pubs.set(at, p = partePublica(this.S, t, this.ix)); return p; }
  calma() { const n = this.ligados().tudo.size; return n > CHEIA ? { calma: Math.min(20000, n * 5) } : {}; }   // casa cheia: cada celular espera um pouco, ao acaso, antes de religar ou de pedir tudo de novo. Pedido pendente não espera

  // muitos pedidos no mesmo instante: o primeiro avisa na hora e os outros viram um aviso só, a cada 3 s
  junta(l) {
    const t = Date.now(), n = this.novos_ || (this.novos_ = { em: 0, q: 0 });
    return l.filter(x => { if (x.para !== 'equipe' || !/^Novo pedido /.test(x.titulo)) return true; if (t - n.em >= 3000) { n.em = t; return true; } n.q++; if (!n.t) n.t = setTimeout(() => { const q = n.q; n.t = 0; n.q = 0; n.em = 0; this.avisar([{ para: 'equipe', titulo: q > 1 ? `Mais ${q} pedidos novos` : 'Mais um pedido novo', texto: 'Toque para ver', tag: 'pnovos', v: 'cozinha' }]).catch(() => { }); }, 3000 - (t - n.em)); return false; });
  }
  async avisar(l) {
    const ch = this.meta('avisoChave'); if (!ch) return;
    const eqs = this.sql.exec("SELECT ep,sub FROM aviso WHERE sid<>'' LIMIT 60").toArray().map(x => ({ ...x, p: JSON.parse(x.sub) })), gar = eqs.filter(x => x.p.quem);
    for (const { para, menos, so, ...d } of this.junta(l)) {
      const q = para === 'dono' ? eqs.filter(x => x.p.dono) : para === 'equipe' ? eqs : para === 'garcom' ? (gar.length ? gar : eqs).filter(x => !x.p.pausa && !(menos && x.p.quem === menos) && !(so && x.p.quem && x.p.quem !== so)) : this.sql.exec("SELECT ep,sub FROM aviso WHERE cli=? AND sid='' LIMIT 4", para).toArray();
      await Promise.all(q.map(async x => { try { const s = await mandar(JSON.parse(x.sub), d, ch); if (s === 404 || s === 410) this.sql.exec('DELETE FROM aviso WHERE ep=?', x.ep); } catch (e) { } }));
    }
  }

  /* --- ninguém foi em 2 min, ou quem ia demorou 6: avisa de novo, mesmo com todas as telas fechadas --- */
  tardes() { return (this.S && this.S.chamados || []).filter(c => !c.ok && AT.includes(c.tipo)).map(c => ({ c, em: c.por ? (c.indo || 0) + 36e4 : (c.volta || c.em) + 12e4 })).concat((this.S && this.S.espera || []).filter(x => !x.nao).map(x => ({ c: libera(x), em: x.em + 12e4 }))).map(x => ({ ...x, k: x.c.id + '|' + x.em })).filter(x => x.em > Date.now() - 18e5); }
  agenda() { const ja = this.meta('tardeV') || [], t = this.tardes().filter(x => !ja.includes(x.k)).map(x => x.em), limpa = this.meta('limpaEm') || this.meta('limpaEm', Date.now() + 864e5); const q = Math.min(limpa, ...t, ...this.pixProx()); if (this.alarme === q && q > Date.now()) return; this.alarme = q; this.ctx.storage.setAlarm(Math.max(Date.now() + 500, q)); }
  async demorou() {
    const ja = this.meta('tardeV') || [], l = this.tardes().filter(x => x.em <= Date.now() && !ja.includes(x.k)); if (!l.length) return;
    this.meta('tardeV', [...ja, ...l.map(x => x.k)].slice(-80)); await this.avisar(l.slice(0, 6).map(({ c }) => chama(c, c.por ? c.por + ' ainda não chegou' : 'Ninguém foi ainda')));
  }
  // "Tô indo" tocado na tela de bloqueio: o primeiro leva
  vou(d, c) {
    const x = d.ep && this.sql.exec('SELECT sub FROM aviso WHERE ep=? AND sid=?', String(d.ep), c.sid).toArray()[0], quem = x && JSON.parse(x.sub).quem; if (!quem || !this.S.garcons.some(g => g.nome === quem)) return { abra: 1 };
    const id = String(d.id), t = Date.now(), foi = (o, por) => ({ titulo: `${o}: ${por} já está indo`, texto: 'Não precisa ir' });
    if (/^p\d+$/.test(id)) {
      const i = this.S.pedidos.findIndex(p => 'p' + p.id === id), p = this.S.pedidos[i], pr = p ? p.itens.filter(k => k.status === 'pronto') : []; if (!pr.length) return { titulo: 'Pedido já entregue', texto: 'Não precisa ir' };
      const o = NM(p.mesa), dono = pr.every(k => k.leva) && pr[0].leva; if (dono && dono !== quem && t - pr[0].levaEm < 36e4) return foi(o, dono);
      const l = this.S.pedidos.slice(); l[i] = { ...p, itens: p.itens.map(k => k.status === 'pronto' ? { ...k, leva: quem, levaEm: t } : k) }; this.mudar({ ...this.S, pedidos: l }); return { titulo: o + ' é sua', texto: 'Leve o pedido. Os outros já sabem' };
    }
    const i = this.S.chamados.findIndex(k => k.id === id), k = this.S.chamados[i]; if (!k || k.ok || !AT.includes(k.tipo)) return { titulo: 'Já foi resolvido', texto: 'Não precisa ir' };
    if (k.por && k.por !== quem && t - k.indo < 36e4) return foi(onde(k), k.por);
    const l = this.S.chamados.slice(); l[i] = { ...k, por: quem, indo: t, ini: k.ini || t }; this.mudar({ ...this.S, chamados: l }); return { titulo: onde(k) + ' é sua', texto: (chama(k).texto + '. Os outros já sabem').replace('Toque para abrir. ', '') };
  }

  /* --- quem está falando --- */
  async quem(req) {
    const c = cookies(req), r = { cli: /^[a-f0-9]{32}$/.test(c.pc_cli || '') ? c.pc_cli : '', mesa: /^[A-Z0-9]{2,8}$/.test(c.pc_mesa || '') ? c.pc_mesa : '' };
    if (r.cli) r.cli = (await resumo('cli' + r.cli)).slice(0, 24); // o pedido guarda só o resumo: ver o pedido não dá o acesso
    if (/^[a-f0-9]{64}$/.test(c.pc_eq || '')) { const s = this.sql.exec("SELECT id,nome,papel,visto FROM sessao WHERE h=? AND papel<>'hr'", await resumo(c.pc_eq)).toArray()[0]; if (s) { r.eq = true; r.papel = s.papel; r.sid = s.id; this.anota(req, s); if (Date.now() - s.visto > 36e5) this.sql.exec('UPDATE sessao SET visto=? WHERE id=?', Date.now(), s.id); } else r.caiu = true; }
    return r;
  }
  // Registro de acesso (Marco Civil, art. 15): aparelho da equipe, hora e IP vão para o acesso-worker, no máximo uma vez a cada 25 min por aparelho e internet.
  // Não espera a resposta e não derruba nada: se o registro falhar, a loja segue. Cliente do cardápio não entra aqui
  anota(req, s) {
    const loja = req.headers.get('x-loja') || '', ip = req.headers.get('CF-Connecting-IP') || '', k = s.id + '|' + ip, t = Date.now(), m = this.anotou ||= new Map(); if (!this.env.ACESSO || !ip || (MARCAS[loja] && MARCAS[loja].treino) || t - (m.get(k) || 0) < 15e5) return;
    if (m.size > 400) m.clear(); m.set(k, t); this.ctx.waitUntil((async () => { try { await this.env.ACESSO.entra({ bid: loja, sid: s.id, nome: s.nome, papel: s.papel, ip }); } catch (e) { m.set(k, t - 12e5); console.warn('registro de acesso', e?.message || e); } })());
  }
  // janela que anda: conta a atual e a parte da anterior que ainda vale. Não guarda uma lista por aparelho
  segura(k, max, ms) {
    const t = Date.now(), j = Math.floor(t / ms); let x = this.freio.get(k); if (!x) this.freio.set(k, x = { j, n: 0, a: 0, ms }); if (x.j !== j) { x.a = x.j === j - 1 ? x.n : 0; x.n = 0; x.j = j; }
    if (x.n + x.a * (1 - (t % ms) / ms) >= max) return true; x.n++;
    if (this.freio.size > 3000 && t - (this.varreu || 0) > 3e4) { this.varreu = t; for (const [c, v] of this.freio) if (Math.floor(t / v.ms) - v.j > 1) this.freio.delete(c); } return false;
  }
  // quem leu o QR de uma mesa daqui: no bar cheio, milhares de celulares saem pelo mesmo Wi-Fi. 2 = mesa aberta
  naMesa(c) { const m = c.mesa && this.S && this.S.mesas.find(x => x.codigo === c.mesa); return !m ? 0 : m.status === 'livre' ? 1 : 2; }
  biscoito(nome, v, loja, seg) { return `${nome}=${v}; Path=/${loja}/; Max-Age=${seg}; HttpOnly; Secure; SameSite=Lax`; }

  async fetch(req) {
    const u = new URL(req.url), loja = req.headers.get('x-loja'), rota = u.pathname.split('/').slice(2).join('/'), ip = req.headers.get('CF-Connecting-IP') || '';
    const nasce = !this.existe && MARCAS[loja] && MARCAS[loja].ramo;
    if (!this.existe && !(nasce && (rota === 'dono' || rota === 'api/dono' && req.method === 'POST'))) return HTML('Não encontrado', '<h1>Loja não encontrada</h1><p>Confira o link com a loja.</p>', 404);
    try { if (nasce) return rota === 'dono' ? this.telaDono(u, loja) : await this.entrarDono(await corpo(req, 1e4), loja, ip); return await this.atende(req, u, loja, rota, ip); } catch (e) {
      if (e instanceof Grande) return J({ erro: 'Muita coisa de uma vez. Tente com uma foto menor.' }, 413); if (e instanceof SyntaxError) return J({ erro: 'dados' }, 400); throw e;
    }
  }
  async atende(req, u, loja, rota, ip) {
    this.conta(rota === '' || rota === 'index.html' ? 'p' : 'r');
    const base = `${u.origin}/${loja}/`, pausada = this.meta('pausada');
    if (rota.startsWith('mimg/')) {
      const f = this.sql.exec('SELECT tipo,b FROM foto WHERE nome=?', rota.slice(5)).toArray()[0]; if (!f) return new Response('', { status: 404 });
      return new Response(f.b, { headers: { 'Content-Type': 'image/' + f.tipo, 'Cache-Control': 'public, max-age=31536000, immutable', ...SEG } });
    }
    if (rota === 'manifest.json') { const M = MARCAS[loja], n = M && M.treino ? M.curto : this.S ? this.S.loja.nome : M ? M.nome : 'Pedido Certo'; return J({ name: n, short_name: M ? M.curto : n.slice(0, 14), start_url: './', scope: './', display: 'standalone', background_color: '#111111', theme_color: '#111111', icons: [192, 512].map(t => ({ src: M ? `${M.icone}${t}.png` : `icons/icon-${t}.png`, sizes: `${t}x${t}`, type: 'image/png' })) }, 200, { 'Content-Type': 'application/manifest+json' }); }
    if (rota.startsWith('m/')) { // QR da mesa
      const cod = decodeURIComponent(rota.slice(2)).toUpperCase(); const ok = this.S && this.S.mesas.some(m => m.codigo === cod);
      if (!ok && this.segura('m' + ip, 40, 6e5)) return HTML('Aguarde', '<h1>Muitas tentativas</h1><p>Espere alguns minutos e leia o QR de novo.</p>', 429);   // só código errado conta: no bar todos usam o mesmo Wi-Fi
      return new Response(null, { status: 302, headers: { Location: base + '#m/' + (ok ? cod : 'x'), 'Cache-Control': 'no-store', ...(ok ? { 'Set-Cookie': this.biscoito('pc_mesa', cod, loja, 21600) } : {}) } });
    }
    if (rota === 'dono') return this.telaDono(u, loja, ip, base);
    if (rota === 'api/dono' && req.method === 'POST') return this.entrarDono(await corpo(req, 1e4), loja, ip);
    if (rota === 'api/hr' && req.method === 'POST') return this.portaHR(req, loja, ip);
    if (rota === 'api/dono/pronto' && req.method === 'POST') return this.donoPronto(await corpo(req, 1e3), await this.quem(req));
    if (rota.startsWith('equipe/')) return this.entrar(req, u, loja, rota.slice(7), ip, base);
    if (rota === 'api/pix/aviso') return this.pixRota(req, rota, {}, u, loja, ip);
    const c = await this.quem(req);
    if (rota === '' || rota === 'index.html') {
      if (pausada === 'preparo' && !c.eq) return HTML(esc(this.meta('nome')), `<h1>${esc(this.meta('nome'))}</h1><p>O cardápio está sendo preparado. Volte em breve.</p>`);
      if (pausada && !c.eq) return HTML(esc(this.meta('nome')), `<h1>${esc(this.meta('nome'))}</h1><p>O cardápio está fora do ar no momento. Fale com a loja.</p>`, 503);
      if (!this.S && !c.eq) return HTML(esc(this.meta('nome')), `<h1>${esc(this.meta('nome'))}</h1><p>O cardápio está sendo preparado. Volte em breve.</p>`);
      const h = { 'x-tela': '1' }; if (!c.cli && !c.eq) { const n = sorteia(16); c.cli = (await resumo('cli' + n)).slice(0, 24); h['Set-Cookie'] = this.biscoito('pc_cli', n, loja, 15552000); }
      const pc = { nuvem: 1, loja, lan: base, equipe: !!c.eq, papel: c.papel, ...(MARCAS[loja] ? { forte: 1 } : {}), ver: this.ver, estado: this.mostra(c), ...(c.papel === 'dono' ? { linkEquipe: base + 'equipe/' + this.meta('chaveEquipe') + '?v=garcom' } : {}), ...(c.eq && !this.S ? { inicio: { ...this.meta('inicio'), ...(MARCAS[loja] ? { marca: MARCAS[loja] } : {}) } } : {}), ...(pausada ? { pausada: 1 } : {}), ...((MARCAS[loja] || {}).treino && c.papel === 'dono' ? { treino: 1 } : {}) };
      return J({ pc, nome: this.S ? this.S.loja.nome : this.meta('nome') }, 200, h);
    }
    if (c.caiu) return J({ erro: 'desconectado' }, 401, { 'Set-Cookie': this.biscoito('pc_eq', '', loja, 0) });
    if (pausada && !c.eq) return J({ erro: 'fora do ar' }, 503);
    if (/^api\/pix(\/|$)/.test(rota)) return this.pixRota(req, rota, c, u, loja, ip);
    if (rota === 'api/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return J({ erro: 'ws' }, 426); if (!this.S) return J({ erro: 'vazia' }, 409);
      const g = this.ligados(), na = this.naMesa(c); if (!c.eq && (!c.cli || g.tudo.size > (na ? 6000 : 1500) || (g.cli.get(c.cli) || { size: 0 }).size >= 12 || this.segura((na ? 'wm' : 'w') + ip, na ? 20000 : 1500, 6e5))) return J({ erro: 'cheio' }, 429);
      const [a, b] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(b); const at = { eq: c.eq, papel: c.papel, sid: c.sid, cli: c.cli, mesa: c.mesa, ...(u.searchParams.get('p') === '2' ? { p: 2 } : {}) }, v = Number(u.searchParams.get('v')) || 0; b.serializeAttachment(at);
      this.passa(this.entra(b, at, v > this.ver || !v ? -1 : v), new Map());   // religou: recebe só o que perdeu
      return new Response(null, { status: 101, webSocket: a });
    }
    if (rota === 'api/estado' && req.method === 'GET') return J({ ver: this.ver, estado: this.mostra(c) });
    if (rota === 'api/velho' && req.method === 'GET') return c.eq ? this.arquivo(u) : J({ erro: 'equipe' }, 403);
    if (rota === 'api/estado' && req.method === 'PUT') return c.eq ? this.daEquipe(await corpo(req, 12e6), c, req) : this.doCliente(await corpo(req, 2e5), c, ip);
    if (rota === 'api/vou' && req.method === 'POST') { if (!c.eq) return J({ erro: 'equipe' }, 403); if (this.segura('v' + c.sid, 60, 6e4)) return J({ erro: 'Aguarde um pouco' }, 429); const d = await corpo(req, 2e3); if (!this.S) return J({ abra: 1 }); return J(this.vou(d, c)); }
    if (rota === 'api/aviso') {
      if (!c.eq && !c.cli) return J({ erro: 'recarregue' }, 403); if (!c.eq && this.segura('ac' + c.cli, 20, 6e5) || (this.naMesa(c) ? this.segura('am' + ip, 6000, 6e5) : this.segura('a' + ip, 40, 6e5))) return J({ erro: 'Aguarde um pouco' }, 429);
      if (req.method === 'GET') { let k = this.meta('avisoChave'); if (!k) { const n = await novaChave(); k = this.meta('avisoChave') || this.meta('avisoChave', n); } return J({ chave: k.pub }); }
      const d = await corpo(req, 4e3);
      if (d.teste) { const x = c.eq && this.sql.exec('SELECT ep,sub FROM aviso WHERE ep=? AND sid=?', String(d.teste), c.sid).toArray()[0]; if (!x) return J({ erro: 'Ligue os avisos primeiro' }, 400); this.ctx.waitUntil(new Promise(r => setTimeout(r, 6000)).then(() => mandar(JSON.parse(x.sub), { titulo: 'Os avisos chegam aqui', texto: 'Mesmo com a tela bloqueada', tag: 'teste', v: 'garcom' }, this.meta('avisoChave'))).catch(() => { })); return J({ ok: true }); }
      if (d.sair) { this.sql.exec('DELETE FROM aviso WHERE ep=? AND sid=? AND cli=?', String(d.sair), c.sid || '', c.eq ? '' : c.cli); return J({ ok: true }); }
      if (!valeInscricao(d.sub || {}, this.env.AVISO_HOST_TESTE)) return J({ erro: 'Este navegador não recebe avisos' }, 400);
      if (this.sql.exec('SELECT COUNT(*) n FROM aviso').one().n > 12000) return J({ erro: 'cheio' }, 429);
      this.sql.exec('INSERT INTO aviso(ep,sid,cli,sub,em) VALUES(?,?,?,?,?) ON CONFLICT(ep) DO UPDATE SET sid=excluded.sid,cli=excluded.cli,sub=excluded.sub,em=excluded.em', d.sub.endpoint, c.eq ? c.sid : '', c.eq ? '' : c.cli, JSON.stringify({ endpoint: d.sub.endpoint, keys: { p256dh: d.sub.keys.p256dh, auth: d.sub.keys.auth }, ...(c.eq && d.quem ? { quem: String(d.quem).slice(0, 40) } : {}), ...(c.eq && d.pausa ? { pausa: 1 } : {}), ...(c.eq && d.dono ? { dono: 1 } : {}) }), Date.now()); return J({ ok: true });
    }
    if (rota === 'api/cupom') { if (this.segura('cc' + (c.cli || c.sid || ip), 15, 6e5) || (this.naMesa(c) ? this.segura('cm' + ip, 600, 6e5) : this.segura('c' + ip, 15, 6e5))) return J({ erro: 'Aguarde um pouco' }, 429); return J({ cupom: this.S ? achaCupom(this.S, u.searchParams.get('c')) : null }); }
    if (rota === 'api/termos') return this.termos(req, c, loja, ip);
    if (rota === 'api/equipe') {
      if (c.papel !== 'dono') return J({ erro: 'só o dono' }, 403);
      if (req.method === 'POST') {
        const d = await corpo(req, 1e3); if (d.trocar) { const k = this.meta('chaveEquipe', sorteia(20)); return J({ linkEquipe: base + 'equipe/' + k + '?v=garcom' }); }
        if (d.tira && d.tira !== c.sid) { this.tiraSessao(String(d.tira)); this.derruba(String(d.tira)); } return J({ ok: true });
      }
      return J({ sessoes: this.sql.exec('SELECT id,nome,papel,visto FROM sessao ORDER BY visto DESC').toArray().map(s => ({ ...s, este: s.id === c.sid })) });
    }
    return J({ erro: 'rota' }, 404);
  }
  derruba(sid) { for (const ws of this.ctx.getWebSockets()) { const a = ws.deserializeAttachment() || {}; if (!sid || a.sid === sid) { try { ws.send('{"fim":1}'); ws.close(4001, 'fim'); } catch (e) { } } } }

  // quantidades para o painel da HR Smart: vendas por dia (14 dias, hora da Bahia) e tamanho do banco. O movimento de exemplo não conta
  numeros() {
    const S = this.S, D = 864e5, h0 = Math.floor((Date.now() - 108e5) / D) * D + 108e5, d = Array(14).fill(0); if (!S) return { d, total: {} };
    const v = (S.vendas || []).filter(x => !x.demo); for (const x of v) { const i = 13 + Math.floor((x.em - h0) / D); if (i >= 0 && i < 14) d[i]++; }
    const ve = k => this.sql.exec("SELECT COUNT(*) n FROM velho WHERE k=? AND instr(v,'\"demo\"')=0 ", k).toArray(), vv = ve('vendas'), so = l => l.reduce((a, x) => a + x.n, 0); for (const x of this.sql.exec("SELECT em FROM velho WHERE k='vendas' AND em>=? AND instr(v,'\"demo\"')=0", h0 - 13 * D).toArray()) { const i = 13 + Math.floor((x.em - h0) / D); if (i >= 0 && i < 14) d[i]++; }
    return { d, total: { vendas: v.length + so(vv), produtos: (S.produtos || []).length, clientes: Object.keys(S.clientes || {}).length, pedidos: (S.pedidos || []).filter(x => !x.demo).length + so(ve('pedidos')) } };
  }
  tiraSessao(id) { this.sql.exec('DELETE FROM sessao WHERE id=?', id); this.sql.exec('DELETE FROM aviso WHERE sid=?', id); }
  async novaSessao(nome, papel) { const t = sorteia(32), id = sorteia(6), h = await resumo(t); this.sql.exec('INSERT INTO sessao(h,id,nome,papel,em,visto) VALUES(?,?,?,?,?,?)', h, id, nome, papel, Date.now(), Date.now()); return t; }
  // aceite dos termos da HR Smart: grava uma vez por versão e não há rota que mude ou apague. Quem aceita é o dono, entrando com o Gmail dele: nem a HR Smart, nem a equipe
  async termos(req, c, loja, ip) {
    if (c.papel !== 'dono') return J({ erro: 'só o dono' }, 403);
    const k = 'termos:' + TERMOS, a = this.meta(k), email = this.meta('emailDono'), treino = !!(MARCAS[loja] && MARCAS[loja].treino), nomeS = (this.sql.exec('SELECT nome FROM sessao WHERE id=?', c.sid).toArray()[0] || {}).nome;
    const motivo = treino ? 'Esta é a loja de treino: aqui não se aceita nada.' : !email ? 'Falta ligar o Gmail do dono.' : nomeS !== 'Dono' ? 'Quem aceita é o dono, no aparelho em que ele entrou com o Gmail dele.' : '';
    const diz = x => J({ versao: TERMOS, aceite: x ? { nome: x.nome, email: x.email, em: x.em } : null, pode: !x && !motivo, ...(x ? {} : { motivo }) });
    if (req.method !== 'POST' || a) return diz(a); if (motivo) return J({ erro: motivo }, 403);
    if (this.segura('t' + c.sid, 10, 6e5)) return J({ erro: 'Aguarde um pouco' }, 429);
    const d = await corpo(req, 1e3), nome = String(d.nome || '').replace(/\s+/g, ' ').trim(); if (d.versao !== TERMOS) return J({ erro: 'Os termos mudaram. Feche e abra de novo.' }, 409); if (nome.length > 80 || !/^\p{L}[\p{L}'.-]*( \p{L}[\p{L}'.-]*)+$/u.test(nome)) return J({ erro: 'Escreva o nome e o sobrenome.' }, 400);
    return diz(this.meta(k) || this.meta(k, { nome, email, em: Date.now(), versao: TERMOS, sid: c.sid }));
  }
  cheia() { return this.sql.exec('SELECT COUNT(*) n FROM sessao').one().n >= 60; }
  telaDono(u, loja) {
    const M = MARCAS[loja];
    return HTML('Entrar', `<h1>${esc(M && M.treino ? M.curto : this.existe ? this.meta('nome') : M.nome)}</h1><p>Entre com o seu Gmail. É só uma vez neste aparelho.</p><button id="g"><span style="display:inline-flex;align-items:center;gap:10px;vertical-align:middle"><i style="display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#fff;flex:none"><svg viewBox="0 0 48 48" width="18" height="18" style="stroke:none" aria-hidden="true"><path fill="#4285F4" d="M45.1 24.5c0-1.600-.1-3.100-.4-4.500H24v8.500h11.800a10 10 0 0 1-4.400 6.600v5.500h7.100c4.200-3.800 6.600-9.500 6.600-16.100z"/><path fill="#34A853" d="M24 46c5.900 0 10.900-2 14.500-5.300l-7.100-5.500a13.400 13.400 0 0 1-20-7H4.100v5.700A22 22 0 0 0 24 46z"/><path fill="#FBBC05" d="M11.400 28.200a13.200 13.200 0 0 1 0-8.400v-5.700H4.100a22 22 0 0 0 0 19.800z"/><path fill="#EA4335" d="M24 10.800c3.200 0 6.100 1.100 8.400 3.300l6.300-6.300A22 22 0 0 0 4.100 14.100l7.300 5.700A13.100 13.100 0 0 1 24 10.800z"/></svg></i>Entrar com o Google</span></button><form id="f" hidden><div id="fp"><label for="pin">Crie o PIN do dono</label><input id="pin" type="password" autocapitalize="characters" spellcheck="false" maxlength="8" autocomplete="new-password" placeholder="8 letras e números"><p style="margin:6px 0 18px">São 8 caracteres, com letras e números. Abre a aba Dono. Anote em um lugar seguro.</p></div><div id="fg"><label for="em">Gmail do dono da loja (pode deixar para depois)</label><input id="em" type="email" autocapitalize="off" autocomplete="off"><p style="margin:6px 0 18px">Com ele, o dono entra no computador dele por este mesmo endereço.</p></div><button>Abrir o sistema</button></form><p id="r" role="status" style="margin-top:16px"></p><script type="module">
const b=document.getElementById('g'),r=document.getElementById('r');b.disabled=true;r.textContent='Carregando…';
try{const F='https://www.gstatic.com/firebasejs/10.12.2/',[{initializeApp},A]=await Promise.all([import(F+'firebase-app.js'),import(F+'firebase-auth.js')]),a=A.getAuth(initializeApp({...${JSON.stringify(CONFIG)},...(location.hostname==='hrsmart.app.br'?{authDomain:'hrsmart.app.br'}:{})}));await A.setPersistence(a,A.inMemoryPersistence);b.disabled=false;r.textContent='';
const abre=()=>location.replace('./?instalar#v='+(${!!M}&&!matchMedia('(pointer:coarse)').matches?'caixa':'painel'));b.onclick=async()=>{b.disabled=true;r.textContent='Entrando…';try{const p=new A.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});const x=await A.signInWithPopup(a,p),q=await fetch('api/dono',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:await x.user.getIdToken()})}),j=await q.json();if(!q.ok)throw Error(j.erro);if(j.pin||j.gmail){r.textContent='';b.hidden=true;const f=document.getElementById('f');f.hidden=false;document.getElementById('fp').hidden=!j.pin;document.getElementById('fg').hidden=!j.gmail;(j.pin?f.pin:f.em).focus();f.onsubmit=async ev=>{ev.preventDefault();const k=f.querySelector('button');if(k.disabled)return;k.disabled=true;r.textContent='';try{const q=await fetch('api/dono/pronto',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pin:f.pin.value,email:f.em.value})}),j=await q.json();if(!q.ok)throw Error(j.erro);abre()}catch(e){r.textContent=e.message;k.disabled=false}}}else abre()}catch(e){r.textContent=/popup-closed|cancelled/.test(e.code||'')?'':e.code==='auth/unauthorized-domain'?'Este endereço ainda não foi liberado no Firebase. Avise a HR Smart.':e.code?'Não deu para entrar. Tente de novo.':e.message;b.disabled=false}}}catch(e){r.textContent='Sem ligação com o Google. Recarregue a página.'}</script>`);
  }
  async entrarDono(d, loja, ip) {
    if (this.segura('d' + ip, 10, 6e5)) return J({ erro: 'Muitas tentativas. Aguarde alguns minutos.' }, 429);
    const email = await conferirToken(String(d.token || ''), this.env.CHAVES_LOGIN_TESTE ? JSON.parse(this.env.CHAVES_LOGIN_TESTE) : await chavesGoogle());
    // a HR Smart (admins do painel) entra em qualquer loja com o próprio Gmail; na loja com marca pronta, é ela quem faz nascer
    const dono = email && this.existe && email === this.meta('emailDono'), hr = email && !dono && (await adminHR(String(d.token), this.env)).email === email;
    if (!dono && !hr) return J({ erro: 'Este Gmail não tem acesso a esta loja.' }, 403);
    const M = MARCAS[loja];
    if (hr && this.S && !this.S.exemplo) return J({ erro: 'Esta loja já está em uso: só o dono entra. A HR Smart faz os ajustes pelo app dela.' }, 403);   // vendas, clientes e pagamentos são do dono (pedido do Hangel, 29/12)
    if (!this.existe) {
      await this.criar({ loja, nome: M.nome, ramo: M.ramo }); this.meta('chaveDono', null); if (M.treino) this.meta('inicio', { nome: M.nome, ramo: M.ramo, pin: 'BARAO123', exemplo: 1 }); else this.meta('semPin', 1);
      await this.env.LOJA.get(this.env.LOJA.idFromName('_livro')).livro({ loja, nome: M.treino ? M.curto : M.nome, em: Date.now() });
    }
    if (this.cheia()) return J({ erro: 'Aparelhos demais. Desconecte os antigos.' }, 403);
    return J({ ok: true, pin: !!this.meta('semPin') && !this.S, gmail: !!hr && !(M && M.treino) && !this.meta('emailDono') }, 200, { 'Set-Cookie': this.biscoito('pc_eq', await this.novaSessao(hr ? 'HR Smart' : 'Dono', 'dono'), loja, 31536000) });
  }
  // primeira entrada: o PIN do dono e, se já souber, o Gmail dele. Trocar o Gmail depois continua só no /admin/
  donoPronto(d, c) {
    if (c.papel !== 'dono') return J({ erro: 'Entre de novo.' }, 403);
    const email = String(d.email || '').trim().toLowerCase(); if (email && !MAIL.test(email)) return J({ erro: 'Confira o Gmail do dono.' }, 400);
    if (this.meta('semPin') && !this.S) {
      const p = String(d.pin || '').trim().toUpperCase(); if (!PIN8.test(p)) return J({ erro: 'O PIN precisa ter 8 caracteres, com letras e números.' }, 400); if (new Set(p).size < 4 || p === 'BARAO123') return J({ erro: 'Escolha um PIN menos fácil de adivinhar.' }, 400);
      this.meta('inicio', { ...this.meta('inicio'), pin: p }); this.meta('semPin', null);
    }
    if (email && !this.meta('emailDono')) this.meta('emailDono', email); return J({ ok: true });
  }

  async entrar(req, u, loja, chave, ip, base) {
    const v = /^[a-z]{3,12}$/.test(u.searchParams.get('v') || '') ? u.searchParams.get('v') : 'painel';
    if (this.segura('e' + ip, 30, 6e5)) return HTML('Aguarde', '<h1>Muitas tentativas</h1><p>Espere alguns minutos.</p>', 429);
    const papel = /^[a-f0-9]{40}$/.test(chave) ? chave === this.meta('chaveEquipe') ? 'equipe' : await resumo(chave) === this.meta('chaveDono') ? 'dono' : '' : '';
    if (!papel) return HTML('Link vencido', '<h1>Este link não vale mais</h1><p>Peça um link novo ao dono da loja.</p>', 403);
    if (req.method !== 'POST') { const c = await this.quem(req); if (c.eq && (c.papel === 'dono' || papel === 'equipe')) return new Response(null, { status: 302, headers: { Location: base + '#v=' + v } }); // já ligado
      return HTML('Ligar aparelho', `<h1>Ligar este aparelho</h1><p>${esc(this.meta('nome'))} · ${papel === 'dono' ? 'acesso do dono' : 'acesso da equipe'}. O dono pode desconectar quando quiser.</p><form method="post"><label for="n">Nome do aparelho</label><input id="n" name="n" maxlength="30" required value="${esc((u.searchParams.get('n') || '').slice(0, 30))}" placeholder="Ex.: celular da Ana" autocomplete="off"><button>Ligar</button></form>`); }
    const f = await req.formData(), nome = String(f.get('n') || '').trim().slice(0, 30) || 'Aparelho';
    if (this.cheia()) return HTML('Limite', '<h1>Aparelhos demais</h1><p>Desconecte os antigos em QR e apps da equipe.</p>', 403);
    const t = await this.novaSessao(nome, papel);
    if (papel === 'dono') this.meta('chaveDono', null); // o link do dono liga um aparelho só
    return new Response(null, { status: 303, headers: { Location: base + '#v=' + v, 'Set-Cookie': this.biscoito('pc_eq', t, loja, 31536000), 'Cache-Control': 'no-store' } });
  }

  // fotos grandes saem do estado e viram arquivo: o aparelho recebe só o endereço
  async tiraFotos(o) {
    if (typeof o === 'string') {
      const m = o.length > 1500 && /^data:image\/(png|jpe?g|webp|gif);base64,/.exec(o); if (!m) return o; if (o.length > 2.4e6) throw new Grande();
      let b; try { b = Uint8Array.from(atob(o.slice(m[0].length)), x => x.charCodeAt(0)); } catch (e) { return ''; }
      const tipo = m[1] === 'jpg' ? 'jpeg' : m[1], nome = (await resumo(o)).slice(0, 24) + '.' + (tipo === 'jpeg' ? 'jpg' : tipo); this.sql.exec('INSERT INTO foto(nome,tipo,em,b) VALUES(?,?,?,?) ON CONFLICT(nome) DO UPDATE SET em=excluded.em', nome, tipo, Date.now(), b); return 'mimg/' + nome;
    }
    if (o && typeof o === 'object') for (const k of Object.keys(o)) { const v = o[k]; if (v && (typeof v === 'object' || typeof v === 'string' && v.length > 1500)) o[k] = await this.tiraFotos(v); }
    return o;
  }
  async daEquipe(d, c) {
    if (this.segura('q' + c.sid, 400, 6e4)) return J({ erro: 'Aguarde um pouco' }, 429);
    if (d.dif) await this.tiraFotos(d.dif); else { await this.tiraFotos(d.estado); await this.tiraFotos(d.baseEstado); }
    // daqui para baixo não há espera: dois aparelhos nunca se misturam no meio
    const vale = s => obj(s) && obj(s.loja) && ['produtos', 'mesas', 'pedidos', 'vendas'].every(k => Array.isArray(s[k]));
    if (!this.S) { if (!vale(d.estado) || c.papel !== 'dono') return J({ erro: 'Abra primeiro no aparelho do dono' }, 409); this.mudar(d.estado); this.meta('inicio', null); this.meta('limpaEm', Date.now() + 864e5); this.agenda(); return J({ ver: this.ver, estado: this.S }); }
    // o aparelho não viu a resposta (internet caiu no meio) e mandou de novo o mesmo envio: já está aplicado, não desconta o estoque outra vez
    const eid = /^[a-z0-9]{10,24}$/.test(d.id) ? d.id : ''; if (eid) { if (!this.temEnv) { this.sql.exec('CREATE TABLE IF NOT EXISTS envio(id TEXT PRIMARY KEY, em INTEGER) WITHOUT ROWID'); this.temEnv = 1; } if (this.sql.exec('SELECT 1 FROM envio WHERE id=?', eid).toArray().length) return J({ ver: this.ver, estado: this.mostra(c), ja: 1 }); }
    const veio = () => { if (eid) this.sql.exec('INSERT OR IGNORE INTO envio(id,em) VALUES(?,?)', eid, Date.now()); };
    if (!d.dif) {   // aparelho que mandou a loja inteira
      const b = obj(d.baseEstado) ? d.baseEstado : null; if (!b) return J({ semBase: true, erro: 'versão antiga', ver: this.ver }, 409); if (!vale(d.estado)) return J({ erro: 'dados' }, 400);
      this.mudar(protege(this.S, merge3(b, d.estado, this.S), c.papel)); veio(); return J({ ver: this.ver, dif: c.papel === 'dono' ? dif(d.estado, this.S) : dif(semDono(d.estado), semDono(this.S)) });
    }
    const de = Number(d.base), t = this.diario.desde(de > this.ver ? -1 : de); if (!obj(d.dif) || !obj(d.dif.m || {})) return J({ erro: 'dados' }, 400); if (!t && !obj(d.volta)) return J({ semBase: true, erro: 'versão antiga', ver: this.ver }, 409);
    const { S: novo, trocas } = juntaDif(this.S, d.dif, t ? baseDe(this.S, t, this.ix) : baseDaVolta(d.dif, d.volta), merge3, numeroLivre); if (!vale(novo)) return J({ erro: 'dados' }, 400);
    if (!this.S.ens && novo.ens) delete novo.ens;   // resposta atrasada de um aparelho não reabre o ensaio
    this.mudar(protege(this.S, novo, c.papel)); veio(); const t2 = t && this.diario.desde(de);
    return J({ ver: this.ver, ...(t2 ? { dif: parteEquipe(this.S, comEco(t2, d.dif), this.ix, !d.p, c.papel !== 'dono') } : { estado: this.mostra(c) }), ...(trocas.length ? { trocas } : {}) });
  }
  // ensaio da equipe: cópia inteira antes, e a volta no fim. A cópia do ensaio fica guardada até o próximo, para o caso de ter entrado venda de verdade
  /* A HR Smart ajusta a loja e comanda o ensaio sem receber vendas, clientes nem pagamentos (hr.js). O acesso fica num cookie próprio, não mexe no aparelho da loja e vale 12 horas */
  async portaHR(req, loja, ip) {
    const d = await corpo(req, 2e4), ck = cookies(req).pc_hr || ''; let s = /^[a-f0-9]{64}$/.test(ck) ? this.sql.exec("SELECT id,em FROM sessao WHERE h=? AND papel='hr'", await resumo(ck)).toArray()[0] : null, h = {};
    if (s && Date.now() - s.em > 432e5) s = null; if (s) this.anota(req, { ...s, nome: 'HR Smart', papel: 'hr' });
    if (!s) {
      if (!d.token) return J({ erro: 'entrar' }, 401); if (this.segura('hr' + ip, 20, 6e5)) return J({ erro: 'Muitas tentativas. Aguarde alguns minutos.' }, 429);
      const email = await conferirToken(String(d.token), this.env.CHAVES_LOGIN_TESTE ? JSON.parse(this.env.CHAVES_LOGIN_TESTE) : await chavesGoogle()); if (!email || (await adminHR(String(d.token), this.env)).email !== email) return J({ erro: 'Este Gmail não é da HR Smart.' }, 403);
      for (const x of this.sql.exec("SELECT id FROM sessao WHERE papel='hr' AND em<?", Date.now() - 432e5).toArray()) this.tiraSessao(x.id); if (this.cheia()) return J({ erro: 'Aparelhos demais nesta loja. O dono precisa desconectar os antigos.' }, 403);
      const t = await this.novaSessao('HR Smart', 'hr'); s = { id: this.sql.exec('SELECT id FROM sessao WHERE h=?', await resumo(t)).one().id }; this.anota(req, { ...s, nome: 'HR Smart', papel: 'hr' }); h = { 'Set-Cookie': this.biscoito('pc_hr', t, loja, 43200) };
    }
    const ver = () => vista(this.S, { gmail: this.meta('emailDono') }), sim = x => J({ ok: true, ...x, v: ver() }, 200, h), nao = (erro, c = 409) => J({ erro }, c, h); if (!d.acao) return sim();
    if (this.segura('ha' + loja, 240, 6e5)) return nao('Aguarde um pouco.', 429); if (!this.S) return nao('A loja ainda não foi aberta.');
    if (d.acao === 'ajusta') { const r = ajusta(this.S, String(d.k || ''), d.v); if (r.erro) return nao(r.erro, 400); this.mudar(r.estado); return sim(); }
    if (d.acao === 'gmail') { const e = String(d.v || '').trim().toLowerCase(); if (this.meta('emailDono')) return nao('O Gmail do dono já está ligado.'); if (!MAIL.test(e)) return nao('Confira o Gmail do dono.', 400); this.meta('emailDono', e); return sim(); }   // só enquanto não tem; depois ninguém troca por aqui
    if (d.acao === 'comecar' || d.acao === 'acabar') { const r = this.ensaio(d); return r.ok ? sim() : new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } }); }
    if (d.acao === 'chama' || d.acao === 'pedidos') { if (!this.S.ens) return nao('O ensaio já terminou.'); const r = d.acao === 'chama' ? chamaEnsaio(this.S, typeof d.nome === 'string' ? d.nome : '') : movimento(this.S, d.n === 8 ? 8 : 3, numeroLivre); if (r.erro) return nao(r.erro); this.mudar(r.estado); return sim({ n: r.n }); }
    return nao('ação', 404);
  }
  ensaio(d) {
    if (!this.S) return J({ erro: 'Abra a loja primeiro' }, 409); this.sql.exec('CREATE TABLE IF NOT EXISTS ensaio(k TEXT, n INTEGER, v TEXT, PRIMARY KEY(k,n)) WITHOUT ROWID');
    const poe = (k, S) => { const s = JSON.stringify(S); this.sql.exec('DELETE FROM ensaio WHERE k=?', k); for (let n = 0; n * PARTE < s.length; n++) this.sql.exec('INSERT INTO ensaio(k,n,v) VALUES(?,?,?)', k, n, s.slice(n * PARTE, (n + 1) * PARTE)); };
    if (d.acao === 'comecar') {
      if (this.S.ens) return J({ ok: true }); if (!this.S.exemplo && emMovimento(this.S)) return J({ erro: 'Feche as mesas, os pedidos e o caixa antes do ensaio' }, 409);
      this.ctx.storage.transactionSync(() => poe('antes', this.S)); this.mudar(comecaEnsaio(this.S, Date.now(), d.q)); return J({ ok: true });
    }
    if (d.acao !== 'acabar' || !this.S.ens) return J({ erro: 'O ensaio já terminou' }, 409);
    const l = this.sql.exec("SELECT v FROM ensaio WHERE k='antes' ORDER BY n").toArray(); if (!l.length) return J({ erro: 'Não achei a cópia da loja. Avise a HR Smart e não apague nada' }, 409);
    const antes = JSON.parse(l.map(x => x.v).join('')), rel = resultado(this.S); this.ctx.storage.transactionSync(() => poe('ensaio', this.S)); this.mudar(voltaEnsaio(antes, this.S, rel)); return J({ ok: true });
  }
  doCliente(d, c, ip) {
    if (!c.cli) return J({ erro: 'Recarregue a página e tente de novo.' }, 403); if (!this.S) return J({ erro: 'vazia' }, 409);
    const na = this.naMesa(c); if (this.segura('p' + c.cli, 240, 6e5) || this.segura((na ? 'pm' : 'p') + ip, na ? 60000 : 600, 6e5)) return J({ erro: 'Muitas ações seguidas. Aguarde um pouco.' }, 429);
    const dd = d.dif ? d.dif : obj(d.estado) ? dif(obj(d.baseEstado) ? d.baseEstado : {}, d.estado) : null; if (!obj(dd)) return J({ erro: 'dados' }, 400);
    const n = pedidosNovos(this.S, dd, c); if (n && (this.segura('n' + c.cli, na ? 12 : 6, 6e5) || this.segura(['i', 'im', 'ia'][na] + ip, [30, 400, 8000][na], 6e5))) return J({ erro: 'Muitos pedidos seguidos. Aguarde alguns minutos ou fale com a loja.' }, 429);
    const { estado, recusas, trocas } = aplicaCliente(this.S, dd, c); this.mudar(estado); const de = d.dif ? Number(d.base) : -1, t = this.diario.desde(de > this.ver ? -1 : de); let r = null;
    if (t) { const x = obj(dd.m) && dd.m.pedidos, eco = x && !Array.isArray(x.s) && !Array.isArray(x.d) ? null : [...((x || {}).s || []).filter(obj).map(ch), ...((x || {}).d || []).map(String), ...trocas.map(y => 'i' + y.para)].filter(Boolean), pub = this.publica(de, t); if (!(x && !eco) && pub) r = ecoCliente(this.S, parteCliente(this.S, t, this.ix, c, pub, eco), dd, c); }
    return J({ ver: this.ver, ...(r ? { dif: { m: r.m, f: r.f } } : { estado: visaoRapida(this.S, this.ix, c) }), ...(recusas.length ? { recusas } : {}), ...(trocas.length ? { trocas } : {}) });
  }
  webSocketMessage() { } webSocketClose(ws) { this.sai(ws); try { ws.close(); } catch (e) { } } webSocketError(ws) { this.sai(ws); }

  /* --- limpeza diária --- */
  async alarm() {
    this.alarme = 0; if (!this.S) return; await this.demorou(); await this.pixPend(); const t = Date.now(); if (this.S.ens) this.meta('limpaEm', t + 18e5); if (t < (this.meta('limpaEm') || 0)) return this.agenda();
    const r = separaVelhos(this.S, t);
    if (r) { for (const [k, x] of r.fora) this.sql.exec('INSERT OR REPLACE INTO velho(k,i,em,v) VALUES(?,?,?,?)', k, x.id + '@' + (x.em || t), x.em || t, JSON.stringify(x)); this.mudar(r.estado); }   // com a hora: número de pedido se repete de uma noite para outra
    if (this.meta('mpToken')) { this.pixT(); this.sql.exec('DELETE FROM pix WHERE em<?', t - 90 * 864e5); }
    if (this.sql.exec("SELECT 1 FROM sqlite_master WHERE name='envio'").toArray().length) this.sql.exec('DELETE FROM envio WHERE em<?', t - 15 * 864e5);
    this.sql.exec('DELETE FROM velho WHERE em<?', t - 5 * 365 * 864e5); for (const x of this.sql.exec('SELECT id FROM sessao WHERE visto<?', t - 180 * 864e5).toArray()) this.tiraSessao(x.id); this.sql.exec("DELETE FROM aviso WHERE sid='' AND em<?", t - 30 * 864e5);
    const usa = JSON.stringify([this.S.marca, this.S.produtos, this.S.loja]); for (const { nome } of this.sql.exec('SELECT nome FROM foto WHERE em<?', t - 7 * 864e5).toArray()) if (!usa.includes(nome)) this.sql.exec('DELETE FROM foto WHERE nome=?', nome);
    this.meta('limpaEm', manha(t)); this.agenda();
  }
  // noites guardadas fora da memória, por período e em partes (relatórios)
  arquivo(u) {
    const q = n => Number(u.searchParams.get(n)) || 0, k = u.searchParams.get('k'), dep = u.searchParams.get('i') || ''; if (!['vendas', 'pedidos', 'pagamentos'].includes(k)) return J({ erro: 'dados' }, 400);
    this.sql.exec('CREATE INDEX IF NOT EXISTS velho_em ON velho(k,em,i)'); const l = this.sql.exec('SELECT i,em,v FROM velho WHERE k=? AND em>=? AND em<? AND (em>? OR i>?) ORDER BY em,i LIMIT 1500', k, q('de'), q('ate'), q('de'), dep).toArray(), f = l.length === 1500 ? l[1499] : null;
    return new Response(`{"l":[${l.map(x => x.v).join(',')}]${f ? `,"mais":${JSON.stringify({ de: f.em, i: f.i })}` : ''}}`, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...SEG } });
  }

  /* --- chamados só pelo admin (não têm rota pública) --- */
  async criar({ loja, nome, ramo, email }) {
    if (this.existe) return { erro: 'Essa loja já existe' }; const dono = sorteia(20), pin = pinDono(), hd = await resumo(dono);
    this.tabelas(); this.meta('loja', loja); this.meta('nome', nome); if (email) this.meta('emailDono', email); else this.meta('chaveDono', hd); this.meta('chaveEquipe', sorteia(20)); this.meta('inicio', { nome, ramo, pin }); return { dono, pin };
  }
  // loja que o painel cria com as respostas do cliente. O Gmail do cliente e o link da HR Smart valem juntos; começa fora do ar até a conferência
  async criarPronta({ loja, nome, ramo, email, ref, dados }) {
    if (this.existe && this.S) { if (this.meta('ref') !== ref) return { ocupada: 1 }; return { ...(await this.trocarDono()), repetida: 1 }; }
    if (this.existe && this.meta('ref') && this.meta('ref') !== ref) return { ocupada: 1 };
    const ja = this.existe && this.meta('ref') === ref ? this.meta('inicio') : null, sorte = (n, m) => n + crypto.getRandomValues(new Uint32Array(1))[0] % m, pin = ja ? ja.pin : pinDono(), usados = new Set();
    const equipe = dados.equipe.map(e => { const a = ja && ja.dados && ja.dados.equipe.find(x => x.nome === e.nome); let p; if (a) p = a.pin; else do p = String(sorte(1000, 9000)); while (usados.has(p)); usados.add(p); return { ...e, pin: p }; }), dono = sorteia(20), hd = await resumo(dono);
    if (!this.existe) this.tabelas(); this.meta('loja', loja); this.meta('nome', nome); this.meta('ref', ref); this.meta('emailDono', email || null); this.meta('chaveDono', hd); if (!this.meta('chaveEquipe')) this.meta('chaveEquipe', sorteia(20));
    this.meta('inicio', { nome, ramo, pin, dados: { ...dados, equipe } }); this.meta('pausada', 'preparo'); return { dono, pin, equipe, ...(ja ? { repetida: 1 } : {}) };
  }
  /* --- vigia: quanto esta loja já gastou do dia (o limite da Cloudflare zera à meia-noite UTC) --- */
  conta(k) { const d = Math.floor(Date.now() / 864e5); if (this.u.d !== d) this.u = { d, g: 0, r: 0, p: 0 }; if (k) this.u[k]++; const n = this.u.g + this.u.r + this.u.p; if (this.existe && (n - (this.uN || 0) >= 50 || n < (this.uN || 0))) { this.uN = n; this.meta('uso', this.u); } return this.u; }
  uso() { return this.conta(); }
  pulso() { if (!this.existe) this.tabelas(); this.meta('pulso', Date.now()); return this.meta('lojas') || {}; }   // grava de verdade: no limite do dia, é a gravação que para primeiro

  /* --- Pix que confirma sozinho (pix.js) --- */
  pixT() { if (!this.temPix) { this.sql.exec('CREATE TABLE IF NOT EXISTS pix(id TEXT PRIMARY KEY, k TEXT, r TEXT, ab INTEGER, valor INTEGER, quem TEXT, cli TEXT, mp TEXT, cod TEXT, em INTEGER, st TEXT, viu INTEGER)'); this.sql.exec("CREATE INDEX IF NOT EXISTS pix_st ON pix(st,em)"); this.temPix = 1; } }
  async pixRota(req, rota, c, u, loja, ip) {
    if (!this.S) return J({ erro: 'vazia' }, 409);
    if (this.S.loja.ensaio && rota !== 'api/pix/conta' && rota !== 'api/pix/aviso') return J({ erro: 'No ensaio, receba em dinheiro ou cartão' }, 409);
    if (rota === 'api/pix/conta') {
      if (c.papel !== 'dono') return J({ erro: 'só o dono' }, 403); if (this.segura('mpc' + c.sid, 12, 6e5)) return J({ erro: 'Aguarde um pouco' }, 429);
      if (req.method === 'POST') {
        const d = await corpo(req, 2e3); if (d.sair) { this.meta('mpToken', null); this.meta('mpNome', null); this.marcaPix(false); return J({ ok: true, ligado: false }); }
        const t = String(d.token || '').trim(); if (!/^(APP_USR|TEST)-[\w-]{20,200}$/.test(t)) return J({ erro: 'Este não parece o Access Token. Ele começa com APP_USR.' }, 400);
        const r = await mp(this.env, t, 'GET', '/users/me'); if (r.st === 0 || r.st >= 500) return J({ erro: 'O Mercado Pago não respondeu. Tente de novo em instantes.' }, 502); if (r.st !== 200 || !r.d.id) return J({ erro: 'O Mercado Pago não aceitou este código. Copie de novo.' }, 400);
        this.meta('mpToken', t); this.meta('mpNome', String(r.d.nickname || r.d.first_name || 'Conta ligada').slice(0, 40)); this.marcaPix(true);
      }
      return J({ ligado: !!this.meta('mpToken'), nome: this.meta('mpNome') || '' });
    }
    if (rota === 'api/pix/aviso') {   // o Mercado Pago chama. Não acredita em nada: só vai lá conferir uma cobrança que já existe aqui
      if (this.segura('mpa', 1200, 6e4)) return J({ ok: true }, 429); const d = req.method === 'POST' ? await corpo(req, 2e4).catch(() => ({})) : {}, n = String(u.searchParams.get('data.id') || u.searchParams.get('id') || d && d.data && d.data.id || ''); if (!/^\d{5,20}$/.test(n)) return J({ ok: true });
      this.pixT(); const x = this.sql.exec('SELECT * FROM pix WHERE mp=?', n).toArray()[0]; if (x) await this.pixConfere(x); return J({ ok: true });
    }
    if (!c.eq && !c.cli) return J({ erro: 'Recarregue a página e tente de novo.' }, 403); this.pixT();
    if (rota === 'api/pix/ver') {
      if (this.segura('mpv' + (c.sid || c.cli), 400, 6e5)) return J({ erro: 'Aguarde um pouco' }, 429); let x = this.sql.exec('SELECT * FROM pix WHERE id=?', String(u.searchParams.get('id') || '')).toArray()[0]; if (!x || !c.eq && x.cli !== c.cli) return J({ erro: 'não encontrei' }, 404);
      if (x.st === 'espera' && Date.now() - (x.viu || x.em) > 9000) { await this.pixConfere(x); x = this.sql.exec('SELECT * FROM pix WHERE id=?', x.id).toArray()[0]; } return J({ st: x.st, valor: x.valor / 100 });
    }
    if (rota !== 'api/pix' || req.method !== 'POST') return J({ erro: 'rota' }, 404);
    const tk = this.meta('mpToken'); if (!tk) return J({ erro: 'desligado', manual: 1 }, 409); const a = alvo(this.S, await corpo(req, 2e3), c); if (a.erro) return J({ erro: a.erro }, 400);
    const v = Math.round(a.valor * 100), cli = c.eq ? '' : c.cli, t = Date.now(); if (!v) return J({ erro: 'Confira o valor.' }, 400);
    const ja = a.k === 'balcao' ? null : this.sql.exec("SELECT id,cod,valor,em FROM pix WHERE st='espera' AND k=? AND r=? AND ab=? AND valor=? AND quem=? AND cli=? AND em>? LIMIT 1", a.k, a.r, a.ab, v, a.quem || '', cli, t - VALE + 5 * 6e4).toArray()[0]; if (ja) return J({ id: ja.id, cod: ja.cod, valor: ja.valor / 100, vence: ja.em + VALE });
    if (this.segura('mpn' + (c.sid || c.cli), c.eq ? 300 : 12, 6e5) || !c.eq && !this.naMesa(c) && this.segura('mpi' + ip, 30, 6e5)) return J({ erro: 'Muitas tentativas. Aguarde um pouco.' }, 429);
    const id = sorteia(8), r = await mp(this.env, tk, 'POST', '/v1/payments', cobranca({ valor: v / 100, ref: loja + ':' + id, nome: `${this.S.loja.nome}${a.k === 'mesa' ? ' mesa ' + a.r : a.k === 'pedido' ? ' pedido ' + a.r : ''}`.slice(0, 60), url: `${u.origin}/${loja}/api/pix/aviso`, vence: t + VALE }), id), cod = r.d && r.d.point_of_interaction && r.d.point_of_interaction.transaction_data && r.d.point_of_interaction.transaction_data.qr_code;
    if (r.st !== 201 && r.st !== 200 || !cod || !r.d.id) { if (r.st === 401 || r.st === 403) this.marcaErroPix(); return J({ erro: 'O Pix automático não respondeu.', manual: 1 }, 502); }
    this.sql.exec("INSERT INTO pix(id,k,r,ab,valor,quem,cli,mp,cod,em,st,viu) VALUES(?,?,?,?,?,?,?,?,?,?,'espera',0)", id, a.k, a.r, a.ab, v, a.quem || '', cli, String(r.d.id), String(cod).slice(0, 1000), t); this.agenda(); return J({ id, cod, valor: v / 100, vence: t + VALE });
  }
  marcaPix(on) { const l = { ...this.S.loja }; if (on) l.pixAuto = 1; else delete l.pixAuto; this.mudar({ ...this.S, loja: l }); }
  marcaErroPix() { const t = Date.now(); if (t - (this.meta('mpErro') || 0) < 6 * 36e5) return; this.meta('mpErro', t); this.ctx.waitUntil(this.avisar([{ para: 'equipe', titulo: 'Pix automático parou', texto: 'O Mercado Pago recusou o acesso. O dono precisa ligar de novo em Configurações.', tag: 'mperro', v: 'painel' }]).catch(() => { })); }
  async pixConfere(x) {
    const tk = this.meta('mpToken'), t = Date.now(); if (!tk) return; this.sql.exec('UPDATE pix SET viu=? WHERE id=?', t, x.id); const r = await mp(this.env, tk, 'GET', '/v1/payments/' + x.mp); if (r.st !== 200) return;
    if (!valePix(r.d, x, this.meta('loja') + ':' + x.id)) { if (['cancelled', 'rejected'].includes(r.d.status)) this.sql.exec("UPDATE pix SET st='venceu' WHERE id=? AND st='espera'", x.id); return; }
    // daqui para baixo não há espera: o aviso e a conferência juntos não lançam duas vezes
    const y = this.sql.exec('SELECT st FROM pix WHERE id=?', x.id).toArray()[0]; if (!y || y.st === 'pago') return; const { estado, avisa } = lanca(this.S, x, t); this.mudar(estado); this.sql.exec("UPDATE pix SET st='pago' WHERE id=?", x.id);
    if (avisa) this.ctx.waitUntil(this.avisar([{ para: 'equipe', titulo: 'Pix para conferir', texto: avisa.slice(0, 140), tag: 'px' + x.id, v: 'caixa' }]).catch(() => { }));
  }
  // se o aviso do Mercado Pago se perder, a loja vai lá conferir sozinha: a cada minuto nos 10 primeiros, depois a cada 5, até uma hora
  pixProx() { if (!this.meta('mpToken')) return []; this.pixT(); const t = Date.now(); return this.sql.exec("SELECT em,viu FROM pix WHERE st='espera' AND em>? LIMIT 60", t - 36e5).toArray().map(x => Math.max(x.viu || 0, x.em) + (t - x.em < 6e5 ? 6e4 : 3e5)); }
  async pixPend() { if (!this.meta('mpToken')) return; this.pixT(); const t = Date.now(); this.sql.exec("UPDATE pix SET st='venceu' WHERE st='espera' AND em<=?", t - 36e5); for (const x of this.sql.exec("SELECT * FROM pix WHERE st='espera' ORDER BY viu LIMIT 40").toArray()) if (Math.max(x.viu || 0, x.em) + (t - x.em < 6e5 ? 55e3 : 295e3) <= t) await this.pixConfere(x); }

  tem() { return this.existe; }
  aberta() { return !!this.S; }
  soDono() { return !!this.S && !this.S.exemplo && !!this.meta('emailDono'); }
  vazia() { return this.existe && !this.S && !this.sql.exec('SELECT COUNT(*) n FROM sessao').one().n; }
  // troca o Gmail e desconecta os aparelhos do dono anterior
  async trocarEmail(e) { if (!this.existe) return { erro: 'Loja não existe' }; if (this.meta('emailDono') !== e) { this.meta('emailDono', e); this.meta('chaveDono', null); for (const x of this.sql.exec("SELECT id FROM sessao WHERE papel='dono'").toArray()) { this.tiraSessao(x.id); this.derruba(x.id); } } return { ok: true }; }
  async trocarDono() { if (!this.existe) return { erro: 'Loja não existe' }; const dono = sorteia(20); this.meta('chaveDono', await resumo(dono)); return { dono }; }
  async situacao(p) { if (!this.existe) return { erro: 'Loja não existe' }; this.meta('pausada', p ? 1 : null); this.derruba(); return { pausada: p }; }
  async apagarTudo() { this.derruba(); await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); this.S = null; this.ver = 0; this.zera(); this.existe = false; this.temPix = this.temEnv = 0;   // as tabelas criadas na hora foram embora junto
  }
  async livro(x) { if (!this.existe) this.tabelas(); const l = this.meta('lojas') || {}; if (x) { if (x.sai) delete l[x.loja]; else if ('pausada' in x) { if (l[x.loja]) l[x.loja].pausada = x.pausada; } else l[x.loja] = { nome: x.nome, em: x.em, ...(x.ref ? { ref: x.ref, pausada: x.pausada } : {}) }; this.meta('lojas', l); } return l; }
}
