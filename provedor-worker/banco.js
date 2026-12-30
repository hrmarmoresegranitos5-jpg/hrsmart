// Baixa automática pelo Mercado Pago. O dono autoriza a conta DELE (OAuth): o dinheiro cai direto lá, nunca na HR Smart.
// Nada do que chega de fora vale como pagamento: o aviso só acorda o servidor, que pergunta ao Mercado Pago, com a chave do provedor, se aquele Pix foi aprovado e de quanto.
// Segredos do Worker (nunca no repositório): MP_APP, MP_SEGREDO e MP_AVISO. Sem os três, nada aparece como ligado e o Pix pela chave continua igual.
const DIA = 864e5, FUSO = 108e5, cent = v => Math.round(v * 100) / 100, dia0 = t => Math.floor((t - FUSO) / DIA) * DIA + FUSO, enc = new TextEncoder(), R = v => 'R$ ' + Number(v).toFixed(2).replace('.', ',');
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), de64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), url64 = b => b64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), sorteia = n => url64(crypto.getRandomValues(new Uint8Array(n)));
const teste = env => env.TESTE_LOGIN === 'sim' && env.MP_API, api = env => teste(env) || 'https://api.mercadopago.com', porta = env => teste(env) ? env.MP_API + '/authorization' : 'https://auth.mercadopago.com.br/authorization';
export const pronto = env => !!(env.MP_APP && env.MP_SEGREDO && env.MP_AVISO);
export const TABELAS = ['CREATE TABLE IF NOT EXISTS pix (mp TEXT PRIMARY KEY, f TEXT NOT NULL, c TEXT NOT NULL, v REAL NOT NULL, fv REAL NOT NULL, cod TEXT NOT NULL, ate INTEGER NOT NULL, t INTEGER NOT NULL, st TEXT NOT NULL, pg INTEGER NOT NULL DEFAULT 0, tx REAL NOT NULL DEFAULT 0, vi INTEGER NOT NULL DEFAULT 0)', 'CREATE INDEX IF NOT EXISTS pixf ON pix (f)'];

