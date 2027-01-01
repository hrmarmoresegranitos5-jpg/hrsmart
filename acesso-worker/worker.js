// Registro de acesso aos sistemas da HR Smart (Marco Civil, Lei 12.965/2014, art. 15; Padrão HR, seção 1).
// Guarda quem entrou, em qual sistema e loja, quando e de qual endereço de internet (IP). Só isso. Some sozinho depois de 184 dias.
// POST /entra {sistema}                      quem está logado: o próprio sistema chama ao abrir. Nome, loja e papel vêm do login e do banco, nunca do que o aparelho diz
// Interno.entra(...)                         ligação direta do Pedido Certo (login próprio, sem Google). Não tem endereço na internet: só outro Worker nosso chama
// POST /ver {bid, de, ate, motivo, detalhe}  só administrador da HR Smart. Toda consulta fica anotada (quem, quando, qual loja e por quê)
// A loja não lê por aqui. Entregar a outra pessoa só com ordem judicial.
import { DurableObject, WorkerEntrypoint } from 'cloudflare:workers';
const DIA = 864e5, GUARDA = 184 * DIA, JANELA = 30 * 6e4; // voltou em menos de 30 min, do mesmo lugar: é o mesmo acesso, só muda a hora final
const SIS = ['barbearia', 'mercadinho', 'padaria', 'unhas', 'marmoraria', 'atelie', 'fotos', 'provedor', 'pedidocerto'];
export const MOTIVOS = ['dono', 'invasao', 'justica', 'conferencia'];
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), txt = b => JSON.parse(new TextDecoder().decode(b));
let chaves = null, ate = 0; const acs = new Map();

async function login(req, env) {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer /, ''), p = t.split('.'); if (p.length !== 3 || t.length > 5000) return null;
  try {
    const h = txt(b64(p[0])), c = txt(b64(p[1])), ag = Date.now() / 1000;
    if (h.alg !== 'RS256' || c.aud !== env.PROJETO || c.iss !== 'https://securetoken.google.com/' + env.PROJETO || !(c.exp > ag) || !(c.iat < ag + 300) || !c.sub) return null;
    if (!chaves || Date.now() > ate || !chaves.some(k => k.kid === h.kid)) { chaves = (await (await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')).json()).keys; ate = Date.now() + 36e5; }
    const k = chaves.find(x => x.kid === h.kid); if (!k) return null;
    const pk = await crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', pk, b64(p[2]), new TextEncoder().encode(p[0] + '.' + p[1])) ? { t, uid: c.sub, email: c.email ? String(c.email).toLowerCase() : 'anon_' + c.sub, certo: c.email_verified === true } : null;
  } catch { return null; }
}
const banco = (u, env, doc) => fetch(`https://firestore.googleapis.com/v1/projects/${env.PROJETO}/databases/(default)/documents/${doc}`, { headers: { authorization: 'Bearer ' + u.t } }); // com o login da pessoa: quem decide são as regras do banco
async function acesso(u, env) {
  const v = acs.get(u.uid); if (v && v.ate > Date.now()) return v;
  const r = await banco(u, env, 'acessos/' + encodeURIComponent(u.email)); if (!r.ok) return null;
  const f = (await r.json()).fields || {}, x = { bid: f.bid?.stringValue || '', papel: f.papel?.stringValue || '', ate: Date.now() + 36e5 }; if (!x.bid) return null;
  if (acs.size > 500) acs.clear(); acs.set(u.uid, x); return x;
}
async function admin(u, env) {
  if (!u.certo) return false; const r = await banco(u, env, 'hrsm/config'); if (!r.ok) return false;
  return ((await r.json()).fields?.admins?.arrayValue?.values || []).some(v => String(v.stringValue || '').toLowerCase() === u.email);
}

export default {
  async fetch(req, env) {
    const org = req.headers.get('origin') || '', pode = env.ORIGENS.split(',').includes(org), H = { 'access-control-allow-origin': pode ? org : 'null', vary: 'origin', 'cache-control': 'no-store' }, J = (o, st = 200) => Response.json(o, { status: st, headers: H });
    if (!pode) return J({ erro: 'origem' }, 403);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...H, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'authorization, content-type', 'access-control-max-age': '86400' } });
    const rota = new URL(req.url).pathname; if (req.method !== 'POST' || !['/entra', '/ver'].includes(rota)) return J({ erro: 'não existe' }, 404);
    try {
      const tx = await req.text(); if (tx.length > 1000) return J({ erro: 'tamanho' }, 413); let d; try { d = JSON.parse(tx); } catch { return J({ erro: 'formato' }, 400); }
      const u = await login(req, env); if (!u) return J({ erro: 'login' }, 401);
      const R = env.REGISTRO.get(env.REGISTRO.idFromName('hr'));
      if (rota === '/entra') {
        if (!SIS.includes(d?.sistema)) return J({ erro: 'sistema' }, 400);
        const a = await acesso(u, env); if (!a) return J({ erro: 'sem loja' }, 403);
        await R.entra({ sis: d.sistema, bid: a.bid, papel: a.papel, uid: u.uid, email: u.email, ip: req.headers.get('CF-Connecting-IP') || '' }); return J({ ok: true });
      }
      if (!await admin(u, env)) return J({ erro: 'só a HR Smart' }, 403);
      const bid = String(d.bid || ''), de = +d.de, fim = +d.ate; if (!/^[\w-]{2,80}$/.test(bid) || !(de > 0) || !(fim > de)) return J({ erro: 'loja ou período' }, 400);
      if (!MOTIVOS.includes(d.motivo)) return J({ erro: 'motivo' }, 400); const det = String(d.detalhe || '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, 160); if (d.motivo === 'justica' && det.length < 5) return J({ erro: 'Escreva o número do processo.' }, 400);
      return J(await R.ver({ bid, de, fim, motivo: d.motivo, det, quem: u.email, pc: d.sistema === 'pedidocerto' }));
    } catch (e) { console.error(e?.message || e); return J({ erro: 'agora não' }, 500); }
  },
};

