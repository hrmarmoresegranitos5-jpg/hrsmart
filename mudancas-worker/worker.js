// hrsmart-mudancas (Cloudflare Worker): o Hangel pede uma mudança pelo Sexta-feira, ela é feita num ramo separado, o print volta e só publica com o toque dele.
// Quem fala com ele:  o app (sessão de 12 h, aberta com o login de admin do painel)  e  o robô do GitHub (sexta-mudanca.yml, provado pelo OIDC do GitHub, sem senha guardada).
// Quem faz a mudança: a tarefa em claude.ai/code/routines. Segredos na Cloudflare: ROTINA_URL e ROTINA_CHAVE. Sem eles, responde { falta: 1 }.
const PROJETO = 'hr-smart-barbearia', API_KEY = 'AIzaSyAIqfm-0E_aEMCpSFMURfrhifI1XFhqK1E'; // chave pública do Firebase
const REPO = 'hrmarmoresegranitos5-jpg/hrsmart', AUD = 'hrsmart-mudancas', HORA = 36e5, DIA = 24 * HORA;
const ORIGENS = ['https://hrsmart.app.br', 'https://hrmarmoresegranitos5-jpg.github.io'];
// sistemas que podem mudar por aqui: só os que são páginas (o Pedido Certo e o provedor têm servidor próprio e ficam de fora)
export const SISTEMAS = { padaria: 'Padaria', mercadinho: 'Mercadinho', barbearia: 'Barbearia', unhas: 'Estúdio de unhas', olhar: 'Sobrancelhas e cílios', celulares: 'Loja de celulares', marmoraria: 'Marmoraria', atelie: 'Ateliê', fotos: 'Fotos na nuvem', video: 'Vídeo' };
// vídeo: o pedido vira um arquivo, não uma mudança no site. Vem em pedaços do robô, fica guardado aqui e só sai com a sessão do Hangel (docs/VIDEO-PELO-SEXTA.md)
const VIDEO = { dur: [15, 30, 60], jeito: ['deixa', '3d', 'telas'], voz: ['francisca', 'sexta', 'sem'], pedaco: 1.8e6, pedacos: 40 }, doVideo = v => ({ para: limpo(v?.para, 40) || 'HR Smart', dur: VIDEO.dur.includes(v?.dur) ? v.dur : 30, jeito: VIDEO.jeito.includes(v?.jeito) ? v.jeito : 'deixa', voz: VIDEO.voz.includes(v?.voz) ? v.voz : 'francisca' });
// galeria: o vídeo que ele guarda não vence. Entra o que foi feito por aqui (Gostei) e o que ele manda do celular, em pedaços, com a sessão dele. Soma com folga para o banco grátis (5 GB)
const GAL = { itens: 300, soma: 2.5e9, um: 54e6 }, B64 = /^[A-Za-z0-9+/]+=*$/;
const LIM = { dia: 20, abertos: 3, texto: 1200, print: 900e3, prints: 4, fotos: 3 }, ABERTO = ['enviado', 'fazendo', 'pronto', 'publicando'];
const PROIBIDO = /\b(senha|pin|cvv|cpf|token)\b.{0,30}?\b(?=\S*\d)\S{4,}|\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|\b\d{4}[ -]?\d{4}[ -]?\d{4}[ -]?\d{1,7}\b/i;
const limpo = (x, n) => String(x ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n), ruim = (s, m) => { throw [s, m]; };
// print que ele põe no pedido: o repositório é público, então a imagem só passa pelo GitHub trancada (AES-GCM). A chave nasce aqui, vai só no recado da tarefa e não fica guardada
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const fotosDe = b => { if (b.fotos === undefined) return []; if (!Array.isArray(b.fotos) || b.fotos.length > LIM.fotos || b.fotos.some(f => typeof f !== 'string' || !f.startsWith('/9j/') || f.length > LIM.print || !/^[A-Za-z0-9+/]+=*$/.test(f))) ruim(400, 'Um dos prints não serviu. Tire de novo'); return b.fotos; };
async function tranca(id, rod, l) { const k = crypto.getRandomValues(new Uint8Array(32)), ck = await crypto.subtle.importKey('raw', k, 'AES-GCM', false, ['encrypt']), o = []; for (const [i, f] of l.entries()) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(`${id}:${rod}:${i}`) }, ck, Uint8Array.from(atob(f), x => x.charCodeAt(0)))), j = new Uint8Array(12 + c.length); j.set(iv); j.set(c, 12); o.push(b64(j)); } return { chave: b64(k), l: o }; }
// diário do Hangel: cada conversa escreve com a chave pública (ferramentas/diario.mjs); a chave que abre nasce aqui, nunca sai, e o texto só volta com a sessão dele. No GitHub (ramo diario) fica tudo trancado
const DIARIO = `https://raw.githubusercontent.com/${REPO}/diario/diario.txt`, EC = { name: 'ECDH', namedCurve: 'P-256' };
async function abreLinha(priv, l) { const u = Uint8Array.from(atob(l), c => c.charCodeAt(0)), e = await crypto.subtle.importKey('raw', u.subarray(0, 65), EC, false, []), s = await crypto.subtle.deriveBits({ name: 'ECDH', public: e }, priv, 256), h = await crypto.subtle.importKey('raw', s, 'HKDF', false, ['deriveKey']), k = await crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: u.slice(0, 65), info: new TextEncoder().encode('diario-hr-1') }, h, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(65, 77) }, k, u.subarray(77)))); }
const hash = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');