// a chave da conta fica cifrada no banco do provedor; o segredo que abre está só no Worker
const cofre = async env => crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', enc.encode('provedor-mp|' + env.MP_SEGREDO)), 'AES-GCM', false, ['encrypt', 'decrypt']);
const fechaT = async (env, o) => { const iv = crypto.getRandomValues(new Uint8Array(12)); return b64(iv) + '.' + b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await cofre(env), enc.encode(JSON.stringify(o)))); };
const abreT = async (env, s) => { const [iv, d] = s.split('.').map(de64); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await cofre(env), d))); };
async function chama(env, rota, { tk, m = 'GET', d, ch } = {}) {
  try { const r = await fetch(api(env) + rota, { method: m, headers: { accept: 'application/json', ...(d ? { 'content-type': 'application/json' } : {}), ...(tk ? { authorization: 'Bearer ' + tk } : {}), ...(ch ? { 'X-Idempotency-Key': ch } : {}) }, body: d ? JSON.stringify(d) : undefined, signal: AbortSignal.timeout(12000) }); let j = {}; try { j = await r.json(); } catch { } return { st: r.status, j }; } catch { return { st: 0, j: {} }; }
}
// aviso do Mercado Pago: id:<data.id>;request-id:<x-request-id>;ts:<ts>;
export async function assinado(env, id, req) {
  const s = Object.fromEntries((req.headers.get('x-signature') || '').split(',').map(p => p.trim().split('='))), rid = req.headers.get('x-request-id'); if (!s.ts || !/^[0-9a-f]{64}$/i.test(s.v1 || '')) return false;
  const k = await crypto.subtle.importKey('raw', enc.encode(env.MP_AVISO), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']); return crypto.subtle.verify('HMAC', k, Uint8Array.from(s.v1.match(/../g), h => parseInt(h, 16)), enc.encode(`id:${id.toLowerCase()};${rid ? `request-id:${rid};` : ''}ts:${s.ts};`));
}

export const ligado = e => pronto(e.env) && !!e.info('mp') && !e.info('mpfora');
const apaga = (e, ...l) => { for (const k of l) e.q.exec('DELETE FROM info WHERE k=?', k); };
export function estado(e) {
  const m = dia0(Date.now()), ini = Date.parse(new Date(m - FUSO).toISOString().slice(0, 8) + '01T03:00:00Z'), r = e.um("SELECT COUNT(*) n, COALESCE(SUM(v),0) v, COALESCE(SUM(tx),0) tx FROM pix WHERE st='pago' AND pg>=?", ini);
  return { t: 'banco', pode: pronto(e.env) ? 1 : 0, on: ligado(e) ? 1 : 0, fora: e.info('mpfora') ? 1 : 0, nome: e.info('mpnome') || '', desde: Number(e.info('mpdesde')) || 0, mes: { n: r.n, v: cent(r.v), tx: cent(r.tx) } };
}
export const conta = e => { const s = estado(e); for (const w of e.todos()) { const u = e.membro(w.deserializeAttachment().email); if (u) e.manda(w, u.dono ? s : { t: 'banco', on: s.on }); } };

export async function comeca(e, volta) {   // só o dono chega aqui (empresa.js)
  const s = `${e.info('slug')}.${sorteia(18)}`, v = sorteia(40); e.info('mpst', JSON.stringify({ s, v, ate: Date.now() + 6e5, volta }));
  return `${porta(e.env)}?${new URLSearchParams({ client_id: e.env.MP_APP, response_type: 'code', platform_id: 'mp', state: s, redirect_uri: volta, code_challenge: url64(await crypto.subtle.digest('SHA-256', enc.encode(v))), code_challenge_method: 'S256' })}`;
}
async function guarda(e, j) { const s = await fechaT(e.env, { a: j.access_token, r: j.refresh_token }); e.info('mp', s); e.info('mpate', Date.now() + (Number(j.expires_in) || 15552000) * 1000); apaga(e, 'mpfora'); }
export async function volta(e, code, st) {
  let q; try { q = JSON.parse(e.info('mpst')); } catch { } if (!q || q.s !== st || q.ate < Date.now()) return 0; apaga(e, 'mpst');   // vale uma vez e por 10 minutos
  const r = await chama(e.env, '/oauth/token', { m: 'POST', d: { client_id: e.env.MP_APP, client_secret: e.env.MP_SEGREDO, grant_type: 'authorization_code', code, redirect_uri: q.volta, code_verifier: q.v } }); if (r.st !== 200 || !r.j.access_token || !r.j.refresh_token) return 0;
  const id = String(r.j.user_id || ''), eu = await chama(e.env, '/users/me', { tk: r.j.access_token }), antes = e.info('mpid'); if (antes && antes !== id) e.q.exec("UPDATE pix SET st='fora' WHERE st='aberto'");
  await guarda(e, r.j); e.info('mpid', id); e.info('mpnome', String(eu.j.company?.brand_name || eu.j.nickname || [eu.j.first_name, eu.j.last_name].filter(Boolean).join(' ') || 'Mercado Pago').replace(/[<>]/g, '').slice(0, 60)); e.info('mpdesde', Date.now());
  e.anota('Dono', 'empresa', 'Ligou a conta do Mercado Pago'); if (!await e.ctx.storage.getAlarm()) await e.ctx.storage.setAlarm(Date.now() + 36e5); conta(e); return 1;
}
function caiu(e) { if (e.info('mpfora')) return; e.info('mpfora', 1); e.anota('Mercado Pago', 'empresa', 'A conta foi desligada pelo Mercado Pago'); conta(e); e.ctx.waitUntil(e.celular([{ tipo: 'caixa', titulo: 'Baixa automática parou', texto: 'Ligue de novo a conta do Mercado Pago em Ajustes.', url: '#/p/ajustes', tag: 'mpfora' }])); }
async function ficha(e, nova) {   // a chave vale 180 dias; troca sozinha quando faltam 30
  if (!e.info('mp') || !pronto(e.env)) return ''; let t; try { t = await abreT(e.env, e.info('mp')); } catch { caiu(e); return ''; } if (!nova && Number(e.info('mpate')) - Date.now() > 30 * DIA) return t.a;
  return e.mpR || (e.mpR = (async () => { const r = await chama(e.env, '/oauth/token', { m: 'POST', d: { client_id: e.env.MP_APP, client_secret: e.env.MP_SEGREDO, grant_type: 'refresh_token', refresh_token: t.r } }); if (r.st === 200 && r.j.access_token) { await guarda(e, { refresh_token: t.r, ...r.j }); return r.j.access_token; } if (r.st === 400 || r.st === 401) { if (nova || Number(e.info('mpate')) < Date.now()) { caiu(e); return ''; } } return nova ? '' : t.a; })().finally(() => { e.mpR = null; }));
}
async function com(e, rota, o = {}) { let tk = await ficha(e); if (!tk) return { st: 0, j: {} }; let r = await chama(e.env, rota, { ...o, tk }); if (r.st === 401) { tk = await ficha(e, 1); if (tk) r = await chama(e.env, rota, { ...o, tk }); } return r; }

// ---- cobrança: um Pix por fatura, com o valor calculado aqui ----
const juro = (f, multa, h) => { const n = Math.round((h - dia0(f.venc)) / DIA); return multa && n > 0 ? cent(f.valor * .02 + f.valor * .01 / 30 * n) : 0; };
export async function pix(e, fid, origem) {
  e.mpF = e.mpF || new Map(); if (e.mpF.has(fid)) return e.mpF.get(fid); const p = faz(e, fid, origem).finally(() => e.mpF.delete(fid)); e.mpF.set(fid, p); return p;
}
async function faz(e, fid, origem) {
  const f = e.reg('faturas/' + fid); if (!f || f.pago || !ligado(e)) return null; const agora = Date.now(), h = dia0(agora), v = cent(f.valor + juro(f, e.reg('cfg')?.multa !== 0, h)); if (!(v > 0)) return null;
  const tem = e.um("SELECT * FROM pix WHERE f=? AND st='aberto' ORDER BY t DESC LIMIT 1", fid); if (tem && tem.v === v && tem.fv === f.valor && tem.ate > agora + 12e5) return { f: fid, cod: tem.cod, v, ate: tem.ate };
  await cancela(e, fid); if (e.um("SELECT 1 x FROM pix WHERE f=? AND st='aberto'", fid) && await confere(e, fid)) return null;
  const n = e.um('SELECT COUNT(*) n FROM pix WHERE f=?', fid).n, ate = Math.max(agora + 36e5, Math.min(Math.max(h, dia0(f.venc)) + DIA - 1000, agora + 29 * DIA)), slug = e.info('slug');
  const r = await com(e, '/v1/payments', { m: 'POST', ch: url64(await crypto.subtle.digest('SHA-256', enc.encode([slug, e.info('mpid'), fid, v, n].join('|')))), d: { transaction_amount: v, payment_method_id: 'pix', description: `Internet, vencimento ${new Date(f.venc - FUSO).toISOString().slice(0, 10).split('-').reverse().join('/')}`, external_reference: `${slug}.${fid}`, notification_url: `${origem}/mp/aviso?s=${slug}&source_news=webhooks`, date_of_expiration: new Date(ate - FUSO).toISOString().replace('Z', '-03:00'), payer: { email: `fatura-${fid.toLowerCase().replace(/[^a-z0-9]/g, '')}@hrsmart.app.br` } } });   // nome, telefone e CPF do cliente não saem daqui
  const cod = r.j.point_of_interaction?.transaction_data?.qr_code; if (r.st < 200 || r.st > 201 || !r.j.id || !cod) return null;
  e.q.exec("INSERT INTO pix (mp,f,c,v,fv,cod,ate,t,st,vi) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,'aberto',?8) ON CONFLICT(mp) DO NOTHING", String(r.j.id), fid, String(f.c), v, f.valor, cod, ate, agora); const d = e.reg('faturas/' + fid); if (!d || d.pago || d.valor !== f.valor) { await cancela(e, fid); return null; } return { f: fid, cod, v, ate };
}
export async function cancela(e, fid) { for (const p of e.q.exec("SELECT mp FROM pix WHERE f=? AND st='aberto'", fid).toArray()) { const r = await com(e, '/v1/payments/' + p.mp, { m: 'PUT', d: { status: 'cancelled' } }); if (r.st === 200 && r.j.status === 'cancelled') e.q.exec("UPDATE pix SET st='fora' WHERE mp=? AND st='aberto'", p.mp); else if (r.st) await olha(e, p.mp); } }
export async function confere(e, fid) { let n = 0; for (const p of e.q.exec("SELECT mp FROM pix WHERE f=? AND st='aberto'", fid).toArray()) if (await olha(e, p.mp) === 'pago') n++; return n; }
export async function confereTudo(e, max = 40) { if (!ligado(e)) return; for (const p of e.q.exec("SELECT mp FROM pix WHERE st='aberto' ORDER BY vi LIMIT ?", max).toArray()) await olha(e, p.mp); }

// pergunta ao Mercado Pago e, se foi pago mesmo, dá a baixa. Pode ser chamada quantas vezes for: só vale na primeira
export async function olha(e, id) {
  const p = e.um('SELECT * FROM pix WHERE mp=?', id); if (!p) return ''; e.q.exec('UPDATE pix SET vi=? WHERE mp=?', Date.now(), id);
  const { st, j } = await com(e, '/v1/payments/' + id); if (st !== 200 || String(j.id) !== id || j.external_reference !== `${e.info('slug')}.${p.f}` || String(j.collector_id ?? e.info('mpid')) !== e.info('mpid')) return '';
  const a = e.um('SELECT st FROM pix WHERE mp=?', id).st;
  if (j.status === 'approved' && a !== 'pago' && a !== 'volta') { baixa(e, p, j); return 'pago'; }
  if ((j.status === 'refunded' || j.status === 'charged_back') && a === 'pago') { e.q.exec("UPDATE pix SET st='volta' WHERE mp=?", id); e.anota('Mercado Pago', 'faturas/' + p.f, `Um Pix de ${R(p.v)} foi devolvido`); e.ctx.waitUntil(e.celular([{ tipo: 'pago', titulo: 'Pix devolvido', texto: `${R(p.v)}. Confira a fatura.`, url: '#/p/chegou', tag: 'dev' + id }])); return 'volta'; }
  if ((j.status === 'cancelled' || j.status === 'rejected') && a === 'aberto') e.q.exec("UPDATE pix SET st='fora' WHERE mp=?", id); return a === 'pago' ? 'pago' : '';
}
function baixa(e, p, j) {
  const agora = Date.now(), t = Math.min(Date.parse(j.date_approved) || agora, agora), v = cent(Number(j.transaction_amount)), tx = cent((j.fee_details || []).reduce((s, q) => s + (Number(q.amount) || 0), 0)), kf = 'faturas/' + p.f, f = e.reg(kf), id = 'mp' + p.mp, mudou = {}, poe = (k, o) => { const s = JSON.stringify(o); e.grava(k, s); mudou[k] = s; };
  const certo = f && !f.pago && String(f.c) === p.c && f.valor === p.fv && v === p.v, nome = String([j.payer?.first_name, j.payer?.last_name].filter(Boolean).join(' ')).replace(/[<>]/g, '').slice(0, 60) || String(e.reg('clientes/' + p.c)?.nome || '').slice(0, 60), g = { id, t, h: 1, v, c: p.c, ...(nome ? { nome } : {}), via: 'Banco' };
  e.ctx.storage.transactionSync(() => {
    e.q.exec("UPDATE pix SET st='pago', pg=?, tx=? WHERE mp=?", t, tx, p.mp);
    if (certo) {
      const rb = 'r' + id, n = { ...f, pago: t, forma: 'Pix', rec: v, rb, ch: id, por: 'Banco' }; delete n.diz; poe(kf, n); Object.assign(g, { rb, c: f.c, q: 'Banco' });
      const kc = 'clientes/' + f.c, c = e.reg(kc), h = dia0(agora), deve = e.q.exec("SELECT v FROM reg WHERE json_extract(v,'$.c')=? AND k LIKE 'faturas/%'", f.c).toArray().map(q => JSON.parse(q.v)).some(q => !q.pago && q.venc < h);
      if (c && !deve && (c.aviso !== undefined || c.confia !== undefined || c.st === 'suspenso')) { const d = { ...c }; delete d.aviso; delete d.confia; if (d.st === 'suspenso') d.st = 'ativo'; poe(kc, d); if (c.st === 'suspenso') e.anota('Banco', kc, 'Religou a internet'); }
    }
    poe('chegou/' + id, g); e.anota('Banco', certo ? kf : 'chegou/' + id, certo ? `Recebeu ${R(v)} em Pix` : `Chegou um Pix de ${R(v)} para conferir`);   // fatura já paga ou mudada: o Pix vai para a lista, e uma pessoa decide
  });
  e.espalha(mudou); conta(e); e.ctx.waitUntil(e.celular([{ tipo: 'pago', titulo: certo ? 'Pix recebido' : 'Pix para conferir', texto: certo ? `${R(v)}. A baixa já foi feita.` : `${R(v)}. Toque para achar a fatura.`, url: '#/p/chegou', tag: id }]));
}
export async function desliga(e, q) { const l = e.q.exec("SELECT DISTINCT f FROM pix WHERE st='aberto' LIMIT 60").toArray(); if (ligado(e)) for (const p of l) await cancela(e, p.f); e.q.exec("UPDATE pix SET st='fora' WHERE st='aberto'"); apaga(e, 'mp', 'mpate', 'mpid', 'mpnome', 'mpdesde', 'mpfora', 'mpst'); e.anota(q, 'empresa', 'Desligou a conta do Mercado Pago'); conta(e); }
