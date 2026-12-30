// Um provedor de verdade = um banco só dele (Durable Object com SQLite). Ninguém entra sem login, e cada mudança passa pelas regras.
import { DurableObject } from 'cloudflare:workers';
import { pessoa } from './login.js';
import { le, confere, frase, pode } from './regras.js';
import { novaChave, valeInscricao, mandar } from '../pedidocerto-worker/avisos.js';   // o mesmo envio do Pedido Certo
import * as banco from './banco.js';
import { QUEM, recebe, novidades, proxima8, doDia } from './avisar.js';
const CHAVE = /^[a-z0-9]{1,16}(\/[A-Za-z0-9_-]{1,40})?$/, MAIL = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,120}\.[a-z]{2,20}$/, MAX = { ap: 60, msg: 1_000_000, reg: 120_000, regs: 400_000, por10s: 150, gente: 40 }, UM_ANO = 400 * 864e5;
const T = (v, n) => String(v ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n), VE = v => Object.fromEntries(['cob', 'din', 'rede', 'aj'].map(k => [k, v && v[k] ? 1 : 0]));

const junta = (a, p) => { const n = { ...a }; for (const [k, v] of Object.entries(p).slice(0, 60)) { if (k === '__proto__') continue; if (v && v.$x) delete n[k]; else if (v && typeof v.$d === 'number') n[k] = Math.max(0, Math.round(((+a[k] || 0) + v.$d) * 100) / 100); else n[k] = v; } return n; };

const VOLTA = new Set(['clientes', 'faturas', 'os', 'conv', 'caixas', 'est', 'planos', 'quedas', 'contas', 'ats', 'movs', 'acordos', 'cxs', 'docs', 'saiu', 'notas', 'chegou', 'creds', 'frases']);
const HIST = new Set(['faturas', 'os', 'movs', 'acordos', 'chegou', 'creds']);
const LK = /^[A-Za-z0-9]{22}$/, PARADO = 60 * 864e5;

