// hrsmart-provedor: liga vários aparelhos na mesma demonstração, ao vivo, e mede a velocidade de verdade.
//   /sala/<código>  WebSocket. Cada código = um Durable Object com os dados de EXEMPLO daquela demonstração.
//   /baixar  /subir  /ping   teste de velocidade
// Sem login: o código tem 10 letras sorteadas e a sala se apaga 24 h depois do último uso. Não serve para dados de clientes reais.
//   /e/<provedor>   WebSocket do sistema de verdade (login obrigatório: empresa.js, regras.js)   /minhas  /hr   entrar e liberar provedores   /c  página do cliente (link com 22 letras sorteadas)   /s  pedido de instalação
import { DurableObject } from 'cloudflare:workers';
import { pessoa, daHR } from './login.js';
import { assinado, pronto } from './banco.js';
import { mail, limpo, DIAS_TESTE } from './empresa.js';
export { Empresa, Registro } from './empresa.js';

const COD = /^[2-9A-HJ-NP-Z]{10}$/, CHAVE = /^[a-z0-9]{1,16}(\/[A-Za-z0-9_-]{1,40})?$/, APAGA = 24 * 36e5;
const MAX = { aparelhos: 16, msg: 1_000_000, reg: 60_000, regs: 4000, total: 6_000_000, por10s: 120 }, BLOCO = 4 * 1024 * 1024;
let ruido;
const deixa = (req, env) => { const o = req.headers.get('Origin') || ''; return env.ORIGENS.split(',').includes(o) ? o : ''; };