// o cliente: só vê a mudança ligada a um pedido que o login dele consegue ler no banco. Quem decide é a regra do Firestore, não este servidor
async function doCliente(idToken, ped) {
  if (typeof idToken !== 'string' || !idToken || idToken.length > 5000) ruim(401, 'sem login'); if (!/^p[a-z0-9]{8,30}$/.test(ped || '')) ruim(400, 'pedido');
  const u = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken }) }); if (!(await u.json()).users?.[0]?.email) ruim(401, 'login inválido');
  const d = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents/hrsm_pedidos/${ped}`, { headers: { Authorization: 'Bearer ' + idToken } }); if (!d.ok) ruim(403, 'pedido de outra loja'); const f = (await d.json()).fields || {}; if (['pedidocerto', ''].includes(f.sistema?.stringValue || '') || f.tipo?.stringValue === 'teste') ruim(403, 'pedido');
}
async function adminHR(idToken) {   // só quem está em hrsm/config.admins (as regras do Firestore só deixam o admin ler)
  if (!idToken || typeof idToken !== 'string' || idToken.length > 5000) ruim(401, 'sem login');
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken }) }), u = (await r.json()).users?.[0], email = u?.email?.toLowerCase(); if (!email) ruim(401, 'login inválido');
  const d = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents/hrsm/config`, { headers: { Authorization: 'Bearer ' + idToken } }); if (!d.ok) ruim(403, 'não é da HR Smart');
  if (!((await d.json()).fields?.admins?.arrayValue?.values || []).some(v => String(v.stringValue || '').toLowerCase() === email)) ruim(403, 'não é da HR Smart');
}
// prova de que quem chama é o fluxo deste repositório, rodando no ramo da própria mudança
const de64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), json64 = s => JSON.parse(new TextDecoder().decode(de64(s)));
let chaves = null, chavesEm = 0;
async function doGitHub(req, id) {
  const [h, p, a] = (req.headers.get('Authorization') || '').replace(/^Bearer /, '').split('.'); if (!a) ruim(401, 'sem prova');
  let cab, c; try { cab = json64(h); c = json64(p); } catch { ruim(401, 'prova estragada'); } if (cab.alg !== 'RS256') ruim(401, 'prova');
  const acha = () => chaves?.find(k => k.kid === cab.kid); if (!acha() && Date.now() - chavesEm > 6e4 || Date.now() - chavesEm > 6 * HORA) { chaves = (await (await fetch('https://token.actions.githubusercontent.com/.well-known/jwks')).json()).keys; chavesEm = Date.now(); }
  const jwk = acha(); if (!jwk) ruim(401, 'chave desconhecida'); const k = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', k, de64(a), new TextEncoder().encode(h + '.' + p))) ruim(401, 'assinatura');
  const t = Date.now() / 1000; if (c.iss !== 'https://token.actions.githubusercontent.com' || c.aud !== AUD || c.exp < t || (c.nbf || 0) > t + 60) ruim(401, 'prova vencida');
  if (c.repository !== REPO || c.event_name !== 'push' || c.ref !== `refs/heads/pedido/${id}` || !String(c.workflow_ref).startsWith(REPO + '/.github/workflows/sexta-mudanca.yml@')) ruim(403, 'não é o fluxo certo');
}