export class Empresa extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.q = ctx.storage.sql; this.ritmo = new Map();
    for (const s of [...banco.TABELAS, 'CREATE TABLE IF NOT EXISTS reg (k TEXT PRIMARY KEY, v TEXT NOT NULL, n INTEGER NOT NULL)', 'CREATE INDEX IF NOT EXISTS regn ON reg (n)', 'CREATE TABLE IF NOT EXISTS fim (k TEXT PRIMARY KEY, n INTEGER NOT NULL)', 'CREATE INDEX IF NOT EXISTS fimn ON fim (n)', 'CREATE TABLE IF NOT EXISTS push (ep TEXT PRIMARY KEY, email TEXT NOT NULL, d TEXT NOT NULL, t INTEGER NOT NULL)', 'CREATE TABLE IF NOT EXISTS foto (id TEXT PRIMARY KEY, os TEXT NOT NULL, b TEXT NOT NULL)', 'CREATE TABLE IF NOT EXISTS lk (t TEXT PRIMARY KEY, c TEXT NOT NULL)', "CREATE INDEX IF NOT EXISTS regc ON reg (json_extract(v,'$.c'))", 'CREATE TABLE IF NOT EXISTS ap (id TEXT PRIMARY KEY, n INTEGER NOT NULL)', 'CREATE TABLE IF NOT EXISTS gente (email TEXT PRIMARY KEY, d TEXT NOT NULL)', 'CREATE TABLE IF NOT EXISTS aud (i INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL, q TEXT NOT NULL, k TEXT NOT NULL, a TEXT NOT NULL)', 'CREATE TABLE IF NOT EXISTS info (k TEXT PRIMARY KEY, v TEXT NOT NULL)', 'CREATE TABLE IF NOT EXISTS disp (id TEXT PRIMARY KEY, email TEXT NOT NULL, nm TEXT NOT NULL, t INTEGER NOT NULL, ult INTEGER NOT NULL, fora INTEGER NOT NULL DEFAULT 0)']) this.q.exec(s);
  }
  um(s, ...a) { return this.q.exec(s, ...a).toArray()[0]; }
  info(k, v) { if (v !== undefined) this.q.exec('INSERT INTO info (k,v) VALUES (?1,?2) ON CONFLICT(k) DO UPDATE SET v=?2', k, String(v)); return this.um('SELECT v FROM info WHERE k=?', k)?.v; }
  membro(e) { const r = this.um('SELECT d FROM gente WHERE email=?', e); return r ? { ...JSON.parse(r.d), email: e } : null; }
  seq() { return Math.max(this.um('SELECT COALESCE(MAX(n),0) n FROM reg').n, this.um('SELECT COALESCE(MAX(n),0) n FROM fim').n); }
  grava(k, s) { const n = this.seq() + 1; if (k.startsWith('clientes/')) { const c = k.slice(9), t = s && JSON.parse(s).lk; this.q.exec('DELETE FROM lk WHERE c=?', c); if (LK.test(t || '')) this.q.exec('INSERT OR IGNORE INTO lk (t,c) VALUES (?,?)', t, c); } if (s === null) { this.q.exec('DELETE FROM reg WHERE k=?', k); if (k.startsWith('fotos/')) this.q.exec('DELETE FROM foto WHERE id=?', k.slice(6)); this.q.exec('INSERT INTO fim (k,n) VALUES (?1,?2) ON CONFLICT(k) DO UPDATE SET n=?2', k, n); } else { this.q.exec('DELETE FROM fim WHERE k=?', k); this.q.exec('INSERT INTO reg (k,v,n) VALUES (?1,?2,?3) ON CONFLICT(k) DO UPDATE SET v=?2, n=?3', k, s, n); } }
  selo(u) { return [this.info('selo'), u.dono ? 1 : 0, ...['cob', 'din', 'rede', 'aj'].map(k => u.ve?.[k] ? 1 : 0)].join('.'); }   // mudou o acesso: o aparelho recebe tudo de novo
  reg(k) { const r = this.um('SELECT v FROM reg WHERE k=?', k); return r ? JSON.parse(r.v) : null; }
  anota(q, k, a) { if (a) this.q.exec('INSERT INTO aud (t,q,k,a) VALUES (?,?,?,?)', Date.now(), q, k, a); }
  // ---- chamadas da HR Smart (vêm do worker, que já conferiu quem pediu) ----
  async cria({ slug, nome, email, dono, logo, cor, luz }) { if (this.info('slug')) return false; this.info('slug', slug); this.info('ativa', '1'); this.q.exec('INSERT INTO gente (email,d) VALUES (?,?)', email, JSON.stringify({ id: 'g1', nome: T(dono, 40) || 'Dono', dono: 1, ve: VE({}) })); this.info('selo', crypto.randomUUID().slice(0, 8)); this.grava('empresa', JSON.stringify({ nome: T(nome, 60), ...(logo ? { logo, ...(cor && luz ? { cor, luz } : {}) } : {}) })); this.grava('tecs', '[]');
    for (const e of [['rot', 'Roteador', 'un'], ['onu', 'Aparelho da fibra (ONU)', 'un'], ['cabo', 'Cabo de fibra', 'm'], ['con', 'Conector', 'un']]) this.grava('est/' + e[0], JSON.stringify({ id: e[0], n: e[1], q: 0, min: 0, u: e[2] })); this.anota('HR Smart', 'empresa', 'Criou o sistema'); return true; }
  // ---- teste grátis: `ate` é quando acaba (0 = sem prazo). Quem conta é o servidor; mudar a data do aparelho não estica ----
  ate() { return Number(this.info('ate')) || 0; } vale() { const a = this.ate(); return this.info('ativa') === '1' && (!a || Date.now() < a); } fim() { const a = this.ate(); return a && Date.now() >= a ? 1 : 0; }
  derruba() { const m = JSON.stringify({ t: 'pausado', fim: this.fim() }); for (const w of this.ctx.getWebSockets()) { this.manda(w, m); w.close(4403, 'pausado'); } }
  async liga(v) { this.info('ativa', v ? '1' : '0'); if (!v) this.derruba(); }
  async prazo(ate) { this.info('ate', ate || 0); this.anota('HR Smart', 'empresa', ate ? 'Teste grátis até ' + new Date(ate - 108e5).toISOString().slice(0, 10).split('-').reverse().join('/') : 'Cliente fixo'); if (!this.vale()) this.derruba(); else for (const w of this.todos()) this.manda(w, { t: 'prazo', ate: ate || 0 }); }
  async resumo() { const n = c => this.um('SELECT COUNT(*) n FROM reg WHERE k LIKE ?', c + '/%').n; return { clientes: n('clientes'), equipe: this.um('SELECT COUNT(*) n FROM gente').n, ap: this.um('SELECT COUNT(*) n FROM disp WHERE fora=0 AND ult>?', Date.now() - PARADO).n, lim: this.lim(), ult: this.um('SELECT MAX(t) t FROM aud')?.t || 0, on: this.ctx.getWebSockets().filter(w => w.deserializeAttachment()).length, kb: Math.round(this.ctx.storage.sql.databaseSize / 1024) }; }
  // ---- aparelhos autorizados: cada pessoa usa até `lim`; 60 dias parado sai da conta ----
  lim(n) { if (n !== undefined) this.info('lim', Math.min(10, Math.max(1, n | 0)) || 3); return Number(this.info('lim')) || 3; }
  async limite(n) { const l = this.lim(n); this.anota('HR Smart', 'empresa', `Limite de ${l} por pessoa`); return l; }
  meus(email) { return this.q.exec('SELECT id,nm,t,ult FROM disp WHERE email=? AND fora=0 AND ult>? ORDER BY ult DESC', email, Date.now() - PARADO).toArray(); }
  tiraAp(id, quem) { const d = this.um('SELECT email,nm FROM disp WHERE id=? AND fora=0', id); if (!d) return false; this.q.exec('UPDATE disp SET fora=1 WHERE id=?', id); this.anota(quem, 'aparelho', `Desconectou ${d.nm} de ${this.membro(d.email)?.nome || d.email}`); for (const v of this.todos()) if (v.deserializeAttachment().id === id) { this.manda(v, { t: 'tirado' }); v.serializeAttachment(null); v.close(4403, 'tirado'); } return true; }
  // devolve o motivo para não entrar, ou nada quando pode
  aparelho(id, p, u, o, agora) {
    const d = this.um('SELECT email,fora FROM disp WHERE id=?', id); if (d?.fora) return { t: 'tirado' }; if (d?.email === p.email) { this.q.exec('UPDATE disp SET ult=? WHERE id=?', agora, id); return; }
    let l = this.meus(p.email); const lim = this.lim(); if (l.length >= lim && l.some(a => a.id === o.troca) && this.tiraAp(o.troca, u.nome)) l = this.meus(p.email); if (l.length >= lim) return { t: 'cheio', lim, l };
    const nm = T(o.a?.nm, 40) || T(o.a?.tp, 12) || 'Aparelho', primeiro = !this.um('SELECT 1 x FROM disp LIMIT 1'); this.q.exec('INSERT INTO disp (id,email,nm,t,ult,fora) VALUES (?1,?2,?3,?4,?4,0) ON CONFLICT(id) DO UPDATE SET email=?2, nm=?3, t=?4, ult=?4', id, p.email, nm, agora); this.anota(u.nome, 'aparelho', `Entrou com ${nm}`);
    if (!primeiro) { for (const v of this.todos()) if (this.membro(v.deserializeAttachment().email)?.dono) this.manda(v, { t: 'apnovo', q: u.nome, nm }); this.ctx.waitUntil(this.celular([{ tipo: 'aparelho', titulo: 'Aparelho novo entrou', texto: `${nm}. Não reconhece? Desconecte em Equipe.`, url: '#/p/equipe', tag: 'ap' + id }], p.email)); }
  }
  listaAp(w, e, u) { const on = new Set(this.todos().map(v => v.deserializeAttachment().id)); const l = (u.dono ? this.q.exec('SELECT id,email,nm,t,ult FROM disp WHERE fora=0 AND ult>? ORDER BY ult DESC LIMIT 200', Date.now() - PARADO).toArray() : this.meus(e.email).map(a => ({ ...a, email: e.email }))).filter(a => this.membro(a.email)).map(a => ({ ...a, q: this.membro(a.email).nome, on: on.has(a.id) ? 1 : 0, eu: a.id === e.id ? 1 : 0 })); this.manda(w, { t: 'aps', l, lim: this.lim() }); }
  // ---- ligação ----
  async fetch(req) {
    const raiz = req.headers.get('x-raiz'); if (raiz && raiz !== this.info('raiz')) this.info('raiz', raiz);   // endereço deste servidor, para o banco saber para onde voltar
    const p = new WebSocketPair(), t = this.ctx.getWebSockets(), sem = t.filter(w => !w.deserializeAttachment()); if (t.length >= MAX.ap && sem.length) sem[0].close(4001, 'cheia');
    if (!this.info('slug')) { p[1].accept(); p[1].send('{"t":"nada"}'); p[1].close(4404, 'nada'); } else this.ctx.acceptWebSocket(p[1]); return new Response(null, { status: 101, webSocket: p[0] });
  }
  manda(w, o) { try { w.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch { } }
  todos(menos) { return this.ctx.getWebSockets().filter(w => w !== menos && w.deserializeAttachment()); }
  async webSocketMessage(w, m) {
    if (typeof m !== 'string' || m.length > MAX.msg) return w.close(1009, 'grande'); const agora = Date.now(), r = this.ritmo.get(w) || { t: agora, n: 0 }; if (agora - r.t > 1e4) { r.t = agora; r.n = 0; } if (++r.n > MAX.por10s) return w.close(4008, 'rapido'); this.ritmo.set(w, r);
    let o; try { o = JSON.parse(m); } catch { return; } const e = w.deserializeAttachment();
    if (o.t === 'oi' || o.t === 'token') {
      const p = await pessoa(o.k, this.env); if (!p) { this.manda(w, { t: 'entrar' }); return w.close(4401, 'entrar'); } if (e && p.email !== e.email) return w.close(4401, 'entrar'); const u = this.membro(p.email); if (!u) { this.manda(w, { t: 'fora' }); return w.close(4403, 'fora'); } if (!this.vale()) { this.manda(w, { t: 'pausado', fim: this.fim() }); return w.close(4403, 'pausado'); }
      if (o.t === 'token') { if (e) { e.exp = p.exp; w.serializeAttachment(e); } return; } if (e) return;
      const id = String(o.id || '').replace(/[^a-z0-9]/g, '').slice(0, 24); if (!id) return; const barra = this.aparelho(id, p, u, o, agora); if (barra) { this.manda(w, barra); return w.close(4403, barra.t); } this.q.exec('INSERT OR IGNORE INTO ap (id,n) VALUES (?,(SELECT COALESCE(MAX(n),0)+1 FROM ap))', id); const n = this.um('SELECT n FROM ap WHERE id=?', id).n;
      for (const v of this.todos(w)) if (v.deserializeAttachment().id === id) { v.serializeAttachment(null); v.close(4009, 'trocou'); }
      w.serializeAttachment({ id, n, email: p.email, exp: p.exp, a: { tp: T(o.a?.tp, 12), te: T(o.a?.te, 2) } }); this.tudo(w, n, u, o.vv === this.selo(u) && Number(o.de) > 0 ? Number(o.de) : 0); this.gente(); if (pode(u, ['cob']) && agora - (this.mpV || 0) > 6e5) { this.mpV = agora; this.ctx.waitUntil(banco.confereTudo(this)); } return;
    }
    if (!e) return; if (!this.vale()) { this.manda(w, { t: 'pausado', fim: this.fim() }); return w.close(4403, 'pausado'); } const u = this.membro(e.email); if (!u) { this.manda(w, { t: 'fora' }); return w.close(4403, 'fora'); } if (agora > e.exp + 3e5) { this.manda(w, { t: 'entrar' }); return w.close(4401, 'entrar'); }
    if (o.t === 'muda') return this.muda(w, e, u, o, agora);
    if (o.t === 'bate') { this.manda(w, { t: 'eco', i: o.i | 0 }); return; }
    if (o.t === 'volta') return this.volta(w, u, o); if (o.t === 'push') return this.push(w, e, u, o); if (o.t === 'foto') return this.foto(w, u, o, agora); if (o.t === 'verfoto') { const id = String(o.id || '').slice(0, 40), b = this.um('SELECT b FROM foto WHERE id=?', id)?.b; return this.manda(w, { t: 'foto', id, b: b || '' }); }
    if (o.t === 'aud') { if (!pode(u, ['aj'])) return; const l = this.q.exec('SELECT i,t,q,k,a FROM aud WHERE i < ? ORDER BY i DESC LIMIT 80', Number(o.de) || 9e15).toArray(); return this.manda(w, { t: 'aud', l, de: o.de || 0 }); }
    if (o.t === 'banco') return this.bancoDono(w, u, o); if (o.t === 'membro') return this.mexeGente(w, u, o); if (o.t === 'aps') return this.listaAp(w, e, u);
    if (o.t === 'apfora') { const id = String(o.id || ''), d = this.um('SELECT email FROM disp WHERE id=?', id); if (d && id !== e.id && (u.dono || d.email === e.email)) this.tiraAp(id, u.nome); return this.listaAp(w, e, u); }
  }
  tudo(w, n, u, de = 0) {
    const velho = Date.now() - UM_ANO, S = this.seq(); let d = {}, tam = 0, ini = de ? 0 : 1; const solta = fim => { this.manda(w, { t: 'tudo', n, d, ini, fim, ...(fim ? { s: S, vv: this.selo(u), eu: { nome: u.nome, dono: u.dono ? 1 : 0, ve: VE(u.ve), tec: u.tec || '', email: u.email }, equipe: this.lista(u), bc: banco.ligado(this) ? 1 : 0, ate: this.ate(), h: Date.now() } : {}) }); d = {}; tam = 0; ini = 0; };
    if (de) for (const l of this.q.exec('SELECT k FROM fim WHERE n>?', de)) if (le(u, l.k)) d[l.k] = null;
    for (const l of this.q.exec('SELECT k,v FROM reg WHERE n>? ORDER BY n', de)) { if (!le(u, l.k)) continue; if (!de && l.k.startsWith('faturas/')) { const p = JSON.parse(l.v).pago; if (p && p < velho) continue; } d[l.k] = l.v; tam += l.v.length + l.k.length; if (tam > 6e5) solta(0); } solta(1);
  }
  // d: registro inteiro (texto) ou null para apagar. p: só os campos que mudaram, para duas pessoas mexerem no mesmo cadastro sem uma apagar a outra
  muda(w, e, u, o, agora) {
    const O = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, ordem = k => k.startsWith('clientes/') ? 0 : k.startsWith('faturas/') || k.startsWith('acordos/') ? 2 : 1, L = [...Object.entries(O(o.d)), ...Object.entries(O(o.p)).map(([k, p]) => [k, O(p), 1])].slice(0, 1200).sort((a, b) => ordem(a[0]) - ordem(b[0]));
    const mud = [], novo = new Map(), nao = {}, ok = {}, notas = [], ver = k => novo.has(k) ? novo.get(k) : this.reg(k), feitas = new Set(); let total = this.um('SELECT COUNT(*) c FROM reg').c;
    ver.fat = c => feitas.has(c) || !!this.um("SELECT 1 x FROM reg WHERE k LIKE 'faturas/%' AND json_extract(v,'$.c')=? LIMIT 1", c);
    ver.rb = r => !!this.um("SELECT 1 x FROM reg WHERE k LIKE 'faturas/%' AND json_extract(v,'$.rb')=? AND json_extract(v,'$.pago') IS NOT NULL LIMIT 1", r);
    const acs = new Set(L.filter(l => l[0].startsWith('acordos/')).map(l => { try { return JSON.parse(l[1]).c; } catch { return ''; } })); ver.acordo = c => acs.has(c);
    for (const [k, v, parte] of L) {
      if (!CHAVE.test(k)) continue; const a = this.reg(k); let n = null; if (parte) { if (!a || Array.isArray(a) || typeof a !== 'object') { nao[k] = 'não existe mais'; continue; } n = junta(a, v); } else if (v !== null) { if (typeof v !== 'string' || v.length > MAX.reg) { nao[k] = 'grande demais'; continue; } try { n = JSON.parse(v); } catch { n = null; } if (n === null) { nao[k] = 'pedido errado'; continue; } }
      if (n === null && !a) { ok[k] = null; continue; } if (n) { if (k.startsWith('faturas/') && n.pago && !a?.pago) n.por = u.nome; if (!a && /^(movs|cxs|ats|acordos)\/|^cx$/.test(k)) n.q = u.nome; }   // o servidor carimba quem fez
      const s = n === null ? null : JSON.stringify(n); if (s !== null && s.length > MAX.reg) { nao[k] = 'grande demais'; continue; } if (a && s !== null && JSON.stringify(a) === s) { ok[k] = s; continue; }
      const pq = confere(u, k, a, n, ver, agora) || (!a && total >= MAX.regs ? 'banco cheio' : ''); if (pq) { nao[k] = pq; continue; } if (!a) total++; if (k.startsWith('faturas/') && n) feitas.add(n.c); novo.set(k, n); mud.push([k, a, n]); ok[k] = s; notas.push([k, frase(k, a, n)]);
    }
    // acordo troca faturas por parcelas: ou entra tudo, ou nada
    if (acs.size && !u.dono && !u.ve?.din) for (const c of acs) { let sai = 0, entra = 0; for (const [k, n] of novo) if (k.startsWith('faturas/')) { const a = this.reg(k); if (!n && a?.c === c) sai += a.valor; if (n && !a && n.c === c) entra += n.valor; } if (entra < sai * .9 - .01) for (const k in ok) if (k.startsWith('acordos/')) { delete ok[k]; novo.delete(k); nao[k] = 'desconto acima de 10%'; } }
    if (L.some(l => l[0].startsWith('acordos/')) && Object.keys(nao).some(k => /^(acordos|faturas)\//.test(k))) for (const k in ok) if (/^(acordos|faturas)\//.test(k)) { delete ok[k]; novo.delete(k); nao[k] = 'o acordo não fechou'; }
    const mandar = {};
    this.ctx.storage.transactionSync(() => {
      for (const [k, n] of novo) { this.grava(k, ok[k]); mandar[k] = ok[k]; if (k.startsWith('clientes/') && n?.apagado) { const c = k.replace('clientes', 'docs'); if (this.reg(c)) { this.grava(c, null); mandar[c] = ok[c] = null; } for (const q of this.q.exec("SELECT k,v FROM reg WHERE json_extract(v,'$.c')=? AND k LIKE 'notas/%'", k.slice(9)).toArray()) { const s = JSON.stringify({ ...JSON.parse(q.v), tx: '' }); this.grava(q.k, s); mandar[q.k] = ok[q.k] = s; } for (const q of this.q.exec("SELECT k,v FROM reg WHERE json_extract(v,'$.c')=? AND k LIKE 'chegou/%'", k.slice(9)).toArray()) { const o = JSON.parse(q.v); delete o.nome; const s = JSON.stringify(o); this.grava(q.k, s); mandar[q.k] = ok[q.k] = s; } const os = new Set(this.q.exec("SELECT k FROM reg WHERE json_extract(v,'$.c')=? AND k LIKE 'os/%'", k.slice(9)).toArray().map(q => q.k.slice(3))); for (const q of this.q.exec("SELECT k,v FROM reg WHERE k LIKE 'fotos/%'").toArray()) if (os.has(String(JSON.parse(q.v).os))) { this.grava(q.k, null); mandar[q.k] = ok[q.k] = null; } } }
      const v = notas.filter(q => q[1] && novo.has(q[0])), cad = v.filter(q => q[1] === 'Cadastrou cliente'), fat = v.filter(q => q[1].startsWith('Criou fatura')); for (const q of v) if (!(cad.length > 5 && cad.includes(q)) && !(fat.length > 5 && fat.includes(q))) this.anota(u.nome, q[0], q[1]);
      if (cad.length > 5) this.anota(u.nome, 'clientes', `Trouxe ${cad.length} clientes`); if (fat.length > 5) this.anota(u.nome, 'faturas', `Gerou ${fat.length} faturas`);
    });
    const S = this.seq(); if (Object.keys(mandar).length) this.espalha(mandar, w);
    this.celular(novidades(mud.filter(q => novo.has(q[0]))), u.email); for (const k in nao) { const r = this.um('SELECT v FROM reg WHERE k=?', k); nao[k] = { pq: nao[k], v: r && le(u, k) ? r.v : null }; } this.manda(w, { t: 'ok', i: o.i | 0, d: ok, nao, s: S });
    if (banco.ligado(this)) { const l = mud.filter(([k, a, n]) => novo.has(k) && k.startsWith('faturas/') && a && !a.pago && (!n || n.pago || n.valor !== a.valor)).map(q => q[0].slice(8)).filter(f => this.um("SELECT 1 x FROM pix WHERE f=? AND st='aberto'", f)); if (l.length) this.ctx.waitUntil((async () => { for (const f of l) await banco.cancela(this, f); })()); }   // recebeu no balcão ou mudou o valor: o Pix antigo deixa de valer
  }
  // ---- conta do Mercado Pago do provedor: só o dono liga, desliga e vê ----
  async bancoDono(w, u, o) {
    if (!u.dono) return; if (o.ac === 'liga' && banco.pronto(this.env)) return this.manda(w, { t: 'banco', ir: await banco.comeca(this, this.info('raiz') + '/mp/volta') });
    if (o.ac === 'tira') return banco.desliga(this, u.nome); if (o.ac === 'confere') { if (Date.now() - (this.mpC || 0) > 15e3) { this.mpC = Date.now(); await banco.confereTudo(this); } return this.manda(w, { ...banco.estado(this), feito: 1 }); } this.manda(w, banco.estado(this));
  }
  async bancoVolta(code, st) { return banco.volta(this, code, st); }
  async bancoAviso(id) { return banco.olha(this, id); }
  espalha(mandar, menos) { const S = this.seq(); for (const v of this.todos(menos)) { const q = this.membro(v.deserializeAttachment().email); if (!q) continue; const d = {}; for (const k in mandar) if (le(q, k)) d[k] = mandar[k]; this.manda(v, { t: 'muda', d, s: S, h: Date.now() }); } }
  novaOS() { this.q.exec("INSERT OR IGNORE INTO ap (id,n) VALUES ('link',(SELECT COALESCE(MAX(n),0)+1 FROM ap))"); const n = Number(this.info('oslink') || 0) + 1; this.info('oslink', n); return this.um("SELECT n FROM ap WHERE id='link'").n * 1e5 + n; }
  // ---- página pública: planos e pedido de instalação. Só abre se o dono ligar; nada de cliente sai por aqui ----
  async site(o, ip) {
    const agora = Date.now(), ks = 'st' + ip, r = this.ritmo.get(ks) || { t: agora, n: 0, p: 0 }; if (agora - r.t > 36e5) { r.t = agora; r.n = r.p = 0; } this.ritmo.set(ks, r); if (++r.n > 120) return { erro: 'devagar' }; if (!this.vale() || this.reg('mod')?.site !== 1) return { erro: 'link' };
    const lista = l => this.q.exec('SELECT v FROM reg WHERE k LIKE ?', l + '/%').toArray().map(q => JSON.parse(q.v)), e = this.reg('empresa') || {}, pls = lista('planos').filter(p => !p.velho).sort((a, b) => a.preco - b.preco), bs = this.reg('bairros') || [], cx = lista('caixas'), uso = {}; for (const q of this.q.exec("SELECT json_extract(v,'$.cx') x, COUNT(*) n FROM reg WHERE k LIKE 'clientes/%' AND json_extract(v,'$.st')<>'cancelado' GROUP BY 1")) uso[q.x] = q.n;
    const vaga = b => { const l = cx.filter(k => k.bairro === b); return !l.length ? 2 : l.some(k => (uso[k.id] || 0) < k.portas) ? 1 : 0; };   // 1 tem porta, 0 está cheio, 2 a equipe confere
    if (o.ac === 'pedir') {
      const nome = T(o.nome, 60), tel = String(o.tel || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''), rua = T(o.rua, 90), b = bs.includes(o.bairro) ? o.bairro : '', fora = b ? '' : T(o.outro, 40), p = pls.find(p => p.id === o.plano); if (o.site) return { ok: 1 };   // campo escondido preenchido: é robô, e ele acha que deu certo
      if (nome.length < 3 || !/^[1-9]\d{9,10}$/.test(tel) || rua.length < 3 || (!b && fora.length < 2) || !p || o.aceite !== true) return { erro: 'confira' }; if (++r.p > 6) return { erro: 'devagar' };
      const abertos = lista('os').filter(q => q.site); if (abertos.some(q => q.st !== 'feito' && String(q.tel).replace(/\D/g, '') === tel)) return { ok: 1, ja: 1 }; if (abertos.filter(q => q.cr > agora - 864e5).length >= 100) return { erro: 'devagar' };
      const quem = this.reg('mod')?.indica === 1 && /^[A-Z2-9]{8}$/.test(o.i || '') ? this.um("SELECT k FROM reg WHERE k LIKE 'clientes/%' AND json_extract(v,'$.ind')=? AND json_extract(v,'$.st')='ativo'", o.i)?.k.slice(9) : '', i = this.novaOS(), k = 'os/' + i, v = vaga(b), per = { manha: 'Prefere de manhã', tarde: 'Prefere à tarde' }[o.per], s = JSON.stringify({ id: i, tipo: 'Instalação', nome, tel: `${tel.slice(0, 2)} ${tel.slice(2, -4)}-${tel.slice(-4)}`, bairro: b || fora, rua, plano: p.id, dv: 10, tec: null, dia: null, st: 'novo', site: 1, aceite: agora, cr: agora, ...(quem ? { ind: quem } : {}), nota: [!b ? 'Fora dos bairros cadastrados' : v === 0 ? 'As caixas do bairro estão cheias' : v === 2 ? 'Confira se chega no endereço' : '', per].filter(Boolean).join('. ') });
      this.ctx.storage.transactionSync(() => { this.grava(k, s); this.anota('Pelo site', k, 'Pediu instalação'); }); this.espalha({ [k]: s }); this.celular(novidades([[k, null, JSON.parse(s)]])); return { ok: 1, v };
    }
    return { emp: { nome: e.nome, logo: e.logo || '', tel: e.tel || '', cidade: e.cidade || '', cnpj: e.cnpj || '', luz: e.luz || '' }, planos: pls.map(p => ({ id: p.id, mega: p.mega, preco: p.preco })), bairros: bs.map(b => ({ b, v: vaga(b) })) };
  }
  // ---- página do cliente: quem tem o link vê só o dele e só pode avisar que pagou, abrir um chamado, dar nota à visita e assinar o contrato que a empresa mandou ----
  async cliente(o, ip, raiz) {
    const agora = Date.now(), r = this.ritmo.get('ip' + ip) || { t: agora, n: 0 }; if (agora - r.t > 6e4) { r.t = agora; r.n = 0; } this.ritmo.set('ip' + ip, r); if (this.ritmo.size > 5000) this.ritmo.clear(); if (++r.n > 60) return { erro: 'devagar' };
    if (!this.vale() || this.reg('mod')?.pagina === 0 || !LK.test(o.k || '')) return { erro: 'link' }; const id = this.um('SELECT c FROM lk WHERE t=?', o.k)?.c, kc = 'clientes/' + id, c = id && this.reg(kc); if (!c || c.apagado) return { erro: 'link' };
    const doCli = l => this.q.exec("SELECT k,v FROM reg WHERE json_extract(v,'$.c')=? AND k LIKE ?", id, l + '/%').toArray().map(q => ({ k: q.k, ...JSON.parse(q.v) })), p1 = String(c.nome).split(' ')[0], poe = (k, v, a) => { const s = JSON.stringify(v), an = this.reg(k); this.celular(novidades([[k, an, v]])); this.ctx.storage.transactionSync(() => { this.grava(k, s); this.anota('Cliente, pelo link', k, a); }); this.espalha({ [k]: s }); };
    if (o.ac === 'paguei') { const f = this.reg('faturas/' + String(o.f || '').slice(0, 40)); if (f && f.c === id && !f.pago && !f.diz) { f.diz = agora; poe('faturas/' + f.id, f, 'Avisou que pagou'); } }
    if (o.ac === 'parou' && c.st === 'ativo' && !doCli('os').some(q => q.st !== 'feito')) { const i = this.novaOS(); poe('os/' + i, { id: i, tipo: 'Sem internet', c: id, tec: null, dia: null, st: 'novo', nota: T(o.nota, 200) || 'Já reiniciou o roteador e não voltou', cr: agora, link: 1 }, 'Abriu chamado: Sem internet'); }
    let cob = null; const bco = banco.ligado(this); if (bco && o.ac === 'pix') { const f = this.reg('faturas/' + String(o.f || '').slice(0, 40)); if (f && f.c === id && !f.pago) { cob = await banco.pix(this, String(f.id), raiz); if (!cob && !this.reg('faturas/' + f.id)?.pago && !this.reg('empresa')?.pix?.chave) return { erro: 'banco' }; } }
    if (bco && o.ac !== 'pix') { const p = this.um("SELECT mp FROM pix WHERE c=? AND st='aberto' AND vi<? ORDER BY vi LIMIT 1", id, agora - 2e4); if (p) await banco.olha(this, p.mp); }   // se o aviso do banco falhar, a própria página confere
    const dI = this.reg('mod')?.indica === 1 && this.reg('mod')?.site === 1 && c.st === 'ativo'; if (dI && !c.ind) { c.ind = [...crypto.getRandomValues(new Uint8Array(8))].map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join(''); poe(kc, c, ''); }
    if (o.ac === 'nota') { const v = this.reg('os/' + String(o.os || '').replace(/\D/g, '')), n = o.n | 0; if (v && v.c === id && v.st === 'feito' && v.fim > agora - 15 * 864e5 && n >= 1 && n <= 5 && !this.reg('notas/' + v.id)) poe('notas/' + v.id, { id: String(v.id), c: id, tec: v.tec || '', tipo: v.tipo, n, tx: T(o.tx, 300), t: agora }, `Deu nota ${n} para a visita`); }
    if (o.ac === 'assina' && c.pede?.txt && c.pede.t === o.t && !c.contrato) { const tr = (Array.isArray(o.tr) ? o.tr : []).slice(0, 60).map(l => (Array.isArray(l) ? l : []).filter(q => typeof q === 'string' && /^\d{1,3},\d{1,3}$/.test(q)).slice(0, 700)).filter(l => l.length > 1), n = tr.reduce((s, l) => s + l.length, 0); if (n < 8 || n > 1500) return { erro: 'assinatura' }; const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify([this.reg('empresa')?.nome, c.nome, c.pede.txt, agora, tr]))); const d = this.reg(kc); if (!d || d.contrato) return { erro: 'link' }; d.contrato = { t: agora, tr, txt: d.pede.txt, cod: [...new Uint8Array(h)].slice(0, 8).map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase().replace(/(.{4})(?=.)/g, '$1-'), link: 1 }; delete d.pede; poe(kc, d, 'Contrato assinado'); }
    if (!this.reg(kc) || this.reg(kc).apagado) return { erro: 'link' }; const e = this.reg('empresa') || {}, d = this.reg(kc), pl = this.reg('planos/' + d.plano), fs = doCli('faturas'), tos = doCli('os'), av = tos.filter(q => q.st === 'feito' && q.tec && q.fim > agora - 15 * 864e5 && q.tipo !== 'Buscar aparelho').sort((a, b) => b.fim - a.fim)[0], os = tos.filter(q => q.st !== 'feito').sort((a, b) => (b.cr || 0) - (a.cr || 0))[0], qd = this.q.exec("SELECT v FROM reg WHERE k LIKE 'quedas/%'").toArray().map(q => JSON.parse(q.v)).find(q => !q.fim && (q.cxs ? q.cxs.includes(d.cx) : q.bairro === d.bairro));
    const meus = dI ? this.q.exec("SELECT v FROM reg WHERE k LIKE 'clientes/%' AND json_extract(v,'$.indpor')=?", id).toArray().map(q => JSON.parse(q.v)) : [];
    return { indica: dI ? { cod: d.ind, v: this.reg('cfg')?.premio || 20, n: meus.length, ok: meus.filter(q => q.premiado).length } : null, h: agora, bco: bco ? 1 : 0, cob, emp: { nome: e.nome, logo: e.logo || '', tel: e.tel || '', cidade: e.cidade || '', cnpj: e.cnpj || '', luz: e.luz || '' }, pix: e.pix?.chave ? e.pix : null, multa: this.reg('cfg')?.multa === 0 ? 0 : 1, c: { nome: p1, st: d.st, volta: d.st === 'pausado' ? d.pausa?.ate || 0 : 0, mega: pl?.mega || 0 }, queda: qd ? { prev: qd.prev } : null, os: os ? { tipo: os.tipo, st: os.st, tec: os.tec ? String(os.tec).split(' ')[0] : '', dia: os.dia, hora: os.hora || '' } : null,
      nota: av && !this.reg('notas/' + av.id) ? { os: av.id, tec: String(av.tec).split(' ')[0], tipo: av.tipo, dia: av.fim } : null, ab: fs.filter(f => !f.pago).sort((a, b) => a.venc - b.venc).slice(0, 24).map(f => ({ id: f.id, valor: f.valor, venc: f.venc, n: f.avulsa || (f.p ? 'Acordo, ' + f.p : ''), diz: f.diz || 0, desc: f.desc || 0, pro: f.pro || 0 })), pg: fs.filter(f => f.pago).sort((a, b) => b.pago - a.pago).slice(0, 12).map(f => ({ valor: f.rec ?? f.valor, venc: f.venc, pago: f.pago })), pede: d.pede?.txt && !d.contrato ? d.pede : null, ct: d.contrato ? { t: d.contrato.t, cod: d.contrato.cod, txt: d.contrato.txt, tr: d.contrato.tr } : null };
  }
  // ---- trazer de volta uma cópia: só põe o que falta, nunca troca nem apaga o que existe. Só o dono ----
  volta(w, u, o) {
    const fim = d => this.manda(w, { t: 'volta', i: o.i | 0, ...d }); if (!u.dono) return fim({ erro: 'Só o dono traz uma cópia.' }); const mandar = {}; let total = this.um('SELECT COUNT(*) c FROM reg').c, pulou = 0;
    const sumiu = id => { const c = id && this.reg('clientes/' + id); return !!c?.apagado; };
    this.ctx.storage.transactionSync(() => { for (const [k, v] of Object.entries(o.d && typeof o.d === 'object' ? o.d : {}).slice(0, 1200).sort((a, b) => (b[0].startsWith('clientes/') ? 1 : 0) - (a[0].startsWith('clientes/') ? 1 : 0))) {
      const c = k.split('/')[0]; if (!CHAVE.test(k) || !VOLTA.has(c) || !k.includes('/') || typeof v !== 'string' || v.length > MAX.reg || total >= MAX.regs) { pulou++; continue; } let n; try { n = JSON.parse(v); } catch { n = null; } if (!n || typeof n !== 'object' || Array.isArray(n)) { pulou++; continue; }
      if (this.reg(k) || this.um('SELECT 1 x FROM fim WHERE k=?', k) && ['faturas', 'docs', 'ats', 'notas'].includes(c)) continue;   // já existe, ou saiu de propósito (fatura que virou acordo, dado apagado a pedido)
      if (sumiu(c === 'docs' ? n.id : c === 'saiu' ? n.cid : n.c)) { if (!HIST.has(c)) continue; for (const f of ['nome', 'tel', 'rua', 'nota', 'obs']) delete n[f]; }   // cliente apagado a pedido: o dinheiro e a visita ficam na história, o que é dele não volta
      if (c === 'clientes') delete n.lk; const s = JSON.stringify(n); this.grava(k, s); mandar[k] = s; total++; }
      const q = Object.keys(mandar).length; if (q) this.anota(u.nome, 'copia', `Trouxe de volta ${q} registros de uma cópia`); });
    if (Object.keys(mandar).length) this.espalha(mandar); fim({ n: Object.keys(mandar).length, pulou });
  }
  // ---- avisos no celular, com o sistema fechado ----
  async chave() { let c = this.info('vapid'); if (!c) { const n = JSON.stringify(await novaChave()); c = this.info('vapid') || this.info('vapid', n); } return JSON.parse(c); }
  async push(w, e, u, o) {
    const diz = d => this.manda(w, { t: 'push', ac: o.ac, ...d }); if (o.ac === 'chave') return diz({ pub: (await this.chave()).pub }); const ep = String(o.sub?.endpoint || o.ep || '').slice(0, 1000);
    if (o.ac === 'poe') { if (!valeInscricao(o.sub, this.env.TESTE_PUSH)) return diz({ erro: 1 }); const quer = Object.fromEntries(Object.keys(QUEM).map(k => [k, o.quer?.[k] === 0 ? 0 : 1])), sub = { endpoint: ep, keys: { p256dh: String(o.sub.keys.p256dh), auth: String(o.sub.keys.auth) } }; this.q.exec('INSERT INTO push (ep,email,d,t) VALUES (?1,?2,?3,?4) ON CONFLICT(ep) DO UPDATE SET email=?2, d=?3, t=?4', ep, e.email, JSON.stringify({ sub, quer }), Date.now()); this.q.exec('DELETE FROM push WHERE email=? AND ep NOT IN (SELECT ep FROM push WHERE email=? ORDER BY t DESC LIMIT 6)', e.email, e.email); if (!await this.ctx.storage.getAlarm()) await this.ctx.storage.setAlarm(proxima8()); return diz({ ok: 1 }); }
    if (o.ac === 'tira') { this.q.exec('DELETE FROM push WHERE ep=? AND email=?', ep, e.email); return diz({ ok: 1 }); }
    if (o.ac === 'teste') { const r = this.um('SELECT 1 x FROM push WHERE ep=? AND email=?', ep, e.email); if (r) await new Promise(k => setTimeout(k, this.env.TESTE_PUSH ? 50 : 5000)); return diz({ ok: r ? await this.celular([{ tipo: 'teste', titulo: 'Avisos ligados', texto: 'É assim que eles chegam neste aparelho.', url: '#/p/ajustes', tag: 'teste' }], '', ep) : 0 }); }
  }
  async celular(l, menos, so) {
    if (!l.length || !this.vale()) return 0; const ap = this.q.exec('SELECT ep,email,d FROM push').toArray().filter(p => (!so || p.ep === so) && p.email !== menos); if (!ap.length) return 0; const ch = await this.chave(), s = this.info('slug'), env = []; let n = 0;
    for (const p of ap) { const u = this.membro(p.email), { sub, quer } = JSON.parse(p.d); if (!u) continue; for (const d of l) if (recebe(u, quer, d)) env.push(mandar(sub, { ...d, tec: undefined, s, ttl: d.tipo === 'dia' ? 36000 : 21600 }, ch).then(st => { if (st === 404 || st === 410) this.q.exec('DELETE FROM push WHERE ep=?', p.ep); else if (st < 300) n++; }).catch(() => { })); }
    const t = Promise.allSettled(env); this.ctx.waitUntil(t); await t; return n;
  }
  // todo dia às 8h: quantas mensagens de cobrança estão prontas
  async alarm() {
    const bco = banco.ligado(this), av = this.um('SELECT 1 x FROM push LIMIT 1'); if (!bco && !av) return; await this.ctx.storage.setAlarm(proxima8()); if (bco) await banco.confereTudo(this, 200); if (!av) return; const cs = new Map(this.q.exec("SELECT v FROM reg WHERE k LIKE 'clientes/%'").toArray().map(q => { const c = JSON.parse(q.v); return [c.id, c]; })), fs = this.q.exec("SELECT v FROM reg WHERE k LIKE 'faturas/%' AND json_extract(v,'$.pago') IS NULL").toArray().map(q => JSON.parse(q.v)), d = doDia(fs, c => cs.get(c), this.reg('regua') || [[-3, 1], [0, 1], [3, 1], [7, 1], [12, 0]]); if (d) await this.celular([d]);
  }
  // ---- fotos da visita: a imagem fica fora da sincronia e só desce quando alguém abre ----
  foto(w, u, o, agora) {
    const id = String(o.id || ''), os = String(o.os || '').replace(/\D/g, ''), fim = erro => this.manda(w, { t: 'fotook', id, ...(erro ? { erro } : {}) }); if (!/^[a-z0-9]{8,24}$/.test(id)) return; if (this.reg('fotos/' + id)) return fim();
    const v = this.reg('os/' + os); if (!v) return fim('visita'); if (typeof o.b !== 'string' || o.b.length > 420_000 || !/^data:image\/(jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(o.b)) return fim('imagem'); if (this.um('SELECT COUNT(*) n FROM foto WHERE os=?', os).n >= 8) return fim('limite'); if (this.ctx.storage.sql.databaseSize > 8e9) return fim('cheio');
    const s = JSON.stringify({ id, os: +os, t: Math.min(agora, Number(o.em) || agora), q: u.nome }); this.ctx.storage.transactionSync(() => { this.q.exec('INSERT INTO foto (id,os,b) VALUES (?,?,?)', id, os, o.b); this.grava('fotos/' + id, s); this.anota(u.nome, 'os/' + os, 'Pôs uma foto na visita'); }); this.espalha({ ['fotos/' + id]: s }); fim();
  }
  // ---- equipe: só o dono ----
  lista(u) { return pode(u, ['aj']) || u.dono ? this.q.exec('SELECT email,d FROM gente').toArray().map(r => ({ email: r.email, ...JSON.parse(r.d) })) : []; }
  async mexeGente(w, u, o) {
    const nao = pq => this.manda(w, { t: 'membro', erro: pq }); if (!u.dono) return nao('Só o dono mexe na equipe.'); const email = String(o.email || '').trim().toLowerCase(), slug = this.info('slug'), reg = this.env.REGISTRO.get(this.env.REGISTRO.idFromName('geral')), a = this.membro(email), donos = this.lista(u).filter(g => g.dono).length;
    if (o.ac === 'tira') { if (!a) return; if (email === u.email) return nao('Você não pode tirar o seu próprio acesso.'); this.q.exec('DELETE FROM gente WHERE email=?', email); this.q.exec('DELETE FROM push WHERE email=?', email); await reg.tira(email, slug); for (const v of this.todos()) if (v.deserializeAttachment().email === email) { this.manda(v, { t: 'fora' }); v.serializeAttachment(null); v.close(4403, 'fora'); } this.anota(u.nome, 'equipe', `Tirou o acesso de ${a.nome}`); }
    else { if (!MAIL.test(email)) return nao('Confira o e-mail.'); const nome = T(o.nome, 40); if (!nome) return nao('Escreva o nome.'); if (!a && this.um('SELECT COUNT(*) n FROM gente').n >= MAX.gente) return nao('A equipe chegou no limite.'); const dono = a ? (o.dono === undefined ? a.dono : o.dono ? 1 : 0) : o.dono ? 1 : 0; if (a?.dono && !dono && donos < 2) return nao('Precisa ter pelo menos um dono.');
      const d = { id: a?.id || 'g' + Date.now().toString(36), nome, dono, ve: VE(o.ve), tec: T(o.tec, 20) }; this.q.exec('INSERT INTO gente (email,d) VALUES (?1,?2) ON CONFLICT(email) DO UPDATE SET d=?2', email, JSON.stringify(d)); if (!a) await reg.poe(email, slug); this.anota(u.nome, 'equipe', a ? `Mudou o acesso de ${nome}` : `Deu acesso para ${nome}`);
      for (const v of this.todos()) { const q = v.deserializeAttachment(); if (q.email === email && a) this.tudo(v, q.n, this.membro(email)); } }
    for (const v of this.todos()) { const q = this.membro(v.deserializeAttachment().email); if (q) this.manda(v, { t: 'equipe', l: this.lista(q) }); } this.manda(w, { t: 'membro', ok: 1 });
  }
  gente() { const l = this.todos().map(w => w.deserializeAttachment()).map(a => ({ n: a.n, nome: this.membro(a.email)?.nome || '', a: a.a })); for (const w of this.todos()) this.manda(w, { t: 'gente', l }); }
  webSocketClose(w) { this.sai(w); try { w.close(1000); } catch { } } webSocketError(w) { this.sai(w); }
  sai(w) { this.ritmo.delete(w); if (w.deserializeAttachment()) { w.serializeAttachment(null); this.gente(); } }
}

export const DIAS_TESTE = 7, CONVITE = 7 * 864e5;
// Lista dos provedores e em qual deles cada e-mail entra
export class Registro extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.q = ctx.storage.sql; this.q.exec('CREATE TABLE IF NOT EXISTS emp (slug TEXT PRIMARY KEY, nome TEXT NOT NULL, email TEXT NOT NULL, t INTEGER NOT NULL, ativa INTEGER NOT NULL)'); this.q.exec('CREATE TABLE IF NOT EXISTS mem (email TEXT NOT NULL, slug TEXT NOT NULL, PRIMARY KEY (email, slug))');
    this.q.exec('CREATE TABLE IF NOT EXISTS teste (email TEXT PRIMARY KEY, zap TEXT NOT NULL UNIQUE, slug TEXT NOT NULL, dono TEXT NOT NULL, cidade TEXT NOT NULL, ip TEXT NOT NULL, t INTEGER NOT NULL, ate INTEGER NOT NULL)');
    this.q.exec('CREATE TABLE IF NOT EXISTS conv (c TEXT PRIMARY KEY, nome TEXT NOT NULL, dono TEXT NOT NULL, zap TEXT NOT NULL, dias INTEGER NOT NULL, d TEXT NOT NULL, t INTEGER NOT NULL, usado INTEGER NOT NULL DEFAULT 0, slug TEXT, ate INTEGER NOT NULL DEFAULT 0)'); }
  um(s, ...a) { return this.q.exec(s, ...a).toArray()[0]; }
  livre(base) { let slug = base, i = 1; while (this.um('SELECT 1 FROM emp WHERE slug=?', slug)) slug = base.slice(0, 35) + '-' + ++i; return slug; }
  // Convite: um uso, 7 dias para aceitar. A HR Smart cria; quem abre o link só vê o nome e a logo
  async convida({ nome, dono, zap, dias, d }) { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'; let c = ''; while (c.length < 22) for (const b of crypto.getRandomValues(new Uint8Array(32))) if (b < 224 && c.length < 22) c += a[b % 56]; this.q.exec('INSERT INTO conv (c,nome,dono,zap,dias,d,t) VALUES (?,?,?,?,?,?,?)', c, nome, dono, zap, dias, JSON.stringify(d || {}), Date.now()); return c; }
  async convite(c) { const r = this.um('SELECT nome,dono,dias,d,t,usado FROM conv WHERE c=?', c); if (!r) return { erro: 'link' }; if (r.usado) return { erro: 'usado' }; if (Date.now() > r.t + CONVITE) return { erro: 'venceu' }; return { nome: r.nome, dono: r.dono, dias: r.dias, logo: JSON.parse(r.d).logo || '' }; }
  async aceita(c, email, apelido) { const v = await this.convite(c); if (v.erro) return v; const t = Date.now(), slug = this.livre(apelido), r = this.um('SELECT d FROM conv WHERE c=?', c), ate = v.dias ? t + v.dias * 864e5 : 0; this.q.exec('UPDATE conv SET usado=?, slug=?, ate=? WHERE c=?', t, slug, ate, c); this.q.exec('INSERT INTO emp VALUES (?,?,?,?,1)', slug, v.nome, email, t); this.q.exec('INSERT OR IGNORE INTO mem VALUES (?,?)', email, slug); return { ...v, ...JSON.parse(r.d), slug, ate }; }
  async convites() { return this.q.exec('SELECT c,nome,dono,zap,dias,t FROM conv WHERE usado=0 ORDER BY t DESC LIMIT 50').toArray().map(c => ({ ...c, venceu: Date.now() > c.t + CONVITE ? 1 : 0 })); }
  async cancela(c) { this.q.exec('DELETE FROM conv WHERE c=? AND usado=0', c); }
  // Teste grátis: um por e-mail e um por WhatsApp, para sempre; 3 por dia na mesma internet e 40 por dia no total
  async testa({ nome, base, email, dono, zap, cidade, ip }) {
    const t = Date.now(), d = t - 864e5, um = (s, ...a) => this.q.exec(s, ...a).toArray()[0];
    if (um('SELECT 1 FROM teste WHERE email=? OR zap=?', email, zap) || um('SELECT 1 FROM mem WHERE email=?', email)) return { erro: 'ja' };
    if (um('SELECT COUNT(*) n FROM teste WHERE t>?', d).n >= 40 || ip && um('SELECT COUNT(*) n FROM teste WHERE t>? AND ip=?', d, ip).n >= 3) return { erro: 'devagar' };
    const slug = this.livre(base);
    const ate = t + DIAS_TESTE * 864e5; this.q.exec('INSERT INTO emp VALUES (?,?,?,?,1)', slug, nome, email, t); this.q.exec('INSERT INTO mem VALUES (?,?)', email, slug); this.q.exec('INSERT INTO teste VALUES (?,?,?,?,?,?,?,?)', email, zap, slug, dono, cidade, ip, t, ate); return { slug, ate };
  }
  async prazo(slug, ate) { for (const t of ['teste', 'conv']) this.q.exec(`UPDATE ${t} SET ate=? WHERE slug=?`, ate || 0, slug); }
  async nova(slug, nome, email) { if (this.q.exec('SELECT 1 FROM emp WHERE slug=?', slug).toArray().length) return false; this.q.exec('INSERT INTO emp VALUES (?,?,?,?,1)', slug, nome, email, Date.now()); await this.poe(email, slug); return true; }
  async poe(email, slug) { this.q.exec('INSERT OR IGNORE INTO mem VALUES (?,?)', email, slug); } async tira(email, slug) { this.q.exec('DELETE FROM mem WHERE email=? AND slug=?', email, slug); }
  async minhas(email) { return this.q.exec('SELECT e.slug, e.nome, e.ativa, COALESCE(t.t, c.usado) teste, CASE WHEN c.c IS NULL THEN 0 ELSE 1 END conv FROM mem m JOIN emp e ON e.slug=m.slug LEFT JOIN teste t ON t.slug=e.slug AND t.email=m.email LEFT JOIN conv c ON c.slug=e.slug AND e.email=m.email WHERE m.email=? ORDER BY e.nome', email).toArray(); }
  async tem(slug) { return this.q.exec('SELECT 1 FROM emp WHERE slug=?', slug).toArray().length > 0; }
  async todas() { return this.q.exec('SELECT e.slug,e.nome,e.email,e.t,e.ativa,COALESCE(t.zap,c.zap) zap,COALESCE(t.dono,c.dono) dono,t.cidade,COALESCE(t.ate,c.ate) ate FROM emp e LEFT JOIN teste t ON t.slug=e.slug LEFT JOIN conv c ON c.slug=e.slug ORDER BY e.t DESC').toArray(); }
  async ativa(slug, v) { this.q.exec('UPDATE emp SET ativa=? WHERE slug=?', v ? 1 : 0, slug); }
}
export const mail = MAIL, limpo = T;