// Mercado Pago: volta da autorização (o dono chega pelo navegador) e aviso de pagamento. Aqui não há Origin: quem protege é o código de uso único e a assinatura
async function banco(req, env, u) {
  const SL = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/, EM = async s => SL.test(s || '') && pronto(env) && await env.REGISTRO.get(env.REGISTRO.idFromName('geral')).tem(s) ? env.EMPRESA.get(env.EMPRESA.idFromName(s)) : null;
  if (u.pathname === '/mp/volta') {
    if (req.method !== 'GET') return new Response('', { status: 405 }); const st = (u.searchParams.get('state') || '').slice(0, 90), code = (u.searchParams.get('code') || '').slice(0, 200), e = await EM(st.split('.')[0]), ok = e && code ? await e.bancoVolta(code, st) : 0;
    return new Response(null, { status: 302, headers: { Location: `${env.ORIGENS.split(',')[0]}/provedor/sistema/?banco=${ok ? 'ok' : 'nao'}#/p/ajustes`, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
  }
  if (req.method !== 'POST') return new Response('', { status: 405 }); const id = u.searchParams.get('data.id') || ''; if (!/^[A-Za-z0-9]{1,40}$/.test(id) || !pronto(env)) return new Response('', { status: 200 });
  if (!await assinado(env, id, req)) return new Response('', { status: 401 }); const e = await EM(u.searchParams.get('s')); if (e) await e.bancoAviso(id); return new Response('', { status: 200 });
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url); if (u.pathname === '/mp/volta' || u.pathname === '/mp/aviso') return banco(req, env, u); const o = deixa(req, env); if (!o) return new Response('Provedor ao vivo', { status: u.pathname === '/' ? 200 : 403 });
    const h = { 'Access-Control-Allow-Origin': o, 'Vary': 'Origin', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: { ...h, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Max-Age': '86400' } });
    if (u.pathname === '/ping') return new Response('1', { headers: h });
    if (u.pathname === '/baixar') {
      if (!ruido) { ruido = new Uint8Array(BLOCO); const p = crypto.getRandomValues(new Uint8Array(65536)); for (let i = 0; i < BLOCO; i += 65536) ruido.set(p, i); }
      return new Response(ruido, { headers: { ...h, 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-store, no-transform' } });
    }
    if (u.pathname === '/subir' && req.method === 'POST') { let n = 0; if (req.body) for await (const p of req.body) { n += p.length; if (n > BLOCO) return new Response('', { status: 413, headers: h }); } return new Response(String(n), { headers: h }); }
    const J = (d, st = 200) => new Response(JSON.stringify(d), { status: st, headers: { ...h, 'Content-Type': 'application/json; charset=utf-8' } }), RG = () => env.REGISTRO.get(env.REGISTRO.idFromName('geral')), EM = s => env.EMPRESA.get(env.EMPRESA.idFromName(s));
    const e = u.pathname.match(/^\/e\/([a-z0-9][a-z0-9-]{1,38}[a-z0-9])$/)?.[1]; if (e && req.headers.get('Upgrade') === 'websocket') return await RG().tem(e) ? EM(e).fetch(new Request(req, { headers: (() => { const c = new Headers(req.headers); c.set('x-raiz', u.origin); return c; })() })) : J({ erro: 'não existe' }, 404);
    if ((u.pathname === '/c' || u.pathname === '/s') && req.method === 'POST') { if (Number(req.headers.get('Content-Length') || 0) > 6e4) return J({ erro: 'grande' }, 413); let b; try { b = JSON.parse((await req.text()).slice(0, 6e4)); } catch { return J({ erro: 'link' }, 400); } if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(b?.s || '') || !await RG().tem(b.s)) return J({ erro: 'link' }, 404); const r = await EM(b.s)[u.pathname === '/c' ? 'cliente' : 'site'](b, req.headers.get('CF-Connecting-IP') || '', u.origin); return J(r, r.erro === 'devagar' ? 429 : r.erro === 'link' ? 404 : 200); }
    if ((u.pathname === '/minhas' || u.pathname === '/hr' || u.pathname === '/teste' || u.pathname === '/convite') && req.method === 'POST') {
      if (Number(req.headers.get('Content-Length') || 0) > 1.4e5) return J({ erro: 'grande' }, 413); let b; try { b = JSON.parse((await req.text()).slice(0, 1.4e5)); } catch { return J({ erro: 'pedido errado' }, 400); }
      if (u.pathname === '/minhas') { const p = await pessoa(b.k, env); return p ? J({ email: p.email, l: await RG().minhas(p.email) }) : J({ erro: 'entrar' }, 401); }
      const apelido = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 38).replace(/-+$/, '');
      if (u.pathname === '/convite') {   // sem login só mostra o nome e a logo; aceitar pede login e o toque da pessoa
        const c = String(b.c || ''); if (!/^[A-Za-z0-9]{22}$/.test(c)) return J({ erro: 'link' }, 404); if (!b.aceite) { const v = await RG().convite(c); return J(v, v.erro ? 410 : 200); }
        const p = await pessoa(b.k, env); if (!p) return J({ erro: 'entrar' }, 401); const v0 = await RG().convite(c); if (v0.erro) return J(v0, 410); const r = await RG().aceita(c, p.email, apelido(v0.nome)); if (r.erro) return J(r, 410);
        await EM(r.slug).cria({ slug: r.slug, nome: r.nome, email: p.email, dono: r.dono, logo: r.logo, cor: r.cor, luz: r.luz }); if (r.ate) await EM(r.slug).prazo(r.ate); return J({ ok: 1, slug: r.slug, nome: r.nome, logo: r.logo || '' });
      }
      if (u.pathname === '/teste') {   // a pessoa se cadastra e entra na hora: 7 dias, contados aqui
        const p = await pessoa(b.k, env); if (!p) return J({ erro: 'entrar' }, 401); const nome = limpo(b.nome, 60), dono = limpo(b.dono, 40), cidade = limpo(b.cidade, 50), base = apelido(nome); let zap = String(b.zap || '').replace(/\D/g, ''); if (/^\d{10,11}$/.test(zap)) zap = '55' + zap;
        if (base.length < 3) return J({ erro: 'Escreva o nome do provedor.' }, 400); if (dono.length < 2) return J({ erro: 'Escreva o seu nome.' }, 400); if (!/^55\d{10,11}$/.test(zap)) return J({ erro: 'Confira o WhatsApp, com o DDD.' }, 400); if (cidade.length < 2) return J({ erro: 'Escreva a sua cidade.' }, 400); if (b.aceite !== true) return J({ erro: 'Marque que leu a privacidade e os termos.' }, 400);
        const r = await RG().testa({ nome, base, email: p.email, dono, zap, cidade, ip: req.headers.get('CF-Connecting-IP') || '' }); if (r.erro) return J({ erro: r.erro === 'ja' ? 'Este e-mail ou WhatsApp já usou o teste. Fale com a HR Smart.' : 'Muitos cadastros agora. Tente mais tarde.' }, r.erro === 'ja' ? 409 : 429);
        await EM(r.slug).cria({ slug: r.slug, nome, email: p.email, dono }); await EM(r.slug).prazo(r.ate); return J({ ok: 1, slug: r.slug, nome, ate: r.ate });
      }
      const p = await daHR(b.k, env); if (!p) return J({ erro: 'Só a HR Smart entra aqui.' }, 403);
      if (b.ac === 'nova') { const nome = limpo(b.nome, 60), email = String(b.email || '').trim().toLowerCase(), slug = apelido(nome); if (slug.length < 3) return J({ erro: 'Escreva o nome do provedor.' }, 400); if (!mail.test(email)) return J({ erro: 'Confira o e-mail do dono.' }, 400); if (!await RG().nova(slug, nome, email)) return J({ erro: 'Já existe um provedor com esse nome.' }, 409); await EM(slug).cria({ slug, nome, email, dono: b.dono }); return J({ ok: 1, slug }); }
      if (b.ac === 'convida') {
        const nome = limpo(b.nome, 60), dono = limpo(b.dono, 40); let zap = String(b.zap || '').replace(/\D/g, ''); if (/^\d{10,11}$/.test(zap)) zap = '55' + zap; if (apelido(nome).length < 3) return J({ erro: 'Escreva o nome do provedor.' }, 400); if (dono.length < 2) return J({ erro: 'Escreva o nome do dono.' }, 400); if (zap && !/^55\d{10,11}$/.test(zap)) return J({ erro: 'Confira o WhatsApp, com o DDD.' }, 400);
        const lg = String(b.logo || ''), hx = v => /^#[0-9a-f]{6}$/i.test(v || '') ? v : ''; if (lg && (lg.length > 1e5 || !/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(lg))) return J({ erro: 'Use outra imagem na logo.' }, 400);
        return J({ ok: 1, c: await RG().convida({ nome, dono, zap, dias: b.fixo ? 0 : DIAS_TESTE, d: lg ? { logo: lg, cor: hx(b.cor), luz: hx(b.luz) } : {} }) });
      }
      if (b.ac === 'cancela') { await RG().cancela(String(b.c || '')); return J({ ok: 1 }); }
      if (b.ac === 'lim') { if (!(await RG().todas()).some(q => q.slug === b.slug)) return J({ erro: 'Não achei.' }, 404); return J({ ok: 1, lim: await EM(b.slug).limite(b.n) }); }
      if (b.ac === 'liga') { const t = (await RG().todas()).some(q => q.slug === b.slug); if (!t) return J({ erro: 'Não achei.' }, 404); await RG().ativa(b.slug, !!b.v); await EM(b.slug).liga(!!b.v); return J({ ok: 1 }); }
      if (b.ac === 'prazo') { const q = (await RG().todas()).find(q => q.slug === b.slug); if (!q) return J({ erro: 'Não achei.' }, 404); const ate = b.fixo ? 0 : b.vence && env.TESTE_LOGIN === 'sim' ? Date.now() : Math.max(Date.now(), q.ate || 0) + DIAS_TESTE * 864e5; await RG().prazo(b.slug, ate); await EM(b.slug).prazo(ate); return J({ ok: 1, ate }); }
      const l = await RG().todas(); return J({ cv: await RG().convites(), l: await Promise.all(l.map(async q => ({ ...q, ...(await EM(q.slug).resumo()) }))) });
    }
    const c = u.pathname.match(/^\/sala\/([^/]+)$/)?.[1];
    if (c && COD.test(c) && req.headers.get('Upgrade') === 'websocket') return env.SALA.get(env.SALA.idFromName(c)).fetch(req);
    return new Response('', { status: 404, headers: h });
  },
};

export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.q = ctx.storage.sql; this.ritmo = new Map();
    this.q.exec('CREATE TABLE IF NOT EXISTS reg (k TEXT PRIMARY KEY, v TEXT NOT NULL, n INTEGER NOT NULL)'); this.q.exec('CREATE TABLE IF NOT EXISTS ap (id TEXT PRIMARY KEY, n INTEGER NOT NULL)');
  }
  um(s, ...a) { return this.q.exec(s, ...a).toArray()[0]; }
  existe() { return this.um('SELECT COUNT(*) c FROM reg').c > 0; }
  async fetch(req) {
    const nova = new URL(req.url).searchParams.get('nova') === '1', p = new WebSocketPair();
    if (this.ctx.getWebSockets().length >= MAX.aparelhos) { p[1].accept(); p[1].send('{"t":"cheia"}'); p[1].close(4001, 'cheia'); return new Response(null, { status: 101, webSocket: p[0] }); }
    if (!nova && !this.existe()) { p[1].accept(); p[1].send('{"t":"acabou"}'); p[1].close(4004, 'acabou'); return new Response(null, { status: 101, webSocket: p[0] }); }
    this.ctx.acceptWebSocket(p[1]); return new Response(null, { status: 101, webSocket: p[0] });
  }
  manda(o, menos) { const s = typeof o === 'string' ? o : JSON.stringify(o); for (const w of this.ctx.getWebSockets()) if (w !== menos && w.deserializeAttachment()) try { w.send(s); } catch { } }
  guarda(d) {
    const L = Object.entries(d || {}), ok = {}; let { c, s } = this.um('SELECT COUNT(*) c, COALESCE(SUM(LENGTH(v)),0) s FROM reg');
    for (const [k, v] of L) {
      if (!CHAVE.test(k)) continue; if (v === null) { this.q.exec('DELETE FROM reg WHERE k=?', k); ok[k] = null; continue; }
      if (typeof v !== 'string' || v.length > MAX.reg) continue; try { JSON.parse(v); } catch { continue; }
      if (c >= MAX.regs || s + v.length > MAX.total) break; c++; s += v.length;
      this.q.exec('INSERT INTO reg (k,v,n) VALUES (?1,?2,(SELECT COALESCE(MAX(n),0)+1 FROM reg)) ON CONFLICT(k) DO UPDATE SET v=?2', k, v); ok[k] = v;
    }
    return ok;
  }
  async webSocketMessage(w, m) {
    if (typeof m !== 'string' || m.length > MAX.msg) return w.close(1009, 'grande');
    const agora = Date.now(), r = this.ritmo.get(w) || { t: agora, n: 0 }; if (agora - r.t > 1e4) { r.t = agora; r.n = 0; } if (++r.n > MAX.por10s) return w.close(4008, 'rapido'); this.ritmo.set(w, r);
    let o; try { o = JSON.parse(m); } catch { return; } const eu = w.deserializeAttachment();
    if (o.t === 'oi') {
      const id = String(o.id || '').replace(/[^a-z0-9]/g, '').slice(0, 24); if (!id || eu) return;
      this.q.exec('INSERT OR IGNORE INTO ap (id,n) VALUES (?,(SELECT COALESCE(MAX(n),0)+1 FROM ap))', id); const n = this.um('SELECT n FROM ap WHERE id=?', id).n;
      for (const v of this.ctx.getWebSockets()) if (v !== w && v.deserializeAttachment()?.id === id) { v.serializeAttachment(null); v.close(4009, 'trocou'); }   // o mesmo aparelho voltou: fica só a ligação nova
      if (!this.existe()) this.guarda(o.d); const d = {}; for (const l of this.q.exec('SELECT k,v FROM reg ORDER BY n')) d[l.k] = l.v;
      w.serializeAttachment({ id, n, a: this.ap(o.a) }); w.send(JSON.stringify({ t: 'tudo', n, d, h: agora })); this.gente(); await this.ctx.storage.setAlarm(agora + APAGA); return;
    }
    if (!eu) return;
    if (o.t === 'muda') { const d = this.guarda(o.d); if (Object.keys(d).length) this.manda({ t: 'muda', d, de: eu.n, h: agora }, w); w.send(JSON.stringify({ t: 'ok', i: o.i | 0 })); return; }
    if (o.t === 'bate') { eu.a = this.ap(o.a); w.serializeAttachment(eu); const s = JSON.stringify({ t: 'bate', n: eu.n, a: eu.a }); this.manda(s, w); w.send(`{"t":"eco","i":${o.i | 0}}`); return; }
    if (o.t === 'fim') { this.manda({ t: 'acabou' }); for (const v of this.ctx.getWebSockets()) v.close(4004, 'acabou'); this.q.exec('DELETE FROM reg'); this.q.exec('DELETE FROM ap'); await this.ctx.storage.deleteAlarm(); }
  }
  // o que cada aparelho conta de si; só estes campos passam, e nada disso vai para o banco
  ap(a) { a = a || {}; const s = (v, n) => String(v ?? '').slice(0, n), num = v => Number.isFinite(+v) && v !== null && v !== '' ? +v : null, g = a.g && num(a.g[0]) != null && num(a.g[1]) != null ? [num(a.g[0]), num(a.g[1]), num(a.g[2]) || 0] : null; return { tp: s(a.tp, 12), te: s(a.te, 2), c: s(a.c, 40), ms: num(a.ms), dorme: a.dorme ? 1 : 0, g }; }
  gente() { this.manda({ t: 'gente', l: this.ctx.getWebSockets().map(w => w.deserializeAttachment()).filter(Boolean).map(({ n, a }) => ({ n, a })) }); }
  webSocketClose(w) { this.sai(w); } webSocketError(w) { this.sai(w); }
  sai(w) { this.ritmo.delete(w); const e = w.deserializeAttachment(); if (e) { w.serializeAttachment(null); this.manda({ t: 'saiu', n: e.n }, w); } }
  async alarm() { if (this.ctx.getWebSockets().length) return this.ctx.storage.setAlarm(Date.now() + APAGA); this.q.exec('DELETE FROM reg'); this.q.exec('DELETE FROM ap'); }
}