export default {
  async fetch(req, env) {
    const org = req.headers.get('Origin') || '', cors = { 'Access-Control-Allow-Origin': new URL(req.url).pathname.startsWith('/cliente/') ? '*' : ORIGENS.includes(org) ? org : ORIGENS[0], 'Access-Control-Allow-Methods': 'POST,OPTIONS', 'Access-Control-Allow-Headers': 'content-type,authorization', 'Vary': 'Origin', 'Cache-Control': 'no-store' }, res = (o, s = 200) => Response.json(o, { status: s, headers: cors });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors }); if (req.method === 'GET' && new URL(req.url).pathname === '/diario/chave') { const x = await env.OBRA.get(env.OBRA.idFromName('hr')).fetch('https://obra/diario/chave', { method: 'POST', body: '{}' }); return res(await x.json(), x.status); } if (req.method !== 'POST') return res({ erro: 'só POST' }, 405);
    try {
      const rota = new URL(req.url).pathname, robo = rota.startsWith('/robo/'), cli = rota.startsWith('/cliente/'); if (cli) cors['Access-Control-Allow-Origin'] = '*'; if (!robo && !cli && !ORIGENS.includes(org)) ruim(403, 'origem');
      if (+req.headers.get('content-length') > (robo ? 11e6 : rota === '/novo' || rota === '/ajustar' ? 3e6 : rota === '/galeria/novo' ? 1e6 : rota === '/galeria/parte' ? 1.9e6 : 2e4)) ruim(413, 'grande demais'); const b = await req.json().catch(() => ruim(400, 'pedido estragado')); if (!b || typeof b !== 'object') ruim(400, 'pedido estragado');
      if (b.id !== undefined && !/^m[a-z0-9]{10,20}$/.test(b.id)) ruim(400, 'id');
      if (robo) await doGitHub(req, b.id); else if (cli) { await doCliente(b.idToken, b.ped); delete b.idToken; } else if (rota === '/entrar') { await adminHR(b.idToken); delete b.idToken; }
      const x = await env.OBRA.get(env.OBRA.idFromName('hr')).fetch('https://obra' + rota, { method: 'POST', body: JSON.stringify(b) }); return res(await x.json(), x.status);
    } catch (e) { if (Array.isArray(e)) return res({ erro: e[1] }, e[0]); console.log('erro', e?.message || e); return res({ erro: 'falhou agora' }, 500); }
  },
};

// Um lugar só com as mudanças em andamento. Uma ação por vez: dois toques não publicam nem pedem duas vezes.
export class Obra {
  constructor(ctx, env) { this.b = ctx.storage; this.env = env; this.ctx = ctx; this.vez = Promise.resolve(); }
  fetch(req) { const r = this.vez.then(() => this.faz(req)); this.vez = r.catch(() => { }); return r; }
  async faz(req) { try { return Response.json(await this.rota(new URL(req.url).pathname, await req.json())); } catch (e) { if (Array.isArray(e)) return Response.json({ erro: e[1] }, { status: e[0] }); console.log('obra', e?.stack || e); return Response.json({ erro: 'falhou agora' }, { status: 500 }); } }
  todos = async () => [...(await this.b.list({ prefix: 'm:' })).values()];
  fora = m => ({ ...m, atrasou: ['enviado', 'fazendo'].includes(m.est) && Date.now() - m.mexeu > (m.sis === 'video' ? 100 : 45) * 6e4 || this.presa(m) });
  presa = m => m.est === 'publicando' && Date.now() - m.mexeu > 15 * 6e4;   // aprovou e o robô não voltou: libera tentar de novo
  salva = m => { m.mexeu = Date.now(); return this.b.put('m:' + m.id, m); };
  async sessao(s) { if (!/^[a-f0-9]{64}$/.test(s || '')) ruim(401, 'entre de novo'); const v = await this.b.get('s:' + await hash(s)); if (!v || v < Date.now()) ruim(401, 'entre de novo'); }
  async chama(texto) {   // acorda a tarefa. Não repete sozinho: cada chamada que dá certo abre uma sessão nova
    if (!this.env.ROTINA_URL || !this.env.ROTINA_CHAVE) ruim(503, 'Falta ligar a chave das mudanças'); let r; try { r = await fetch(this.env.ROTINA_URL, { method: 'POST', headers: { Authorization: 'Bearer ' + this.env.ROTINA_CHAVE, 'anthropic-version': '2026-10-21', 'Content-Type': 'application/json' }, body: JSON.stringify({ text: texto }) }); } catch { ruim(502, 'Não consegui mandar agora. Tente de novo'); }
    if (r.status === 429) ruim(429, 'A cota acabou por agora. Tente mais tarde'); if (r.status === 401 || r.status === 404) ruim(503, 'A chave das mudanças parou de valer. Crie outra'); if (!r.ok) { console.log('rotina', r.status); ruim(502, 'Não consegui mandar agora. Tente de novo'); }
    return (await r.json().catch(() => ({}))).claude_code_session_url || '';
  }
  async limpa() {   // o que terminou some em 30 dias; o print, em 7
    for (const m of await this.todos()) { const d = Date.now() - m.mexeu; if (!await this.b.get('g:' + m.id) && (ABERTO.includes(m.est) ? d > 30 * DIA : d > 7 * DIA)) { await this.tiraPrints(m); await this.tiraVideo(m); await this.tiraFotos(m); } if (d > 30 * DIA) { await this.b.delete('m:' + m.id); if (m.ped) await this.b.delete('c:' + m.ped); } }
    for (const e of (await this.b.list({ prefix: 'e:' })).values()) if (Date.now() - e.em > DIA) await this.tiraItem(e);   // envio do celular que parou no meio
    for (const [k, v] of await this.b.list({ prefix: 's:' })) if (v < Date.now()) await this.b.delete(k); for (const k of (await this.b.list({ prefix: 'd:' })).keys()) if (k !== this.hoje()) await this.b.delete(k);
  }
  tiraItem = async g => { for (let i = 0; i < VIDEO.pedacos; i++) await this.b.delete(`v:${g.id}:${i}`); await this.b.delete(`p:${g.id}:0`); await this.b.delete('g:' + g.id); await this.b.delete('e:' + g.id); };
  poeGal = m => this.b.put('g:' + m.id, { id: m.id, t: m.titulo || limpo(m.falas?.[0], 60), para: m.video.para, dur: m.video.dur, mb: m.video.mb || 0, n: m.video.n, em: m.pub || Date.now(), de: 'aqui' });
  hoje = () => 'd:' + new Date(Date.now() - 3 * HORA).toISOString().slice(0, 10);
  async tiraPrints(m) { for (let i = 0; i < (m.prints || []).length; i++) { await this.b.delete(`p:${m.id}:${i}`); await this.b.delete(`a:${m.id}:${i}`); } if (m.prints?.length) { m.prints = []; m.antes = []; await this.b.put('m:' + m.id, m); } }
  async tiraVideo(m, de = 0) { for (const k of (await this.b.list({ prefix: `v:${m.id}:` })).keys()) if (+k.split(':')[2] >= de) await this.b.delete(k); if (!de && m.video?.n) { m.video.n = 0; await this.b.put('m:' + m.id, m); } }
  async tiraFotos(m) { for (let i = 0; i < LIM.fotos; i++) await this.b.delete(`f:${m.id}:${i}`); }
  async poeFotos(m, l) { await this.tiraFotos(m); for (const [i, d] of l.entries()) await this.b.put(`f:${m.id}:${i}`, d); }
  async conta() { const k = this.hoje(), n = await this.b.get(k) || 0; if (n >= LIM.dia) ruim(429, `Já foram ${LIM.dia} pedidos hoje. Continue amanhã`); return () => this.b.put(k, n + 1); }
  recado = (m, tx, f) => JSON.stringify({ id: m.id, ramo: 'pedido/' + m.id, sistema: m.sis, rodada: m.rod, pedido: tx, ...(f?.l.length ? { prints: { n: f.l.length, chave: f.chave } } : {}), ...(m.sis === 'video' ? { video: { para: m.video.para, segundos: m.video.dur, jeito: m.video.jeito, voz: m.video.voz }, regras: 'docs/VIDEO-PELO-SEXTA.md' } : {}), ...(m.rod > 1 ? { antes: m.falas.slice(0, -1) } : {}) });