// O Pedido Certo identifica o aparelho (nome que a equipe deu e código da sessão), não um e-mail
export class Interno extends WorkerEntrypoint {
  async entra(x) {
    const c = (v, n) => String(v || '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n), bid = c(x?.bid, 80), sid = c(x?.sid, 40); if (!/^[\w-]{2,80}$/.test(bid) || !sid) return false;
    await this.env.REGISTRO.get(this.env.REGISTRO.idFromName('hr')).entra({ sis: 'pedidocerto', bid, papel: c(x.papel, 20), uid: `pc:${bid}:${sid}`, email: c(x.nome, 60) || 'Aparelho', ip: c(x.ip, 60) }); return true;
  }
}

export class Registro extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.q = ctx.storage.sql;
    ctx.blockConcurrencyWhile(async () => {
      this.q.exec('CREATE TABLE IF NOT EXISTS acesso (id INTEGER PRIMARY KEY, sis TEXT, bid TEXT, papel TEXT, uid TEXT, email TEXT, ip TEXT, ini INTEGER, fim INTEGER)');
      this.q.exec('CREATE INDEX IF NOT EXISTS por_loja ON acesso (bid, ini)'); this.q.exec('CREATE INDEX IF NOT EXISTS por_uid ON acesso (uid, fim)'); this.q.exec('CREATE INDEX IF NOT EXISTS por_fim ON acesso (fim)');
      this.q.exec('CREATE TABLE IF NOT EXISTS consulta (id INTEGER PRIMARY KEY, bid TEXT, quem TEXT, motivo TEXT, det TEXT, em INTEGER)');
      if (await ctx.storage.getAlarm() === null) await ctx.storage.setAlarm(Date.now() + DIA);
    });
  }
  entra(x, ag = Date.now()) {
    const u = this.q.exec('SELECT id FROM acesso WHERE uid=? AND sis=? AND bid=? AND ip=? AND fim>? ORDER BY fim DESC LIMIT 1', x.uid, x.sis, x.bid, x.ip, ag - JANELA).toArray()[0];
    if (u) this.q.exec('UPDATE acesso SET fim=?, papel=? WHERE id=?', ag, x.papel, u.id);
    else this.q.exec('INSERT INTO acesso (sis,bid,papel,uid,email,ip,ini,fim) VALUES (?,?,?,?,?,?,?,?)', x.sis, x.bid, x.papel, x.uid, x.email, x.ip, ag, ag);
  }
  ver({ bid, de, fim, motivo, det, quem, pc }, ag = Date.now()) {
    const antes = this.q.exec('SELECT quem, motivo, em FROM consulta WHERE bid=? ORDER BY em DESC LIMIT 5', bid).toArray();
    this.q.exec('INSERT INTO consulta (bid,quem,motivo,det,em) VALUES (?,?,?,?,?)', bid, quem, motivo, det, ag);
    const l = this.q.exec("SELECT sis, papel, email, ip, ini, fim FROM acesso WHERE bid=? AND (sis='pedidocerto')=? AND fim>=? AND ini<? AND fim>=? ORDER BY ini DESC LIMIT 1001", bid, pc ? 1 : 0, de, fim, ag - GUARDA).toArray();
    return { lista: l.slice(0, 1000), mais: l.length > 1000, consultas: antes };
  }
  limpa(ag = Date.now()) { this.q.exec('DELETE FROM acesso WHERE fim<?', ag - GUARDA); this.q.exec('DELETE FROM consulta WHERE em<?', ag - 5 * 365 * DIA); }
  async alarm() { try { this.limpa(); } finally { await this.ctx.storage.setAlarm(Date.now() + DIA); } }
}