  async chaveD() { let d = await this.b.get('dk'); if (!d) { const p = await crypto.subtle.generateKey(EC, true, ['deriveBits']); d = { priv: await crypto.subtle.exportKey('jwk', p.privateKey), pub: b64(new Uint8Array(await crypto.subtle.exportKey('raw', p.publicKey))) }; await this.b.put('dk', d); } return d; }
  async diario() {
    if (this.dia && Date.now() - this.dia.em < 6e4) return this.dia; const x = await fetch(DIARIO + '?' + Math.floor(Date.now() / 6e4)); if (x.status === 404) return { l: [] }; if (!x.ok) ruim(502, 'O diário não abriu agora'); const d = await this.chaveD(), k = await crypto.subtle.importKey('jwk', d.priv, EC, false, ['deriveBits']), m = new Map();
    for (const l of (await x.text()).split('\n').filter(l => l.length > 120 && l.length < 2e4).slice(-600)) try { const e = await abreLinha(k, l), a = (v, n) => (Array.isArray(v) ? v : []).slice(0, n).map(t => limpo(t, 220)).filter(Boolean); if (!/^[\w-]{3,60}$/.test(e.id || '') || !/^20\d\d-\d\d-\d\d$/.test(e.dia || '')) continue; m.set(e.id, { id: e.id, dia: e.dia, assunto: limpo(e.assunto, 90), cliente: limpo(e.cliente, 60), feito: a(e.feito, 12), falta: a(e.falta, 8), decidiu: a(e.decidiu, 8) }); } catch { }   // linha estragada ou de outra chave: pula
    return this.dia = { em: Date.now(), l: [...m.values()].sort((a, c) => c.dia.localeCompare(a.dia)).slice(0, 200) };
  }

  async galeria(r, b) {
    const itens = async () => [...(await this.b.list({ prefix: 'g:' })).values()];
    if (r === '') {   // os que ele já tinha guardado antes da galeria entram sozinhos
      for (const m of await this.todos()) if (m.sis === 'video' && m.est === 'publicado' && m.video?.n && !m.gal) { if (!await this.b.get('g:' + m.id)) await this.poeGal(m); m.gal = 1; await this.b.put('m:' + m.id, m); }
      return { l: (await itens()).sort((a, c) => c.em - a.em) };
    }
    if (!b.id) ruim(400, 'id'); const g = await this.b.get('g:' + b.id), nome = { t: limpo(b.t, 70), para: limpo(b.para, 40) || 'HR Smart' };
    if (r === '/novo') {
      if (g) return { ok: 1, ja: 1 }; if (await this.b.get('m:' + b.id)) ruim(409, 'id'); if (!nome.t) ruim(400, 'Falta o nome'); const by = Number(b.bytes); if (!(by > 1000)) ruim(400, 'O arquivo está vazio'); if (by > GAL.um || !Number.isInteger(b.n) || b.n < 1 || b.n > VIDEO.pedacos) ruim(413, 'Vídeo grande demais. O limite é 50 MB');
      const l = await itens(); if (l.length >= GAL.itens || l.reduce((s, x) => s + (x.mb || 0) * 1e6, by) > GAL.soma) ruim(409, 'A galeria está cheia. Apague algum vídeo'); if (b.capa && (typeof b.capa !== 'string' || b.capa.length > 7e5 || !b.capa.startsWith('/9j/') || !B64.test(b.capa))) ruim(400, 'capa');
      if (b.capa) await this.b.put(`p:${b.id}:0`, b.capa); await this.b.put('e:' + b.id, { id: b.id, ...nome, dur: Math.max(0, Math.min(3600, Math.round(Number(b.dur)) || 0)), mb: Math.round(by / 1e5) / 10, n: b.n, tipo: /^video\/(mp4|quicktime|webm)$/.test(b.tipo) ? b.tipo : 'video/mp4', deitado: b.deitado === true, capa: !!b.capa, em: Date.now(), de: 'celular' }); return { ok: 1 };
    }
    if (r === '/parte') { const e = await this.b.get('e:' + b.id); if (!e) { if (g) return { ok: 1 }; ruim(404, 'Comece de novo'); } if (!Number.isInteger(b.i) || b.i < 0 || b.i >= e.n || typeof b.d !== 'string' || !b.d || b.d.length > VIDEO.pedaco || !B64.test(b.d)) ruim(400, 'pedaço'); await this.b.put(`v:${e.id}:${b.i}`, b.d); return { ok: 1 }; }
    if (r === '/fim') { if (g) return g; const e = await this.b.get('e:' + b.id); if (!e) ruim(404, 'Comece de novo'); for (let i = 0; i < e.n; i++) if (!await this.b.get(`v:${e.id}:${i}`)) ruim(409, 'O vídeo não chegou inteiro. Tente de novo'); await this.b.put('g:' + e.id, e); await this.b.delete('e:' + e.id); return e; }
    if (r === '/larga') { const e = await this.b.get('e:' + b.id); if (e) await this.tiraItem(e); return { ok: 1 }; }
    if (r === '/apaga') { if (g) { await this.tiraItem(g); const m = await this.b.get('m:' + b.id); if (m) { m.video.n = 0; m.prints = []; await this.b.put('m:' + m.id, m); } } return { ok: 1 }; } if (!g) ruim(404, 'Esse vídeo não está mais na galeria');
    if (r === '/muda') { if (!nome.t) ruim(400, 'Falta o nome'); Object.assign(g, nome); await this.b.put('g:' + g.id, g); return g; }
    if (r === '/capa') { const d = await this.b.get(`p:${g.id}:0`); return d ? { d } : ruim(404, 'sem capa'); }
    if (r === '/video') { const d = Number.isInteger(b.i) && b.i >= 0 && b.i < g.n && await this.b.get(`v:${g.id}:${b.i}`); return d ? { d } : ruim(404, 'pedaço'); }
    ruim(404, 'rota');
  }

  async rota(r, b) {
    if (r === '/diario/chave') return { chave: (await this.chaveD()).pub };
    if (r === '/entrar') { const s = [...crypto.getRandomValues(new Uint8Array(32))].map(x => x.toString(16).padStart(2, '0')).join(''), ate = Date.now() + 12 * HORA; await this.b.put('s:' + await hash(s), ate); await this.limpa(); return { sessao: s, ate, ligado: !!(this.env.ROTINA_URL && this.env.ROTINA_CHAVE) }; }
    if (r.startsWith('/cliente/')) return this.cliente(r.slice(9), b); if (r.startsWith('/robo/')) return this.robo(r.slice(6), b);
    await this.sessao(b.sessao); const pega = async () => await this.b.get('m:' + b.id) || ruim(404, 'Não achei essa mudança');
    if (r === '/galeria' || r.startsWith('/galeria/')) return this.galeria(r.slice(8), b);
    if (r === '/diario') return { l: (await this.diario()).l };
    if (r === '/lista') return { l: (await this.todos()).sort((a, c) => c.em - a.em).slice(0, 30).map(this.fora), ligado: !!(this.env.ROTINA_URL && this.env.ROTINA_CHAVE) };
    if (r === '/novo') {
      const ja = b.id && await this.b.get('m:' + b.id); if (ja) return this.fora(ja);   // o mesmo toque mandado de novo não abre outra
      const tx = limpo(b.texto, LIM.texto), ped = /^p[a-z0-9]{8,30}$/.test(b.ped || '') ? b.ped : ''; if (!b.id) ruim(400, 'id'); if (ped) { const v = await this.b.get('m:' + await this.b.get('c:' + ped)); if (v && ABERTO.includes(v.est)) ruim(409, 'Esse pedido já está sendo feito'); } if (!Object.hasOwn(SISTEMAS, b.sis)) ruim(400, 'Esse sistema ainda não muda por aqui'); const vid = b.sis === 'video'; if (vid && ped) ruim(400, 'pedido'); if (tx.length < 8) ruim(400, 'Explique um pouco mais'); if (PROIBIDO.test(tx)) ruim(400, 'Senha, documento e cartão não vão no pedido');
      const ab = (await this.todos()).filter(m => ABERTO.includes(m.est)); if (ab.length >= LIM.abertos) ruim(409, `Já tem ${LIM.abertos} mudanças abertas. Publique ou desista de uma`); if (vid && ab.some(m => m.sis === 'video')) ruim(409, 'Já tem um vídeo sendo feito. Guarde ou desista dele antes');
      const ft = fotosDe(b), tr = ft.length ? await tranca(b.id, 1, ft) : null, mais = await this.conta(), m = { id: b.id, ...(tr ? { fotos: { n: ft.length } } : {}), sis: b.sis, est: 'enviado', passo: '', em: Date.now(), pedido: Date.now(), rod: 1, falas: [tx], prints: [], resumo: '', arvore: '', ...(ped ? { ped } : {}), ...(vid ? { video: doVideo(b.video) } : {}) }; m.tarefa = await this.chama('PEDIDO\n' + this.recado(m, tx, tr)); if (tr) await this.poeFotos(m, tr.l); await this.salva(m); if (ped) await this.b.put('c:' + ped, m.id); await mais(); return this.fora(m);
    }
    const m = await pega();
    if (r === '/print') { const p = Number.isInteger(b.i) && await this.b.get(`${b.antes ? 'a' : 'p'}:${m.id}:${b.i}`); return p ? { d: p } : ruim(404, 'sem print'); }
    if (r === '/ajustar') {
      if (b.rod !== m.rod) return this.fora(m); if (!['pronto', 'falhou'].includes(m.est) && !this.fora(m).atrasou) ruim(409, 'Espere ficar pronto para ajustar'); const tx = limpo(b.texto, LIM.texto); if (tx.length < 4) ruim(400, 'Diga o que ajustar'); if (PROIBIDO.test(tx)) ruim(400, 'Senha, documento e cartão não vão no pedido');
      const ft = fotosDe(b), tr = ft.length ? await tranca(m.id, m.rod + 1, ft) : null, mais = await this.conta(), n = { ...m, fotos: tr ? { n: ft.length } : null, rod: m.rod + 1, falas: [...m.falas, tx].slice(-8) }; n.tarefa = await this.chama('PEDIDO\n' + this.recado(n, tx, tr)); await this.poeFotos(m, tr?.l || []); Object.assign(m, n, { est: 'enviado', apro: null, pedido: Date.now(), passos: [], arquivos: [], codigo: [], conta: [0, 0], porArq: [], passo: '', arvore: '', erro: '' }); await this.salva(m); await mais(); return this.fora(m);
    }
    if (r === '/video') { const p = Number.isInteger(b.i) && b.i < (m.video?.n || 0) && await this.b.get(`v:${m.id}:${b.i}`); return p ? { d: p } : ruim(404, 'O vídeo não está mais guardado aqui'); }
    if (r === '/guardar') { if (m.sis !== 'video') ruim(400, 'não é vídeo'); if (m.est === 'publicado') return this.fora(m); if (m.est !== 'pronto') ruim(409, 'Ainda não está pronto'); Object.assign(m, { est: 'publicado', pub: Date.now(), passo: '', codigo: [] }); if (m.video.n) await this.poeGal(m); await this.salva(m); return this.fora(m); }
    if (r === '/publicar') {
      if (m.sis === 'video') ruim(400, 'Vídeo não vai para o site');
      if (m.est === 'publicado' || m.est === 'publicando' && !this.presa(m)) return this.fora(m); if (m.est !== 'pronto' && !this.presa(m)) ruim(409, 'Ainda não está pronta'); if (!m.arvore || b.arvore !== m.arvore) ruim(409, 'A mudança foi atualizada. Veja o print de novo');
      if (Date.now() - (m.espera || 0) > 6e4) await this.chama('ACORDAR\n' + JSON.stringify({ id: m.id, ramo: 'pedido/' + m.id }));   // o robô já parou de esperar: um envio vazio chama ele de volta
      m.est = 'publicando'; m.passo = ''; await this.salva(m); return this.fora(m);
    }
    if (r === '/desistir') { if (['publicando', 'publicado'].includes(m.est)) ruim(409, 'Essa já foi para publicar'); m.est = 'desistiu'; m.codigo = []; if (m.ped) await this.b.delete('c:' + m.ped); await this.tiraPrints(m); await this.tiraVideo(m); await this.tiraFotos(m); await this.salva(m); return this.fora(m); }
    ruim(404, 'rota');
  }
  // ---- cliente, pela página Funções novas: vê o que ficou pronto e responde. Erro interno, texto enviado e endereço da tarefa nunca saem daqui ----
  async cliente(r, b) {
    const id = await this.b.get('c:' + b.ped), m = id && await this.b.get('m:' + id); if (!m) return r === 'ver' ? { est: 'fazendo' } : ruim(404, 'Ainda não está pronta'); const est = ['pronto', 'publicado'].includes(m.est) ? m.est : m.est === 'publicando' ? 'pronto' : 'fazendo';
    const ver = () => est === 'fazendo' ? { est } : { est, arvore: m.arvore, resumo: m.resumo, onde: m.onde, prints: m.prints, antes: m.antes || [], apro: m.est === 'publicando' ? { ok: 1 } : m.apro || null, chave: m.chave || '' };
    if (r === 'ver') return ver(); if (r === 'foto') { const p = est !== 'fazendo' && Number.isInteger(b.i) && await this.b.get(`${b.antes ? 'a' : 'p'}:${m.id}:${b.i}`); return p ? { d: p } : ruim(404, 'sem foto'); }
    if (r === 'responde') { if (m.est !== 'pronto') ruim(409, 'Essa etapa já passou. Abra de novo'); if (!m.arvore || b.arvore !== m.arvore) ruim(409, 'A mudança foi atualizada. Veja as fotos de novo'); const t = limpo(b.texto, 600); if (!b.ok && t.length < 4) ruim(400, 'Conte o que ajustar'); if (PROIBIDO.test(t)) ruim(400, 'Senha, documento e cartão não vão no pedido'); m.apro = b.ok ? { ok: 1, em: Date.now() } : { t, em: Date.now() }; await this.b.put('m:' + m.id, m); return ver(); }
    ruim(404, 'rota');
  }
  // ---- robô do GitHub ----
  async robo(r, b) {
    const m = await this.b.get('m:' + b.id); if (!m) ruim(404, 'mudança desconhecida'); const arv = /^[a-f0-9]{40}$/.test(b.arvore || '') ? b.arvore : '';
    if (r === 'video') {   // um pedaço do arquivo por vez
      if (m.sis !== 'video' || ['desistiu', 'publicado'].includes(m.est) || Number(b.rodada) !== m.rod) return { est: 'velha' }; if (!Number.isInteger(b.i) || b.i < 0 || b.i >= VIDEO.pedacos || typeof b.d !== 'string' || !b.d || b.d.length > VIDEO.pedaco || !/^[A-Za-z0-9+/]+=*$/.test(b.d)) ruim(400, 'pedaço'); await this.b.put(`v:${m.id}:${b.i}`, b.d); return { ok: 1 };
    }
    if (r === 'fotos') { const n = m.fotos?.n || 0; if (!n || Number(b.rodada) !== m.rod || !ABERTO.includes(m.est)) return { l: [] }; const l = []; for (let i = 0; i < n; i++) { const d = await this.b.get(`f:${m.id}:${i}`); if (d) l.push(d); } return { l: l.length === n ? l : [] }; }   // já trancadas
    if (r === 'fotosok') { if (Number(b.rodada) === m.rod && m.fotos) { m.fotos.foi = 1; await this.b.put('m:' + m.id, m); await this.tiraFotos(m); } return { ok: 1 }; }
    if (r === 'estado') {
      const velhos = []; if (m.sis === 'video') for (const x of await this.todos()) if (x.sis === 'video' && x.id !== m.id && ['desistiu', 'publicado'].includes(x.est) && !x.limpo) { velhos.push(x.id); x.limpo = 1; await this.b.put('m:' + x.id, x); }   // ramos que já podem sair
      if (['desistiu', 'publicado'].includes(m.est)) return { est: m.est }; if (Number(b.rodada) !== m.rod) return { est: 'velha' };   // envio de uma rodada que ele já mandou refazer
      if (m.est === 'publicando' && arv === m.arvore) { m.espera = Date.now(); await this.b.put('m:' + m.id, m); return { est: m.est }; }   // voltou só para publicar o que ele já aprovou
      const est = ['fazendo', 'pronto', 'falhou'].includes(b.estado) ? b.estado : ruim(400, 'estado'); if (est === 'pronto' && !arv) ruim(400, 'arvore');
      Object.assign(m, { est, codigo: (Array.isArray(b.codigo) ? b.codigo : []).slice(0, 90).filter(l => Array.isArray(l) && (l[2] === '+' || l[2] === '-')).map(l => [limpo(l[0], 80), Number(l[1]) || 0, l[2], String(l[3] ?? '').replace(/[\u0000-\u0008\u000b-\u001f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, 160)]), conta: [0, 1].map(i => Math.max(0, Math.min(99999, Math.trunc(Number(b.conta?.[i])) || 0))), porArq: (Array.isArray(b.porArq) ? b.porArq : []).slice(0, 12).filter(Array.isArray).map(l => [limpo(l[0], 80), ...[1, 2].map(i => Math.max(0, Math.min(99999, Math.trunc(Number(l[i])) || 0)))]), passos: (Array.isArray(b.passos) ? b.passos : []).slice(-12).map(p => ({ t: limpo(p?.t, 120), em: Math.min(Number(p?.em) || Date.now(), Date.now()) })).filter(p => p.t), sinal: Date.now(), passo: limpo(b.passo, 120), chave: /^[a-z][A-Za-z0-9]{2,30}$/.test(b.chave || '') ? b.chave : '', ...(arv !== m.arvore ? { apro: null } : {}), titulo: limpo(b.titulo, 70), resumo: limpo(b.resumo, 500), onde: limpo(b.onde, 200), conferido: limpo(b.conferido, 300), falta: limpo(b.falta, 300), arquivos: (Array.isArray(b.arquivos) ? b.arquivos : []).slice(0, 40).map(a => limpo(a, 120)), erro: est === 'falhou' ? limpo(b.erro, 300) || 'Não deu certo' : '', arvore: est === 'pronto' ? arv : '' });
      if (est === 'fazendo' && m.sis === 'video' && typeof b.previa === 'string' && b.previa.length <= LIM.print && /^[A-Za-z0-9+/]+=*$/.test(b.previa)) { await this.b.put(`p:${m.id}:0`, b.previa); m.prints = ['Prévia']; m.previa = (m.previa || 0) + 1; }
      if (est === 'pronto') { await this.tiraPrints(m); const l = (Array.isArray(b.prints) ? b.prints : []).filter(p => typeof p?.d === 'string' && /^[A-Za-z0-9+/]+=*$/.test(p.d) && p.d.length <= LIM.print * 4 / 3).slice(0, LIM.prints); const serve = d => typeof d === 'string' && /^[A-Za-z0-9+/]+=*$/.test(d) && d.length <= LIM.print * 4 / 3; for (const [i, p] of l.entries()) { await this.b.put(`p:${m.id}:${i}`, p.d); if (serve(p.antes)) await this.b.put(`a:${m.id}:${i}`, p.antes); } m.antes = l.map(p => serve(p.antes) ? 1 : 0); m.prints = l.map(p => limpo(p.leg, 80)); if (!l.length) Object.assign(m, { est: 'falhou', erro: 'Veio sem o print da tela', arvore: '' }); m.espera = Date.now(); }
      if (est === 'pronto' && m.sis === 'video' && m.est === 'pronto') { const n = Number(b.video?.n); let tem = Number.isInteger(n) && n > 0 && n <= VIDEO.pedacos; for (let i = 0; tem && i < n; i++) tem = !!await this.b.get(`v:${m.id}:${i}`); if (tem) { m.video = { ...m.video, n, mb: Math.round((Number(b.video.bytes) || 0) / 1e5) / 10 }; await this.tiraVideo(m, n); } else Object.assign(m, { est: 'falhou', erro: 'O arquivo do vídeo não chegou inteiro', arvore: '' }); }
      await this.salva(m); return { est: m.est, ...(m.fotos ? m.fotos.foi ? { trancado: 1 } : { fotos: m.fotos.n } : {}), ...(velhos.length ? { apaga: velhos } : {}) };
    }
    if (r === 'espera') { m.espera = Date.now(); await this.b.put('m:' + m.id, m); return { est: m.est === 'publicando' && arv && arv !== m.arvore ? 'velha' : m.est }; }
    if (r === 'publicado') { if (m.est !== 'publicando' || arv !== m.arvore) ruim(409, 'não estava aprovada'); Object.assign(m, { est: 'publicado', passo: '', codigo: [], pub: Date.now(), versao: limpo(b.versao, 40) }); await this.salva(m); return { ok: 1 }; }
    if (r === 'naodeu') { if (m.est !== 'publicando') ruim(409, 'não estava publicando'); Object.assign(m, { est: 'falhou', arvore: '', erro: limpo(b.erro, 300) || 'Não consegui publicar' }); await this.salva(m); return { ok: 1 }; }
    ruim(404, 'rota');
  }
}
