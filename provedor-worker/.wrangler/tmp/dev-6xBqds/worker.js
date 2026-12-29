var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
import { DurableObject as DurableObject2 } from "cloudflare:workers";

// login.js
var PROJETO = "hr-smart-barbearia";
var FS = `https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents`;
var dec = /* @__PURE__ */ __name((s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), "dec");
var J = /* @__PURE__ */ __name((s) => JSON.parse(new TextDecoder().decode(dec(s))), "J");
var guardadas = null;
var ate = 0;
async function chaves(nova) {
  if (guardadas && Date.now() < ate && !nova) return guardadas;
  const r = await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com");
  if (!r.ok) throw new Error("chaves do Google");
  guardadas = (await r.json()).keys;
  ate = Date.now() + 36e5;
  return guardadas;
}
__name(chaves, "chaves");
async function pessoa(t, env, agora = Date.now(), ks) {
  if (typeof t !== "string" || !t || t.length > 5e3) return null;
  if (env.TESTE_LOGIN === "sim") {
    const m = t.match(/^teste:([^:]+@[^:]+)$/);
    return m ? { email: m[1].toLowerCase(), exp: agora + 36e5 } : null;
  }
  const p = t.split(".");
  if (p.length !== 3) return null;
  let c, d;
  try {
    c = J(p[0]);
    d = J(p[1]);
  } catch {
    return null;
  }
  const s = agora / 1e3;
  if (c.alg !== "RS256") return null;
  let j = (ks || await chaves()).find((k) => k.kid === c.kid);
  if (!j && !ks) j = (await chaves(true)).find((k) => k.kid === c.kid);
  if (!j) return null;
  try {
    const k = await crypto.subtle.importKey("jwk", { kty: "RSA", n: j.n, e: j.e }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    if (!await crypto.subtle.verify("RSASSA-PKCS1-v1_5", k, dec(p[2]), new TextEncoder().encode(p[0] + "." + p[1]))) return null;
  } catch {
    return null;
  }
  if (d.aud !== PROJETO || d.iss !== "https://securetoken.google.com/" + PROJETO || !d.sub || !(d.exp > s) || !(d.iat <= s + 60) || d.email_verified !== true || !d.email) return null;
  return { email: String(d.email).toLowerCase(), exp: d.exp * 1e3 };
}
__name(pessoa, "pessoa");
async function daHR(t, env) {
  const p = await pessoa(t, env);
  if (!p) return null;
  if (env.TESTE_LOGIN === "sim") return p.email === "hr@teste.com" ? p : null;
  const r = await fetch(`${FS}/hrsm/config`, { headers: { Authorization: "Bearer " + t } });
  if (!r.ok) return null;
  const l = ((await r.json()).fields?.admins?.arrayValue?.values || []).map((v) => String(v.stringValue || "").toLowerCase());
  return l.includes(p.email) ? p : null;
}
__name(daHR, "daHR");

// banco.js
var DIA = 864e5;
var FUSO = 108e5;
var cent = /* @__PURE__ */ __name((v) => Math.round(v * 100) / 100, "cent");
var dia0 = /* @__PURE__ */ __name((t) => Math.floor((t - FUSO) / DIA) * DIA + FUSO, "dia0");
var enc = new TextEncoder();
var R = /* @__PURE__ */ __name((v) => "R$ " + Number(v).toFixed(2).replace(".", ","), "R");
var b64 = /* @__PURE__ */ __name((b) => btoa(String.fromCharCode(...new Uint8Array(b))), "b64");
var de64 = /* @__PURE__ */ __name((s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), "de64");
var url64 = /* @__PURE__ */ __name((b) => b64(b).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), "url64");
var sorteia = /* @__PURE__ */ __name((n) => url64(crypto.getRandomValues(new Uint8Array(n))), "sorteia");
var teste = /* @__PURE__ */ __name((env) => env.TESTE_LOGIN === "sim" && env.MP_API, "teste");
var api = /* @__PURE__ */ __name((env) => teste(env) || "https://api.mercadopago.com", "api");
var porta = /* @__PURE__ */ __name((env) => teste(env) ? env.MP_API + "/authorization" : "https://auth.mercadopago.com.br/authorization", "porta");
var pronto = /* @__PURE__ */ __name((env) => !!(env.MP_APP && env.MP_SEGREDO && env.MP_AVISO), "pronto");
var TABELAS = ["CREATE TABLE IF NOT EXISTS pix (mp TEXT PRIMARY KEY, f TEXT NOT NULL, c TEXT NOT NULL, v REAL NOT NULL, fv REAL NOT NULL, cod TEXT NOT NULL, ate INTEGER NOT NULL, t INTEGER NOT NULL, st TEXT NOT NULL, pg INTEGER NOT NULL DEFAULT 0, tx REAL NOT NULL DEFAULT 0, vi INTEGER NOT NULL DEFAULT 0)", "CREATE INDEX IF NOT EXISTS pixf ON pix (f)"];
var cofre = /* @__PURE__ */ __name(async (env) => crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", enc.encode("provedor-mp|" + env.MP_SEGREDO)), "AES-GCM", false, ["encrypt", "decrypt"]), "cofre");
var fechaT = /* @__PURE__ */ __name(async (env, o) => {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return b64(iv) + "." + b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await cofre(env), enc.encode(JSON.stringify(o))));
}, "fechaT");
var abreT = /* @__PURE__ */ __name(async (env, s) => {
  const [iv, d] = s.split(".").map(de64);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, await cofre(env), d)));
}, "abreT");
async function chama(env, rota, { tk, m = "GET", d, ch } = {}) {
  try {
    const r = await fetch(api(env) + rota, { method: m, headers: { accept: "application/json", ...d ? { "content-type": "application/json" } : {}, ...tk ? { authorization: "Bearer " + tk } : {}, ...ch ? { "X-Idempotency-Key": ch } : {} }, body: d ? JSON.stringify(d) : void 0, signal: AbortSignal.timeout(12e3) });
    let j = {};
    try {
      j = await r.json();
    } catch {
    }
    return { st: r.status, j };
  } catch {
    return { st: 0, j: {} };
  }
}
__name(chama, "chama");
async function assinado(env, id, req) {
  const s = Object.fromEntries((req.headers.get("x-signature") || "").split(",").map((p) => p.trim().split("="))), rid = req.headers.get("x-request-id");
  if (!s.ts || !/^[0-9a-f]{64}$/i.test(s.v1 || "")) return false;
  const k = await crypto.subtle.importKey("raw", enc.encode(env.MP_AVISO), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  return crypto.subtle.verify("HMAC", k, Uint8Array.from(s.v1.match(/../g), (h) => parseInt(h, 16)), enc.encode(`id:${id.toLowerCase()};${rid ? `request-id:${rid};` : ""}ts:${s.ts};`));
}
__name(assinado, "assinado");
var ligado = /* @__PURE__ */ __name((e) => pronto(e.env) && !!e.info("mp") && !e.info("mpfora"), "ligado");
var apaga = /* @__PURE__ */ __name((e, ...l) => {
  for (const k of l) e.q.exec("DELETE FROM info WHERE k=?", k);
}, "apaga");
function estado(e) {
  const m = dia0(Date.now()), ini = Date.parse(new Date(m - FUSO).toISOString().slice(0, 8) + "01T03:00:00Z"), r = e.um("SELECT COUNT(*) n, COALESCE(SUM(v),0) v, COALESCE(SUM(tx),0) tx FROM pix WHERE st='pago' AND pg>=?", ini);
  return { t: "banco", pode: pronto(e.env) ? 1 : 0, on: ligado(e) ? 1 : 0, fora: e.info("mpfora") ? 1 : 0, nome: e.info("mpnome") || "", desde: Number(e.info("mpdesde")) || 0, mes: { n: r.n, v: cent(r.v), tx: cent(r.tx) } };
}
__name(estado, "estado");
var conta = /* @__PURE__ */ __name((e) => {
  const s = estado(e);
  for (const w of e.todos()) {
    const u = e.membro(w.deserializeAttachment().email);
    if (u) e.manda(w, u.dono ? s : { t: "banco", on: s.on });
  }
}, "conta");
async function comeca(e, volta2) {
  const s = `${e.info("slug")}.${sorteia(18)}`, v = sorteia(40);
  e.info("mpst", JSON.stringify({ s, v, ate: Date.now() + 6e5, volta: volta2 }));
  return `${porta(e.env)}?${new URLSearchParams({ client_id: e.env.MP_APP, response_type: "code", platform_id: "mp", state: s, redirect_uri: volta2, code_challenge: url64(await crypto.subtle.digest("SHA-256", enc.encode(v))), code_challenge_method: "S256" })}`;
}
__name(comeca, "comeca");
async function guarda(e, j) {
  const s = await fechaT(e.env, { a: j.access_token, r: j.refresh_token });
  e.info("mp", s);
  e.info("mpate", Date.now() + (Number(j.expires_in) || 15552e3) * 1e3);
  apaga(e, "mpfora");
}
__name(guarda, "guarda");
async function volta(e, code, st) {
  let q;
  try {
    q = JSON.parse(e.info("mpst"));
  } catch {
  }
  if (!q || q.s !== st || q.ate < Date.now()) return 0;
  apaga(e, "mpst");
  const r = await chama(e.env, "/oauth/token", { m: "POST", d: { client_id: e.env.MP_APP, client_secret: e.env.MP_SEGREDO, grant_type: "authorization_code", code, redirect_uri: q.volta, code_verifier: q.v } });
  if (r.st !== 200 || !r.j.access_token || !r.j.refresh_token) return 0;
  const id = String(r.j.user_id || ""), eu = await chama(e.env, "/users/me", { tk: r.j.access_token }), antes = e.info("mpid");
  if (antes && antes !== id) e.q.exec("UPDATE pix SET st='fora' WHERE st='aberto'");
  await guarda(e, r.j);
  e.info("mpid", id);
  e.info("mpnome", String(eu.j.company?.brand_name || eu.j.nickname || [eu.j.first_name, eu.j.last_name].filter(Boolean).join(" ") || "Mercado Pago").replace(/[<>]/g, "").slice(0, 60));
  e.info("mpdesde", Date.now());
  e.anota("Dono", "empresa", "Ligou a conta do Mercado Pago");
  if (!await e.ctx.storage.getAlarm()) await e.ctx.storage.setAlarm(Date.now() + 36e5);
  conta(e);
  return 1;
}
__name(volta, "volta");
function caiu(e) {
  if (e.info("mpfora")) return;
  e.info("mpfora", 1);
  e.anota("Mercado Pago", "empresa", "A conta foi desligada pelo Mercado Pago");
  conta(e);
  e.ctx.waitUntil(e.celular([{ tipo: "caixa", titulo: "Baixa autom\xE1tica parou", texto: "Ligue de novo a conta do Mercado Pago em Ajustes.", url: "#/p/ajustes", tag: "mpfora" }]));
}
__name(caiu, "caiu");
async function ficha(e, nova) {
  if (!e.info("mp") || !pronto(e.env)) return "";
  let t;
  try {
    t = await abreT(e.env, e.info("mp"));
  } catch {
    caiu(e);
    return "";
  }
  if (!nova && Number(e.info("mpate")) - Date.now() > 30 * DIA) return t.a;
  return e.mpR || (e.mpR = (async () => {
    const r = await chama(e.env, "/oauth/token", { m: "POST", d: { client_id: e.env.MP_APP, client_secret: e.env.MP_SEGREDO, grant_type: "refresh_token", refresh_token: t.r } });
    if (r.st === 200 && r.j.access_token) {
      await guarda(e, { refresh_token: t.r, ...r.j });
      return r.j.access_token;
    }
    if (r.st === 400 || r.st === 401) {
      if (nova || Number(e.info("mpate")) < Date.now()) {
        caiu(e);
        return "";
      }
    }
    return nova ? "" : t.a;
  })().finally(() => {
    e.mpR = null;
  }));
}
__name(ficha, "ficha");
async function com(e, rota, o = {}) {
  let tk = await ficha(e);
  if (!tk) return { st: 0, j: {} };
  let r = await chama(e.env, rota, { ...o, tk });
  if (r.st === 401) {
    tk = await ficha(e, 1);
    if (tk) r = await chama(e.env, rota, { ...o, tk });
  }
  return r;
}
__name(com, "com");
var juro = /* @__PURE__ */ __name((f, multa, h) => {
  const n = Math.round((h - dia0(f.venc)) / DIA);
  return multa && n > 0 ? cent(f.valor * 0.02 + f.valor * 0.01 / 30 * n) : 0;
}, "juro");
async function pix(e, fid, origem) {
  e.mpF = e.mpF || /* @__PURE__ */ new Map();
  if (e.mpF.has(fid)) return e.mpF.get(fid);
  const p = faz(e, fid, origem).finally(() => e.mpF.delete(fid));
  e.mpF.set(fid, p);
  return p;
}
__name(pix, "pix");
async function faz(e, fid, origem) {
  const f = e.reg("faturas/" + fid);
  if (!f || f.pago || !ligado(e)) return null;
  const agora = Date.now(), h = dia0(agora), v = cent(f.valor + juro(f, e.reg("cfg")?.multa !== 0, h));
  if (!(v > 0)) return null;
  const tem = e.um("SELECT * FROM pix WHERE f=? AND st='aberto' ORDER BY t DESC LIMIT 1", fid);
  if (tem && tem.v === v && tem.fv === f.valor && tem.ate > agora + 12e5) return { f: fid, cod: tem.cod, v, ate: tem.ate };
  await cancela(e, fid);
  if (e.um("SELECT 1 x FROM pix WHERE f=? AND st='aberto'", fid) && await confere(e, fid)) return null;
  const n = e.um("SELECT COUNT(*) n FROM pix WHERE f=?", fid).n, ate2 = Math.max(agora + 36e5, Math.min(Math.max(h, dia0(f.venc)) + DIA - 1e3, agora + 29 * DIA)), slug = e.info("slug");
  const r = await com(e, "/v1/payments", { m: "POST", ch: url64(await crypto.subtle.digest("SHA-256", enc.encode([slug, e.info("mpid"), fid, v, n].join("|")))), d: { transaction_amount: v, payment_method_id: "pix", description: `Internet, vencimento ${new Date(f.venc - FUSO).toISOString().slice(0, 10).split("-").reverse().join("/")}`, external_reference: `${slug}.${fid}`, notification_url: `${origem}/mp/aviso?s=${slug}&source_news=webhooks`, date_of_expiration: new Date(ate2 - FUSO).toISOString().replace("Z", "-03:00"), payer: { email: `fatura-${fid.toLowerCase().replace(/[^a-z0-9]/g, "")}@hrsmart.app.br` } } });
  const cod = r.j.point_of_interaction?.transaction_data?.qr_code;
  if (r.st < 200 || r.st > 201 || !r.j.id || !cod) return null;
  e.q.exec("INSERT INTO pix (mp,f,c,v,fv,cod,ate,t,st,vi) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,'aberto',?8) ON CONFLICT(mp) DO NOTHING", String(r.j.id), fid, String(f.c), v, f.valor, cod, ate2, agora);
  const d = e.reg("faturas/" + fid);
  if (!d || d.pago || d.valor !== f.valor) {
    await cancela(e, fid);
    return null;
  }
  return { f: fid, cod, v, ate: ate2 };
}
__name(faz, "faz");
async function cancela(e, fid) {
  for (const p of e.q.exec("SELECT mp FROM pix WHERE f=? AND st='aberto'", fid).toArray()) {
    const r = await com(e, "/v1/payments/" + p.mp, { m: "PUT", d: { status: "cancelled" } });
    if (r.st === 200 && r.j.status === "cancelled") e.q.exec("UPDATE pix SET st='fora' WHERE mp=? AND st='aberto'", p.mp);
    else if (r.st) await olha(e, p.mp);
  }
}
__name(cancela, "cancela");
async function confere(e, fid) {
  let n = 0;
  for (const p of e.q.exec("SELECT mp FROM pix WHERE f=? AND st='aberto'", fid).toArray()) if (await olha(e, p.mp) === "pago") n++;
  return n;
}
__name(confere, "confere");
async function confereTudo(e, max = 40) {
  if (!ligado(e)) return;
  for (const p of e.q.exec("SELECT mp FROM pix WHERE st='aberto' ORDER BY vi LIMIT ?", max).toArray()) await olha(e, p.mp);
}
__name(confereTudo, "confereTudo");
async function olha(e, id) {
  const p = e.um("SELECT * FROM pix WHERE mp=?", id);
  if (!p) return "";
  e.q.exec("UPDATE pix SET vi=? WHERE mp=?", Date.now(), id);
  const { st, j } = await com(e, "/v1/payments/" + id);
  if (st !== 200 || String(j.id) !== id || j.external_reference !== `${e.info("slug")}.${p.f}` || String(j.collector_id ?? e.info("mpid")) !== e.info("mpid")) return "";
  const a = e.um("SELECT st FROM pix WHERE mp=?", id).st;
  if (j.status === "approved" && a !== "pago" && a !== "volta") {
    baixa(e, p, j);
    return "pago";
  }
  if ((j.status === "refunded" || j.status === "charged_back") && a === "pago") {
    e.q.exec("UPDATE pix SET st='volta' WHERE mp=?", id);
    e.anota("Mercado Pago", "faturas/" + p.f, `Um Pix de ${R(p.v)} foi devolvido`);
    e.ctx.waitUntil(e.celular([{ tipo: "pago", titulo: "Pix devolvido", texto: `${R(p.v)}. Confira a fatura.`, url: "#/p/chegou", tag: "dev" + id }]));
    return "volta";
  }
  if ((j.status === "cancelled" || j.status === "rejected") && a === "aberto") e.q.exec("UPDATE pix SET st='fora' WHERE mp=?", id);
  return a === "pago" ? "pago" : "";
}
__name(olha, "olha");
function baixa(e, p, j) {
  const agora = Date.now(), t = Math.min(Date.parse(j.date_approved) || agora, agora), v = cent(Number(j.transaction_amount)), tx = cent((j.fee_details || []).reduce((s, q) => s + (Number(q.amount) || 0), 0)), kf = "faturas/" + p.f, f = e.reg(kf), id = "mp" + p.mp, mudou = {}, poe = /* @__PURE__ */ __name((k, o) => {
    const s = JSON.stringify(o);
    e.grava(k, s);
    mudou[k] = s;
  }, "poe");
  const certo = f && !f.pago && String(f.c) === p.c && f.valor === p.fv && v === p.v, nome = String([j.payer?.first_name, j.payer?.last_name].filter(Boolean).join(" ")).replace(/[<>]/g, "").slice(0, 60) || String(e.reg("clientes/" + p.c)?.nome || "").slice(0, 60), g = { id, t, h: 1, v, c: p.c, ...nome ? { nome } : {}, via: "Banco" };
  e.ctx.storage.transactionSync(() => {
    e.q.exec("UPDATE pix SET st='pago', pg=?, tx=? WHERE mp=?", t, tx, p.mp);
    if (certo) {
      const rb = "r" + id, n = { ...f, pago: t, forma: "Pix", rec: v, rb, ch: id, por: "Banco" };
      delete n.diz;
      poe(kf, n);
      Object.assign(g, { rb, c: f.c, q: "Banco" });
      const kc = "clientes/" + f.c, c = e.reg(kc), h = dia0(agora), deve = e.q.exec("SELECT v FROM reg WHERE json_extract(v,'$.c')=? AND k LIKE 'faturas/%'", f.c).toArray().map((q) => JSON.parse(q.v)).some((q) => !q.pago && q.venc < h);
      if (c && !deve && (c.aviso !== void 0 || c.confia !== void 0 || c.st === "suspenso")) {
        const d = { ...c };
        delete d.aviso;
        delete d.confia;
        if (d.st === "suspenso") d.st = "ativo";
        poe(kc, d);
        if (c.st === "suspenso") e.anota("Banco", kc, "Religou a internet");
      }
    }
    poe("chegou/" + id, g);
    e.anota("Banco", certo ? kf : "chegou/" + id, certo ? `Recebeu ${R(v)} em Pix` : `Chegou um Pix de ${R(v)} para conferir`);
  });
  e.espalha(mudou);
  conta(e);
  e.ctx.waitUntil(e.celular([{ tipo: "pago", titulo: certo ? "Pix recebido" : "Pix para conferir", texto: certo ? `${R(v)}. A baixa j\xE1 foi feita.` : `${R(v)}. Toque para achar a fatura.`, url: "#/p/chegou", tag: id }]));
}
__name(baixa, "baixa");
async function desliga(e, q) {
  const l = e.q.exec("SELECT DISTINCT f FROM pix WHERE st='aberto' LIMIT 60").toArray();
  if (ligado(e)) for (const p of l) await cancela(e, p.f);
  e.q.exec("UPDATE pix SET st='fora' WHERE st='aberto'");
  apaga(e, "mp", "mpate", "mpid", "mpnome", "mpdesde", "mpfora", "mpst");
  e.anota(q, "empresa", "Desligou a conta do Mercado Pago");
  conta(e);
}
__name(desliga, "desliga");

// empresa.js
import { DurableObject } from "cloudflare:workers";

// regras.js
var LER = { faturas: ["cob", "din"], acordos: ["cob", "din"], movs: ["cob", "din"], cxs: ["cob", "din"], cx: ["cob", "din"], docs: ["cob"], contas: ["din"], notas: ["aj", "cob"], chegou: ["cob", "din"], creds: ["cob", "din", "aj"] };
var MEXER = { chegou: ["cob"], creds: ["cob", "aj", "din"], frases: ["aj"], acordos: ["cob"], movs: ["cob"], cxs: ["cob"], cx: ["cob"], docs: ["cob"], contas: ["din"], planos: ["aj"], caixas: ["aj", "rede"], tecs: ["aj"], cfg: ["aj"], regua: ["aj"], mod: ["aj"], bairros: ["aj", "rede"], empresa: ["dono"], saiu: ["cob", "aj"], notas: ["aj", "cob"], fotos: ["aj"] };
var LIVRE = /* @__PURE__ */ new Set(["clientes", "os", "conv", "ats", "est", "quedas", "vales", "inter", "saiu"]);
var SO_CRIA = /* @__PURE__ */ new Set(["movs", "cxs", "acordos", "ats"]);
var pode = /* @__PURE__ */ __name((u, l) => !!u && (u.dono || l.some((p) => p !== "dono" && u.ve && u.ve[p])), "pode");
var col = /* @__PURE__ */ __name((k) => k.split("/")[0], "col");
var le = /* @__PURE__ */ __name((u, k) => {
  const l = LER[col(k)];
  return !l || pode(u, l);
}, "le");
var dia = /* @__PURE__ */ __name((t) => new Date(t - 3 * 36e5).toISOString().slice(0, 10), "dia");
var muda = /* @__PURE__ */ __name((a, b, l) => l.some((k) => JSON.stringify(a?.[k]) !== JSON.stringify(b?.[k])), "muda");
var din = /* @__PURE__ */ __name((v) => typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 1e6, "din");
function confere2(u, k, a, n, ver, agora = Date.now()) {
  const c = col(k);
  if (!LIVRE.has(c) && !MEXER[c] && c !== "faturas") return "campo desconhecido";
  if (SO_CRIA.has(c) && a) {
    if (c === "ats" && n === null && pode(u, ["aj"])) return "";
    return "n\xE3o se altera";
  }
  if (c === "faturas") {
    if (a && a.pago) {
      const volta2 = n && !n.pago && n.valor === a.valor && n.venc === a.venc && n.c === a.c;
      if (!volta2) return "fatura j\xE1 paga";
      if (dia(a.pago) !== dia(agora) && !u.dono) return "s\xF3 no mesmo dia";
      return pode(u, ["cob"]) ? "" : "sem acesso";
    }
    if (n && (!din(n.valor) || !n.c || !Number.isFinite(n.venc))) return "valor errado";
    if (n?.pago && (!Number.isFinite(n.pago) || n.pago > agora + 6e5 || !n.forma || n.rec !== void 0 && !din(n.rec))) return "pagamento errado";
    if (n?.ch && n.pago) {
      const q = ver("chegou/" + n.ch);
      if (!q || q.rb !== n.rb) return "esse Pix j\xE1 foi usado";
      if (n.rec > q.v + 0.011) return "pagamento errado";
    }
    if (a && n && a.c !== n.c) return "fatura n\xE3o troca de cliente";
    if (a && n && a.valor !== n.valor && !pode(u, ["aj", "din"])) return "s\xF3 o dono muda o valor";
    if (a && !n && !u.dono && pode(u, ["aj"]) && ver("clientes/" + a.c)?.pausa) return "";
    if (a && !n && !u.dono && !(ver.acordo && ver.acordo(a.c))) return "fatura s\xF3 sai em acordo";
    if (pode(u, ["cob"])) {
      if (n?.pago && n.rec !== void 0 && !u.dono && !(u.ve && u.ve.din) && n.rec < n.valor * 0.9 - 0.011) return "desconto acima de 10%";
      return "";
    }
    if (a || !n || n.pago) return "sem acesso";
    const cl = ver("clientes/" + n.c), p = cl && ver("planos/" + cl.plano);
    return p && Math.abs(p.preco - n.valor) < 0.011 && !ver.fat(n.c) ? "" : "sem acesso";
  }
  if (c === "clientes") {
    if (n === null) return u.dono ? "" : "sem acesso";
    if (a && muda(a, n, ["st", "plano", "aviso", "confia", "dv", "premiado", "pausa", "pausas"]) && !pode(u, ["cob", "aj"])) return "sem acesso";
    if (a && n.apagado && !a.apagado && !pode(u, ["aj"])) return "sem acesso";
    if (a?.contrato && muda(a, n, ["contrato"]) && !pode(u, ["aj"])) return "contrato j\xE1 assinado";
    return "";
  }
  if (MEXER[c] && !pode(u, MEXER[c]) && !(c === "empresa" && u.dono)) {
    if (c === "saiu" && a && n && !Object.keys({ ...a, ...n }).some((q) => q !== "dev" && JSON.stringify(a[q]) !== JSON.stringify(n[q]))) return "";
    return "sem acesso";
  }
  if (c === "fotos") return a && !n && pode(u, ["aj"]) ? "" : "sem acesso";
  if (c === "chegou") {
    const uso = a?.rb && (!ver.rb || ver.rb(a.rb));
    if (!n) return uso ? "esse Pix j\xE1 foi usado" : "";
    if (!a) return n.via !== "Extrato" || !din(n.v) || !n.v || !Number.isFinite(n.t) || n.t > agora + 864e5 ? "pedido errado" : "";
    if (muda(a, n, ["id", "v", "t", "via"]) || n.nome !== void 0 && n.nome !== a.nome) return "n\xE3o se altera";
    return uso && n.rb && n.rb !== a.rb ? "esse Pix j\xE1 foi usado" : "";
  }
  if (c === "creds") {
    if (!n) return a?.f ? "n\xE3o se altera" : "";
    if (a) return muda(a, n, ["id", "c", "v", "min", "a", "b"]) ? "n\xE3o se altera" : "";
    const cl = ver("clientes/" + n.c), p = cl && ver("planos/" + cl.plano), m = (n.b - n.a) / 6e4;
    return p && din(n.v) && n.b <= agora + 6e5 && m > 0 && n.min >= 0 && n.min <= m + 1 && n.v <= Math.min(p.preco, p.preco / 43200 * n.min) + 0.011 ? "" : "valor errado";
  }
  if (c === "frases") return n && (typeof n.tt !== "string" || typeof n.tx !== "string" || n.tx.length > 1e3) ? "pedido errado" : "";
  if (c === "notas") return a && n && !muda(a, n, ["id", "c", "tec", "n", "tx", "t", "tipo"]) ? "" : "s\xF3 o cliente d\xE1 a nota";
  if (c === "os" && n === null && !u.dono) return "sem acesso";
  return "";
}
__name(confere2, "confere");
function frase(k, a, n) {
  const c = col(k), r = /* @__PURE__ */ __name((v) => "R$ " + Number(v).toFixed(2).replace(".", ","), "r");
  if (c === "faturas") return !n ? "Tirou uma fatura" : !a ? `Criou fatura de ${r(n.valor)}` : n.pago && !a.pago ? `Recebeu ${r(n.rec ?? n.valor)} em ${String(n.forma).slice(0, 12)}` : a.pago && !n.pago ? `Desfez recebimento de ${r(a.rec ?? a.valor)}` : a.valor !== n.valor ? `Mudou a fatura de ${r(a.valor)} para ${r(n.valor)}` : a.venc !== n.venc ? "Mudou o vencimento" : n.prom && n.prom !== a.prom ? "Anotou prazo para pagar" : muda(a, n, ["av"]) && n.av ? "Mandou aviso de cobran\xE7a" : "";
  if (c === "clientes") return !n ? "Apagou cliente" : !a ? "Cadastrou cliente" : n.apagado && !a.apagado ? "Apagou os dados do cliente" : !!a.corte !== !!n.corte ? n.corte ? "Cortou no equipamento" : "Religou no equipamento" : a.st !== n.st ? { suspenso: "Suspendeu a internet", ativo: "Religou a internet", cancelado: "Cancelou a internet", pausado: "Pausou a internet" }[n.st] || "Mudou a situa\xE7\xE3o" : a.plano !== n.plano ? "Trocou o plano" : muda(a, n, ["confia"]) && n.confia ? "Liberou na confian\xE7a" : n.contrato && !a.contrato ? "Contrato assinado" : muda(a, n, ["nome", "tel", "rua", "bairro", "cx", "porta", "dv"]) ? "Mudou o cadastro" : "";
  if (c === "os") return !n ? "Apagou chamado" : !a ? `Abriu chamado: ${String(n.tipo).slice(0, 30)}` : a.st !== n.st && n.st === "feito" ? "Terminou a visita" : a.tec !== n.tec ? n.tec ? `Passou a visita para ${String(n.tec).slice(0, 20)}` : "Tirou o t\xE9cnico da visita" : "";
  if (c === "movs") return n.k === "s" ? `Retirou ${r(n.v)} do caixa` : `Colocou ${r(n.v)} no caixa`;
  if (c === "cx") return n ? "Abriu o caixa" : "";
  if (c === "cxs") return `Fechou o caixa com ${r(n.cont)}${n.dif ? `, diferen\xE7a de ${r(Math.abs(n.dif))}${n.dif < 0 ? " a menos" : " a mais"}` : ""}`;
  if (c === "acordos") return `Fez acordo de ${r(n.v)}`;
  if (c === "creds") return !a && n ? `Deu desconto de queda de ${r(n.v)}` : "";
  if (c === "frases") return !n ? "Apagou uma mensagem pronta" : "Mudou as mensagens prontas";
  if (c === "chegou") return n?.nao && !a?.nao ? `Marcou ${r(n.v)} como n\xE3o sendo de cliente` : a?.rb && n && !n.rb ? `Desligou um Pix de ${r(n.v)}` : "";
  if (c === "fotos") return !n ? "Apagou uma foto" : "";
  if (c === "notas") return n?.ok && !a?.ok ? "Resolveu uma nota baixa" : "";
  if (c === "planos") return !a ? "Criou plano" : !n ? "Apagou plano" : "Mudou plano";
  if (c === "contas") return n?.pago && !a?.pago ? `Pagou conta de ${r(n.v)}` : !a ? "Anotou conta" : "";
  if (c === "empresa") return muda(a, n, ["pix"]) ? "Mudou a chave Pix" : "Mudou os dados da empresa";
  if (c === "cfg" || c === "mod") return "Mudou os ajustes";
  return "";
}
__name(frase, "frase");

// ../pedidocerto-worker/avisos.js
var enc2 = /* @__PURE__ */ __name((b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), "enc");
var dec2 = /* @__PURE__ */ __name((s) => Uint8Array.from(atob(String(s).replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), "dec");
var T = /* @__PURE__ */ __name((s) => new TextEncoder().encode(s), "T");
var junta = /* @__PURE__ */ __name((...p) => {
  const o = new Uint8Array(p.reduce((n, x) => n + x.length, 0));
  let i = 0;
  for (const x of p) {
    o.set(x, i);
    i += x.length;
  }
  return o;
}, "junta");
var EC = { name: "ECDH", namedCurve: "P-256" };
var SIG = { name: "ECDSA", namedCurve: "P-256" };
async function novaChave() {
  const k = await crypto.subtle.generateKey(SIG, true, ["sign", "verify"]);
  return { jwk: await crypto.subtle.exportKey("jwk", k.privateKey), pub: enc2(await crypto.subtle.exportKey("raw", k.publicKey)) };
}
__name(novaChave, "novaChave");
var hkdf = /* @__PURE__ */ __name(async (salt, ikm, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]), n * 8)), "hkdf");
async function cifrar(sub, texto) {
  const ua = dec2(sub.keys.p256dh), e = await crypto.subtle.generateKey(EC, true, ["deriveBits"]), as = new Uint8Array(await crypto.subtle.exportKey("raw", e.publicKey));
  const seg = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: await crypto.subtle.importKey("raw", ua, EC, false, []) }, e.privateKey, 256));
  const ikm = await hkdf(dec2(sub.keys.auth), seg, junta(T("WebPush: info\0"), ua, as), 32), sal = crypto.getRandomValues(new Uint8Array(16));
  const k = await crypto.subtle.importKey("raw", await hkdf(sal, ikm, T("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]);
  const c = await crypto.subtle.encrypt({ name: "AES-GCM", iv: await hkdf(sal, ikm, T("Content-Encoding: nonce\0"), 12) }, k, junta(T(texto), new Uint8Array([2])));
  return junta(sal, new Uint8Array([0, 0, 16, 0, as.length]), as, new Uint8Array(c));
}
__name(cifrar, "cifrar");
function valeInscricao(s, extra) {
  try {
    const u = new URL(s.endpoint), h = u.hostname;
    if (extra && u.host === extra) return true;
    return u.protocol === "https:" && !u.port && s.endpoint.length < 1e3 && (h === "fcm.googleapis.com" || /\.(push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/.test(h)) && dec2(s.keys.p256dh).length === 65 && dec2(s.keys.auth).length === 16;
  } catch (e) {
    return false;
  }
}
__name(valeInscricao, "valeInscricao");
async function mandar(sub, dados, chave) {
  const k = await crypto.subtle.importKey("jwk", chave.jwk, SIG, false, ["sign"]), c = enc2(T('{"typ":"JWT","alg":"ES256"}')) + "." + enc2(T(JSON.stringify({ aud: new URL(sub.endpoint).origin, exp: Math.floor(Date.now() / 1e3) + 36e3, sub: "mailto:hrsmart.sistemas@gmail.com" })));
  const t = c + "." + enc2(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, T(c)));
  return (await fetch(sub.endpoint, { method: "POST", redirect: "manual", signal: AbortSignal.timeout(8e3), body: await cifrar(sub, JSON.stringify(dados)), headers: { "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: String(dados.ttl || 1800), Urgency: "high", Authorization: `vapid t=${t}, k=${chave.pub}` } })).status;
}
__name(mandar, "mandar");

// ../provedor/sistema/regua.js
globalThis.REGUA = /* @__PURE__ */ (() => {
  const DIA2 = 864e5, NOME = { "-3": ["3 dias antes", "Lembrete"], 0: ["No dia", "Vence hoje"], 3: ["3 dias depois", "Passou batido?"], 7: ["7 dias depois", "Aviso dos 15 dias"], 12: ["12 dias depois", "Propor dividir"] };
  function passo(f, c, regua, hoje) {
    if (!f || !c || f.pago || f.diz || c.apagado || c.st === "cancelado" || f.prom && f.prom >= hoje || c.confia && c.confia >= hoje) return null;
    const n = Math.round((hoje - f.venc) / DIA2), l = regua.filter((r) => r[1] && r[0] <= n).map((r) => r[0]);
    if (!l.length) return null;
    const d = Math.max(...l);
    if (d < 0 && n >= 0) return null;
    const ja = Object.keys(f.av || {}).map(Number);
    return ja.some((j) => j >= d) || Object.values(f.av || {}).some((t) => t >= hoje) ? null : d;
  }
  __name(passo, "passo");
  const texto = /* @__PURE__ */ __name((d, { nome, empresa, valor, venc, fim, hoje }) => {
    const n = Math.round((hoje - venc.t) / DIA2), oi = `Oi, ${nome}! Aqui \xE9 da ${empresa}.

`;
    return oi + { "-3": `A sua fatura de ${valor} vence ${n === -1 ? "amanh\xE3" : "em " + venc.s}.`, 0: n === 0 ? `A sua fatura de ${valor} vence hoje.` : `A sua fatura de ${valor} venceu em ${venc.s}.`, 3: `A fatura de ${valor}, que venceu em ${venc.s}, ainda est\xE1 em aberto. Pode ter passado batido.`, 7: `A sua fatura de ${valor}, que venceu em ${venc.s}, continua em aberto.

Este \xE9 o aviso de atraso: a partir de ${fim}, a internet pode ser suspensa.`, 12: `A sua fatura de ${valor}, que venceu em ${venc.s}, continua em aberto. Se ficar mais f\xE1cil, d\xE1 para dividir. \xC9 s\xF3 responder aqui.` }[d];
  }, "texto");
  return { NOME, passo, texto };
})();

// avisar.js
var col2 = /* @__PURE__ */ __name((k) => k.split("/")[0], "col");
var R2 = /* @__PURE__ */ __name((v) => "R$ " + Number(v).toFixed(2).replace(".", ","), "R");
var FUSO2 = 3 * 36e5;
var dia02 = /* @__PURE__ */ __name((t) => Math.floor((t - FUSO2) / 864e5) * 864e5 + FUSO2, "dia0");
var QUEM = { pago: ["cob"], pedido: ["cob", "aj", "rede"], parou: ["rede", "cob"], nota: ["aj", "cob"], pronta: ["cob", "aj"], caixa: ["dono"], aparelho: ["dono"], dia: ["cob"], visita: null };
var recebe = /* @__PURE__ */ __name((u, quer, d) => !!u && quer?.[d.tipo] !== 0 && (d.tipo === "visita" ? !!u.tec && u.tec === d.tec : d.tipo === "teste" || (QUEM[d.tipo] ? u.dono || pode(u, QUEM[d.tipo]) : false)), "recebe");
var quando = /* @__PURE__ */ __name((n, agora) => {
  const d = Math.round((dia02(n.dia) - dia02(agora)) / 864e5);
  return `${d <= 0 ? "Hoje" : d === 1 ? "Amanh\xE3" : new Date(n.dia - FUSO2).toISOString().slice(8, 10) + "/" + new Date(n.dia - FUSO2).toISOString().slice(5, 7)}${n.hora ? " \xE0s " + n.hora : ""}`;
}, "quando");
function novidades(mud, agora = Date.now()) {
  const l = [];
  for (const [k, a, n] of mud) {
    const c = col2(k);
    if (!n) continue;
    if (c === "faturas" && n.diz && !a?.diz && !n.pago) l.push({ tipo: "pago", titulo: "Avisou que pagou", texto: `${R2(n.valor)}. Confira no banco.`, url: "#/p/inicio/dizem", tag: "pago" + n.id });
    if (c === "notas" && !a && n.n <= 3) l.push({ tipo: "nota", titulo: `Nota ${n.n} na visita`, texto: `Com ${n.tec}. Ligue antes que ele cancele.`, url: "#/p/inicio/notas", tag: "nota" + n.id });
    if (c === "cxs" && !a && n.dif) l.push({ tipo: "caixa", titulo: n.dif < 0 ? "Faltou no caixa" : "Sobrou no caixa", texto: `${R2(Math.abs(n.dif))}, fechado por ${n.q}`, url: "#/p/caixa", tag: "cx" + n.t });
    if (c !== "os") continue;
    if (!a && n.site) l.push({ tipo: "pedido", titulo: "Novo pedido", texto: `Instala\xE7\xE3o em ${n.bairro}`, url: "#/p/chamados/" + n.id, tag: "os" + n.id });
    if (!a && n.link) l.push({ tipo: "parou", titulo: "Internet parou", texto: "Um cliente abriu chamado. Toque para ver.", url: "#/p/chamados/" + n.id, tag: "os" + n.id });
    if (n.tec && n.st === "agendado" && (a?.tec !== n.tec || a.dia !== n.dia || a.hora !== n.hora)) l.push({ tipo: "visita", tec: n.tec, titulo: a?.tec === n.tec ? "Visita mudou" : "Nova visita", texto: `${n.tipo}. ${quando(n, agora)}`, url: "#/t/" + n.id, tag: "vis" + n.id });
    if (a?.tec && a.tec !== n.tec && a.st === "agendado") l.push({ tipo: "visita", tec: a.tec, titulo: "Visita retirada", texto: "Passou para outra pessoa.", url: "#/t", tag: "vis" + n.id });
    if (a && a.st !== "feito" && n.st === "feito") l.push({ tipo: "pronta", titulo: "Visita terminada", texto: `${n.tec || "T\xE9cnico"}, ${n.tipo}`, url: "#/p/chamados", tag: "fim" + n.id });
  }
  return l.slice(0, 6);
}
__name(novidades, "novidades");
function proxima8(agora = Date.now()) {
  let t = dia02(agora) + 8 * 36e5;
  while (t <= agora || new Date(t - FUSO2).getUTCDay() === 0) t += 864e5;
  return t;
}
__name(proxima8, "proxima8");
function doDia(faturas, cli, regua, agora = Date.now()) {
  const h = dia02(agora), n = faturas.filter((f) => globalThis.REGUA.passo(f, cli(f.c), regua, h) != null).length;
  return n ? { tipo: "dia", titulo: n === 1 ? "1 aviso para mandar" : `${n} avisos para mandar`, texto: "As mensagens de hoje j\xE1 est\xE3o prontas.", url: "#/p/inicio/avisos", tag: "dia" } : null;
}
__name(doDia, "doDia");

// empresa.js
var CHAVE = /^[a-z0-9]{1,16}(\/[A-Za-z0-9_-]{1,40})?$/;
var MAIL = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,120}\.[a-z]{2,20}$/;
var MAX = { ap: 60, msg: 1e6, reg: 12e4, regs: 4e5, por10s: 150, gente: 40 };
var UM_ANO = 400 * 864e5;
var T2 = /* @__PURE__ */ __name((v, n) => String(v ?? "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n), "T");
var VE = /* @__PURE__ */ __name((v) => Object.fromEntries(["cob", "din", "rede", "aj"].map((k) => [k, v && v[k] ? 1 : 0])), "VE");
var junta2 = /* @__PURE__ */ __name((a, p) => {
  const n = { ...a };
  for (const [k, v] of Object.entries(p).slice(0, 60)) {
    if (k === "__proto__") continue;
    if (v && v.$x) delete n[k];
    else if (v && typeof v.$d === "number") n[k] = Math.max(0, Math.round(((+a[k] || 0) + v.$d) * 100) / 100);
    else n[k] = v;
  }
  return n;
}, "junta");
var VOLTA = /* @__PURE__ */ new Set(["clientes", "faturas", "os", "conv", "caixas", "est", "planos", "quedas", "contas", "ats", "movs", "acordos", "cxs", "docs", "saiu", "notas", "chegou", "creds", "frases"]);
var HIST = /* @__PURE__ */ new Set(["faturas", "os", "movs", "acordos", "chegou", "creds"]);
var LK = /^[A-Za-z0-9]{22}$/;
var PARADO = 60 * 864e5;
var Empresa = class extends DurableObject {
  static {
    __name(this, "Empresa");
  }
  constructor(ctx, env) {
    super(ctx, env);
    this.q = ctx.storage.sql;
    this.ritmo = /* @__PURE__ */ new Map();
    for (const s of [...TABELAS, "CREATE TABLE IF NOT EXISTS reg (k TEXT PRIMARY KEY, v TEXT NOT NULL, n INTEGER NOT NULL)", "CREATE INDEX IF NOT EXISTS regn ON reg (n)", "CREATE TABLE IF NOT EXISTS fim (k TEXT PRIMARY KEY, n INTEGER NOT NULL)", "CREATE INDEX IF NOT EXISTS fimn ON fim (n)", "CREATE TABLE IF NOT EXISTS push (ep TEXT PRIMARY KEY, email TEXT NOT NULL, d TEXT NOT NULL, t INTEGER NOT NULL)", "CREATE TABLE IF NOT EXISTS foto (id TEXT PRIMARY KEY, os TEXT NOT NULL, b TEXT NOT NULL)", "CREATE TABLE IF NOT EXISTS lk (t TEXT PRIMARY KEY, c TEXT NOT NULL)", "CREATE INDEX IF NOT EXISTS regc ON reg (json_extract(v,'$.c'))", "CREATE TABLE IF NOT EXISTS ap (id TEXT PRIMARY KEY, n INTEGER NOT NULL)", "CREATE TABLE IF NOT EXISTS gente (email TEXT PRIMARY KEY, d TEXT NOT NULL)", "CREATE TABLE IF NOT EXISTS aud (i INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL, q TEXT NOT NULL, k TEXT NOT NULL, a TEXT NOT NULL)", "CREATE TABLE IF NOT EXISTS info (k TEXT PRIMARY KEY, v TEXT NOT NULL)", "CREATE TABLE IF NOT EXISTS disp (id TEXT PRIMARY KEY, email TEXT NOT NULL, nm TEXT NOT NULL, t INTEGER NOT NULL, ult INTEGER NOT NULL, fora INTEGER NOT NULL DEFAULT 0)"]) this.q.exec(s);
  }
  um(s, ...a) {
    return this.q.exec(s, ...a).toArray()[0];
  }
  info(k, v) {
    if (v !== void 0) this.q.exec("INSERT INTO info (k,v) VALUES (?1,?2) ON CONFLICT(k) DO UPDATE SET v=?2", k, String(v));
    return this.um("SELECT v FROM info WHERE k=?", k)?.v;
  }
  membro(e) {
    const r = this.um("SELECT d FROM gente WHERE email=?", e);
    return r ? { ...JSON.parse(r.d), email: e } : null;
  }
  seq() {
    return Math.max(this.um("SELECT COALESCE(MAX(n),0) n FROM reg").n, this.um("SELECT COALESCE(MAX(n),0) n FROM fim").n);
  }
  grava(k, s) {
    const n = this.seq() + 1;
    if (k.startsWith("clientes/")) {
      const c = k.slice(9), t = s && JSON.parse(s).lk;
      this.q.exec("DELETE FROM lk WHERE c=?", c);
      if (LK.test(t || "")) this.q.exec("INSERT OR IGNORE INTO lk (t,c) VALUES (?,?)", t, c);
    }
    if (s === null) {
      this.q.exec("DELETE FROM reg WHERE k=?", k);
      if (k.startsWith("fotos/")) this.q.exec("DELETE FROM foto WHERE id=?", k.slice(6));
      this.q.exec("INSERT INTO fim (k,n) VALUES (?1,?2) ON CONFLICT(k) DO UPDATE SET n=?2", k, n);
    } else {
      this.q.exec("DELETE FROM fim WHERE k=?", k);
      this.q.exec("INSERT INTO reg (k,v,n) VALUES (?1,?2,?3) ON CONFLICT(k) DO UPDATE SET v=?2, n=?3", k, s, n);
    }
  }
  selo(u) {
    return [this.info("selo"), u.dono ? 1 : 0, ...["cob", "din", "rede", "aj"].map((k) => u.ve?.[k] ? 1 : 0)].join(".");
  }
  // mudou o acesso: o aparelho recebe tudo de novo
  reg(k) {
    const r = this.um("SELECT v FROM reg WHERE k=?", k);
    return r ? JSON.parse(r.v) : null;
  }
  anota(q, k, a) {
    if (a) this.q.exec("INSERT INTO aud (t,q,k,a) VALUES (?,?,?,?)", Date.now(), q, k, a);
  }
  // ---- chamadas da HR Smart (vêm do worker, que já conferiu quem pediu) ----
  async cria({ slug, nome, email, dono, logo, cor, luz }) {
    if (this.info("slug")) return false;
    this.info("slug", slug);
    this.info("ativa", "1");
    this.q.exec("INSERT INTO gente (email,d) VALUES (?,?)", email, JSON.stringify({ id: "g1", nome: T2(dono, 40) || "Dono", dono: 1, ve: VE({}) }));
    this.info("selo", crypto.randomUUID().slice(0, 8));
    this.grava("empresa", JSON.stringify({ nome: T2(nome, 60), ...logo ? { logo, ...cor && luz ? { cor, luz } : {} } : {} }));
    this.grava("tecs", "[]");
    for (const e of [["rot", "Roteador", "un"], ["onu", "Aparelho da fibra (ONU)", "un"], ["cabo", "Cabo de fibra", "m"], ["con", "Conector", "un"]]) this.grava("est/" + e[0], JSON.stringify({ id: e[0], n: e[1], q: 0, min: 0, u: e[2] }));
    this.anota("HR Smart", "empresa", "Criou o sistema");
    return true;
  }
  // ---- teste grátis: `ate` é quando acaba (0 = sem prazo). Quem conta é o servidor; mudar a data do aparelho não estica ----
  ate() {
    return Number(this.info("ate")) || 0;
  }
  vale() {
    const a = this.ate();
    return this.info("ativa") === "1" && (!a || Date.now() < a);
  }
  fim() {
    const a = this.ate();
    return a && Date.now() >= a ? 1 : 0;
  }
  derruba() {
    const m = JSON.stringify({ t: "pausado", fim: this.fim() });
    for (const w of this.ctx.getWebSockets()) {
      this.manda(w, m);
      w.close(4403, "pausado");
    }
  }
  async liga(v) {
    this.info("ativa", v ? "1" : "0");
    if (!v) this.derruba();
  }
  async prazo(ate2) {
    this.info("ate", ate2 || 0);
    this.anota("HR Smart", "empresa", ate2 ? "Teste gr\xE1tis at\xE9 " + new Date(ate2 - 108e5).toISOString().slice(0, 10).split("-").reverse().join("/") : "Cliente fixo");
    if (!this.vale()) this.derruba();
    else for (const w of this.todos()) this.manda(w, { t: "prazo", ate: ate2 || 0 });
  }
  async resumo() {
    const n = /* @__PURE__ */ __name((c) => this.um("SELECT COUNT(*) n FROM reg WHERE k LIKE ?", c + "/%").n, "n");
    return { clientes: n("clientes"), equipe: this.um("SELECT COUNT(*) n FROM gente").n, ap: this.um("SELECT COUNT(*) n FROM disp WHERE fora=0 AND ult>?", Date.now() - PARADO).n, lim: this.lim(), ult: this.um("SELECT MAX(t) t FROM aud")?.t || 0, on: this.ctx.getWebSockets().filter((w) => w.deserializeAttachment()).length, kb: Math.round(this.ctx.storage.sql.databaseSize / 1024) };
  }
  // ---- aparelhos autorizados: cada pessoa usa até `lim`; 60 dias parado sai da conta ----
  lim(n) {
    if (n !== void 0) this.info("lim", Math.min(10, Math.max(1, n | 0)) || 3);
    return Number(this.info("lim")) || 3;
  }
  async limite(n) {
    const l = this.lim(n);
    this.anota("HR Smart", "empresa", `Limite de ${l} por pessoa`);
    return l;
  }
  meus(email) {
    return this.q.exec("SELECT id,nm,t,ult FROM disp WHERE email=? AND fora=0 AND ult>? ORDER BY ult DESC", email, Date.now() - PARADO).toArray();
  }
  tiraAp(id, quem) {
    const d = this.um("SELECT email,nm FROM disp WHERE id=? AND fora=0", id);
    if (!d) return false;
    this.q.exec("UPDATE disp SET fora=1 WHERE id=?", id);
    this.anota(quem, "aparelho", `Desconectou ${d.nm} de ${this.membro(d.email)?.nome || d.email}`);
    for (const v of this.todos()) if (v.deserializeAttachment().id === id) {
      this.manda(v, { t: "tirado" });
      v.serializeAttachment(null);
      v.close(4403, "tirado");
    }
    return true;
  }
  // devolve o motivo para não entrar, ou nada quando pode
  aparelho(id, p, u, o, agora) {
    const d = this.um("SELECT email,fora FROM disp WHERE id=?", id);
    if (d?.fora) return { t: "tirado" };
    if (d?.email === p.email) {
      this.q.exec("UPDATE disp SET ult=? WHERE id=?", agora, id);
      return;
    }
    let l = this.meus(p.email);
    const lim = this.lim();
    if (l.length >= lim && l.some((a) => a.id === o.troca) && this.tiraAp(o.troca, u.nome)) l = this.meus(p.email);
    if (l.length >= lim) return { t: "cheio", lim, l };
    const nm = T2(o.a?.nm, 40) || T2(o.a?.tp, 12) || "Aparelho", primeiro = !this.um("SELECT 1 x FROM disp LIMIT 1");
    this.q.exec("INSERT INTO disp (id,email,nm,t,ult,fora) VALUES (?1,?2,?3,?4,?4,0) ON CONFLICT(id) DO UPDATE SET email=?2, nm=?3, t=?4, ult=?4", id, p.email, nm, agora);
    this.anota(u.nome, "aparelho", `Entrou com ${nm}`);
    if (!primeiro) {
      for (const v of this.todos()) if (this.membro(v.deserializeAttachment().email)?.dono) this.manda(v, { t: "apnovo", q: u.nome, nm });
      this.ctx.waitUntil(this.celular([{ tipo: "aparelho", titulo: "Aparelho novo entrou", texto: `${nm}. N\xE3o reconhece? Desconecte em Equipe.`, url: "#/p/equipe", tag: "ap" + id }], p.email));
    }
  }
  listaAp(w, e, u) {
    const on = new Set(this.todos().map((v) => v.deserializeAttachment().id));
    const l = (u.dono ? this.q.exec("SELECT id,email,nm,t,ult FROM disp WHERE fora=0 AND ult>? ORDER BY ult DESC LIMIT 200", Date.now() - PARADO).toArray() : this.meus(e.email).map((a) => ({ ...a, email: e.email }))).filter((a) => this.membro(a.email)).map((a) => ({ ...a, q: this.membro(a.email).nome, on: on.has(a.id) ? 1 : 0, eu: a.id === e.id ? 1 : 0 }));
    this.manda(w, { t: "aps", l, lim: this.lim() });
  }
  // ---- ligação ----
  async fetch(req) {
    const raiz = req.headers.get("x-raiz");
    if (raiz && raiz !== this.info("raiz")) this.info("raiz", raiz);
    const p = new WebSocketPair(), t = this.ctx.getWebSockets(), sem = t.filter((w) => !w.deserializeAttachment());
    if (t.length >= MAX.ap && sem.length) sem[0].close(4001, "cheia");
    if (!this.info("slug")) {
      p[1].accept();
      p[1].send('{"t":"nada"}');
      p[1].close(4404, "nada");
    } else this.ctx.acceptWebSocket(p[1]);
    return new Response(null, { status: 101, webSocket: p[0] });
  }
  manda(w, o) {
    try {
      w.send(typeof o === "string" ? o : JSON.stringify(o));
    } catch {
    }
  }
  todos(menos) {
    return this.ctx.getWebSockets().filter((w) => w !== menos && w.deserializeAttachment());
  }
  async webSocketMessage(w, m) {
    if (typeof m !== "string" || m.length > MAX.msg) return w.close(1009, "grande");
    const agora = Date.now(), r = this.ritmo.get(w) || { t: agora, n: 0 };
    if (agora - r.t > 1e4) {
      r.t = agora;
      r.n = 0;
    }
    if (++r.n > MAX.por10s) return w.close(4008, "rapido");
    this.ritmo.set(w, r);
    let o;
    try {
      o = JSON.parse(m);
    } catch {
      return;
    }
    const e = w.deserializeAttachment();
    if (o.t === "oi" || o.t === "token") {
      const p = await pessoa(o.k, this.env);
      if (!p) {
        this.manda(w, { t: "entrar" });
        return w.close(4401, "entrar");
      }
      if (e && p.email !== e.email) return w.close(4401, "entrar");
      const u2 = this.membro(p.email);
      if (!u2) {
        this.manda(w, { t: "fora" });
        return w.close(4403, "fora");
      }
      if (!this.vale()) {
        this.manda(w, { t: "pausado", fim: this.fim() });
        return w.close(4403, "pausado");
      }
      if (o.t === "token") {
        if (e) {
          e.exp = p.exp;
          w.serializeAttachment(e);
        }
        return;
      }
      if (e) return;
      const id = String(o.id || "").replace(/[^a-z0-9]/g, "").slice(0, 24);
      if (!id) return;
      const barra = this.aparelho(id, p, u2, o, agora);
      if (barra) {
        this.manda(w, barra);
        return w.close(4403, barra.t);
      }
      this.q.exec("INSERT OR IGNORE INTO ap (id,n) VALUES (?,(SELECT COALESCE(MAX(n),0)+1 FROM ap))", id);
      const n = this.um("SELECT n FROM ap WHERE id=?", id).n;
      for (const v of this.todos(w)) if (v.deserializeAttachment().id === id) {
        v.serializeAttachment(null);
        v.close(4009, "trocou");
      }
      w.serializeAttachment({ id, n, email: p.email, exp: p.exp, a: { tp: T2(o.a?.tp, 12), te: T2(o.a?.te, 2) } });
      this.tudo(w, n, u2, o.vv === this.selo(u2) && Number(o.de) > 0 ? Number(o.de) : 0);
      this.gente();
      if (pode(u2, ["cob"]) && agora - (this.mpV || 0) > 6e5) {
        this.mpV = agora;
        this.ctx.waitUntil(confereTudo(this));
      }
      return;
    }
    if (!e) return;
    if (!this.vale()) {
      this.manda(w, { t: "pausado", fim: this.fim() });
      return w.close(4403, "pausado");
    }
    const u = this.membro(e.email);
    if (!u) {
      this.manda(w, { t: "fora" });
      return w.close(4403, "fora");
    }
    if (agora > e.exp + 3e5) {
      this.manda(w, { t: "entrar" });
      return w.close(4401, "entrar");
    }
    if (o.t === "muda") return this.muda(w, e, u, o, agora);
    if (o.t === "bate") {
      this.manda(w, { t: "eco", i: o.i | 0 });
      return;
    }
    if (o.t === "volta") return this.volta(w, u, o);
    if (o.t === "push") return this.push(w, e, u, o);
    if (o.t === "foto") return this.foto(w, u, o, agora);
    if (o.t === "verfoto") {
      const id = String(o.id || "").slice(0, 40), b = this.um("SELECT b FROM foto WHERE id=?", id)?.b;
      return this.manda(w, { t: "foto", id, b: b || "" });
    }
    if (o.t === "aud") {
      if (!pode(u, ["aj"])) return;
      const l = this.q.exec("SELECT i,t,q,k,a FROM aud WHERE i < ? ORDER BY i DESC LIMIT 80", Number(o.de) || 9e15).toArray();
      return this.manda(w, { t: "aud", l, de: o.de || 0 });
    }
    if (o.t === "banco") return this.bancoDono(w, u, o);
    if (o.t === "membro") return this.mexeGente(w, u, o);
    if (o.t === "aps") return this.listaAp(w, e, u);
    if (o.t === "apfora") {
      const id = String(o.id || ""), d = this.um("SELECT email FROM disp WHERE id=?", id);
      if (d && id !== e.id && (u.dono || d.email === e.email)) this.tiraAp(id, u.nome);
      return this.listaAp(w, e, u);
    }
  }
  tudo(w, n, u, de = 0) {
    const velho = Date.now() - UM_ANO, S = this.seq();
    let d = {}, tam = 0, ini = de ? 0 : 1;
    const solta = /* @__PURE__ */ __name((fim) => {
      this.manda(w, { t: "tudo", n, d, ini, fim, ...fim ? { s: S, vv: this.selo(u), eu: { nome: u.nome, dono: u.dono ? 1 : 0, ve: VE(u.ve), tec: u.tec || "", email: u.email }, equipe: this.lista(u), bc: ligado(this) ? 1 : 0, ate: this.ate(), h: Date.now() } : {} });
      d = {};
      tam = 0;
      ini = 0;
    }, "solta");
    if (de) {
      for (const l of this.q.exec("SELECT k FROM fim WHERE n>?", de)) if (le(u, l.k)) d[l.k] = null;
    }
    for (const l of this.q.exec("SELECT k,v FROM reg WHERE n>? ORDER BY n", de)) {
      if (!le(u, l.k)) continue;
      if (!de && l.k.startsWith("faturas/")) {
        const p = JSON.parse(l.v).pago;
        if (p && p < velho) continue;
      }
      d[l.k] = l.v;
      tam += l.v.length + l.k.length;
      if (tam > 6e5) solta(0);
    }
    solta(1);
  }
  // d: registro inteiro (texto) ou null para apagar. p: só os campos que mudaram, para duas pessoas mexerem no mesmo cadastro sem uma apagar a outra
  muda(w, e, u, o, agora) {
    const O = /* @__PURE__ */ __name((v) => v && typeof v === "object" && !Array.isArray(v) ? v : {}, "O"), ordem = /* @__PURE__ */ __name((k) => k.startsWith("clientes/") ? 0 : k.startsWith("faturas/") || k.startsWith("acordos/") ? 2 : 1, "ordem"), L = [...Object.entries(O(o.d)), ...Object.entries(O(o.p)).map(([k, p]) => [k, O(p), 1])].slice(0, 1200).sort((a, b) => ordem(a[0]) - ordem(b[0]));
    const mud = [], novo = /* @__PURE__ */ new Map(), nao = {}, ok = {}, notas = [], ver = /* @__PURE__ */ __name((k) => novo.has(k) ? novo.get(k) : this.reg(k), "ver"), feitas = /* @__PURE__ */ new Set();
    let total = this.um("SELECT COUNT(*) c FROM reg").c;
    ver.fat = (c) => feitas.has(c) || !!this.um("SELECT 1 x FROM reg WHERE k LIKE 'faturas/%' AND json_extract(v,'$.c')=? LIMIT 1", c);
    ver.rb = (r) => !!this.um("SELECT 1 x FROM reg WHERE k LIKE 'faturas/%' AND json_extract(v,'$.rb')=? AND json_extract(v,'$.pago') IS NOT NULL LIMIT 1", r);
    const acs = new Set(L.filter((l) => l[0].startsWith("acordos/")).map((l) => {
      try {
        return JSON.parse(l[1]).c;
      } catch {
        return "";
      }
    }));
    ver.acordo = (c) => acs.has(c);
    for (const [k, v, parte] of L) {
      if (!CHAVE.test(k)) continue;
      const a = this.reg(k);
      let n = null;
      if (parte) {
        if (!a || Array.isArray(a) || typeof a !== "object") {
          nao[k] = "n\xE3o existe mais";
          continue;
        }
        n = junta2(a, v);
      } else if (v !== null) {
        if (typeof v !== "string" || v.length > MAX.reg) {
          nao[k] = "grande demais";
          continue;
        }
        try {
          n = JSON.parse(v);
        } catch {
          n = null;
        }
        if (n === null) {
          nao[k] = "pedido errado";
          continue;
        }
      }
      if (n === null && !a) {
        ok[k] = null;
        continue;
      }
      if (n) {
        if (k.startsWith("faturas/") && n.pago && !a?.pago) n.por = u.nome;
        if (!a && /^(movs|cxs|ats|acordos)\/|^cx$/.test(k)) n.q = u.nome;
      }
      const s = n === null ? null : JSON.stringify(n);
      if (s !== null && s.length > MAX.reg) {
        nao[k] = "grande demais";
        continue;
      }
      if (a && s !== null && JSON.stringify(a) === s) {
        ok[k] = s;
        continue;
      }
      const pq = confere2(u, k, a, n, ver, agora) || (!a && total >= MAX.regs ? "banco cheio" : "");
      if (pq) {
        nao[k] = pq;
        continue;
      }
      if (!a) total++;
      if (k.startsWith("faturas/") && n) feitas.add(n.c);
      novo.set(k, n);
      mud.push([k, a, n]);
      ok[k] = s;
      notas.push([k, frase(k, a, n)]);
    }
    if (acs.size && !u.dono && !u.ve?.din) for (const c of acs) {
      let sai = 0, entra = 0;
      for (const [k, n] of novo) if (k.startsWith("faturas/")) {
        const a = this.reg(k);
        if (!n && a?.c === c) sai += a.valor;
        if (n && !a && n.c === c) entra += n.valor;
      }
      if (entra < sai * 0.9 - 0.01) {
        for (const k in ok) if (k.startsWith("acordos/")) {
          delete ok[k];
          novo.delete(k);
          nao[k] = "desconto acima de 10%";
        }
      }
    }
    if (L.some((l) => l[0].startsWith("acordos/")) && Object.keys(nao).some((k) => /^(acordos|faturas)\//.test(k))) {
      for (const k in ok) if (/^(acordos|faturas)\//.test(k)) {
        delete ok[k];
        novo.delete(k);
        nao[k] = "o acordo n\xE3o fechou";
      }
    }
    const mandar2 = {};
    this.ctx.storage.transactionSync(() => {
      for (const [k, n] of novo) {
        this.grava(k, ok[k]);
        mandar2[k] = ok[k];
        if (k.startsWith("clientes/") && n?.apagado) {
          const c = k.replace("clientes", "docs");
          if (this.reg(c)) {
            this.grava(c, null);
            mandar2[c] = ok[c] = null;
          }
          for (const q of this.q.exec("SELECT k,v FROM reg WHERE json_extract(v,'$.c')=? AND k LIKE 'notas/%'", k.slice(9)).toArray()) {
            const s = JSON.stringify({ ...JSON.parse(q.v), tx: "" });
            this.grava(q.k, s);
            mandar2[q.k] = ok[q.k] = s;
          }
          for (const q of this.q.exec("SELECT k,v FROM reg WHERE json_extract(v,'$.c')=? AND k LIKE 'chegou/%'", k.slice(9)).toArray()) {
            const o2 = JSON.parse(q.v);
            delete o2.nome;
            const s = JSON.stringify(o2);
            this.grava(q.k, s);
            mandar2[q.k] = ok[q.k] = s;
          }
          const os = new Set(this.q.exec("SELECT k FROM reg WHERE json_extract(v,'$.c')=? AND k LIKE 'os/%'", k.slice(9)).toArray().map((q) => q.k.slice(3)));
          for (const q of this.q.exec("SELECT k,v FROM reg WHERE k LIKE 'fotos/%'").toArray()) if (os.has(String(JSON.parse(q.v).os))) {
            this.grava(q.k, null);
            mandar2[q.k] = ok[q.k] = null;
          }
        }
      }
      const v = notas.filter((q) => q[1] && novo.has(q[0])), cad = v.filter((q) => q[1] === "Cadastrou cliente"), fat = v.filter((q) => q[1].startsWith("Criou fatura"));
      for (const q of v) if (!(cad.length > 5 && cad.includes(q)) && !(fat.length > 5 && fat.includes(q))) this.anota(u.nome, q[0], q[1]);
      if (cad.length > 5) this.anota(u.nome, "clientes", `Trouxe ${cad.length} clientes`);
      if (fat.length > 5) this.anota(u.nome, "faturas", `Gerou ${fat.length} faturas`);
    });
    const S = this.seq();
    if (Object.keys(mandar2).length) this.espalha(mandar2, w);
    this.celular(novidades(mud.filter((q) => novo.has(q[0]))), u.email);
    for (const k in nao) {
      const r = this.um("SELECT v FROM reg WHERE k=?", k);
      nao[k] = { pq: nao[k], v: r && le(u, k) ? r.v : null };
    }
    this.manda(w, { t: "ok", i: o.i | 0, d: ok, nao, s: S });
    if (ligado(this)) {
      const l = mud.filter(([k, a, n]) => novo.has(k) && k.startsWith("faturas/") && a && !a.pago && (!n || n.pago || n.valor !== a.valor)).map((q) => q[0].slice(8)).filter((f) => this.um("SELECT 1 x FROM pix WHERE f=? AND st='aberto'", f));
      if (l.length) this.ctx.waitUntil((async () => {
        for (const f of l) await cancela(this, f);
      })());
    }
  }
  // ---- conta do Mercado Pago do provedor: só o dono liga, desliga e vê ----
  async bancoDono(w, u, o) {
    if (!u.dono) return;
    if (o.ac === "liga" && pronto(this.env)) return this.manda(w, { t: "banco", ir: await comeca(this, this.info("raiz") + "/mp/volta") });
    if (o.ac === "tira") return desliga(this, u.nome);
    if (o.ac === "confere") {
      if (Date.now() - (this.mpC || 0) > 15e3) {
        this.mpC = Date.now();
        await confereTudo(this);
      }
      return this.manda(w, { ...estado(this), feito: 1 });
    }
    this.manda(w, estado(this));
  }
  async bancoVolta(code, st) {
    return volta(this, code, st);
  }
  async bancoAviso(id) {
    return olha(this, id);
  }
  espalha(mandar2, menos) {
    const S = this.seq();
    for (const v of this.todos(menos)) {
      const q = this.membro(v.deserializeAttachment().email);
      if (!q) continue;
      const d = {};
      for (const k in mandar2) if (le(q, k)) d[k] = mandar2[k];
      this.manda(v, { t: "muda", d, s: S, h: Date.now() });
    }
  }
  novaOS() {
    this.q.exec("INSERT OR IGNORE INTO ap (id,n) VALUES ('link',(SELECT COALESCE(MAX(n),0)+1 FROM ap))");
    const n = Number(this.info("oslink") || 0) + 1;
    this.info("oslink", n);
    return this.um("SELECT n FROM ap WHERE id='link'").n * 1e5 + n;
  }
  // ---- página pública: planos e pedido de instalação. Só abre se o dono ligar; nada de cliente sai por aqui ----
  async site(o, ip) {
    const agora = Date.now(), ks = "st" + ip, r = this.ritmo.get(ks) || { t: agora, n: 0, p: 0 };
    if (agora - r.t > 36e5) {
      r.t = agora;
      r.n = r.p = 0;
    }
    this.ritmo.set(ks, r);
    if (++r.n > 120) return { erro: "devagar" };
    if (!this.vale() || this.reg("mod")?.site !== 1) return { erro: "link" };
    const lista = /* @__PURE__ */ __name((l) => this.q.exec("SELECT v FROM reg WHERE k LIKE ?", l + "/%").toArray().map((q) => JSON.parse(q.v)), "lista"), e = this.reg("empresa") || {}, pls = lista("planos").filter((p) => !p.velho).sort((a, b) => a.preco - b.preco), bs = this.reg("bairros") || [], cx = lista("caixas"), uso = {};
    for (const q of this.q.exec("SELECT json_extract(v,'$.cx') x, COUNT(*) n FROM reg WHERE k LIKE 'clientes/%' AND json_extract(v,'$.st')<>'cancelado' GROUP BY 1")) uso[q.x] = q.n;
    const vaga = /* @__PURE__ */ __name((b) => {
      const l = cx.filter((k) => k.bairro === b);
      return !l.length ? 2 : l.some((k) => (uso[k.id] || 0) < k.portas) ? 1 : 0;
    }, "vaga");
    if (o.ac === "pedir") {
      const nome = T2(o.nome, 60), tel = String(o.tel || "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, ""), rua = T2(o.rua, 90), b = bs.includes(o.bairro) ? o.bairro : "", fora = b ? "" : T2(o.outro, 40), p = pls.find((p2) => p2.id === o.plano);
      if (o.site) return { ok: 1 };
      if (nome.length < 3 || !/^[1-9]\d{9,10}$/.test(tel) || rua.length < 3 || !b && fora.length < 2 || !p || o.aceite !== true) return { erro: "confira" };
      if (++r.p > 6) return { erro: "devagar" };
      const abertos = lista("os").filter((q) => q.site);
      if (abertos.some((q) => q.st !== "feito" && String(q.tel).replace(/\D/g, "") === tel)) return { ok: 1, ja: 1 };
      if (abertos.filter((q) => q.cr > agora - 864e5).length >= 100) return { erro: "devagar" };
      const quem = this.reg("mod")?.indica === 1 && /^[A-Z2-9]{8}$/.test(o.i || "") ? this.um("SELECT k FROM reg WHERE k LIKE 'clientes/%' AND json_extract(v,'$.ind')=? AND json_extract(v,'$.st')='ativo'", o.i)?.k.slice(9) : "", i = this.novaOS(), k = "os/" + i, v = vaga(b), per = { manha: "Prefere de manh\xE3", tarde: "Prefere \xE0 tarde" }[o.per], s = JSON.stringify({ id: i, tipo: "Instala\xE7\xE3o", nome, tel: `${tel.slice(0, 2)} ${tel.slice(2, -4)}-${tel.slice(-4)}`, bairro: b || fora, rua, plano: p.id, dv: 10, tec: null, dia: null, st: "novo", site: 1, aceite: agora, cr: agora, ...quem ? { ind: quem } : {}, nota: [!b ? "Fora dos bairros cadastrados" : v === 0 ? "As caixas do bairro est\xE3o cheias" : v === 2 ? "Confira se chega no endere\xE7o" : "", per].filter(Boolean).join(". ") });
      this.ctx.storage.transactionSync(() => {
        this.grava(k, s);
        this.anota("Pelo site", k, "Pediu instala\xE7\xE3o");
      });
      this.espalha({ [k]: s });
      this.celular(novidades([[k, null, JSON.parse(s)]]));
      return { ok: 1, v };
    }
    return { emp: { nome: e.nome, logo: e.logo || "", tel: e.tel || "", cidade: e.cidade || "", cnpj: e.cnpj || "", luz: e.luz || "" }, planos: pls.map((p) => ({ id: p.id, mega: p.mega, preco: p.preco })), bairros: bs.map((b) => ({ b, v: vaga(b) })) };
  }
  // ---- página do cliente: quem tem o link vê só o dele e só pode avisar que pagou, abrir um chamado, dar nota à visita e assinar o contrato que a empresa mandou ----
  async cliente(o, ip, raiz) {
    const agora = Date.now(), r = this.ritmo.get("ip" + ip) || { t: agora, n: 0 };
    if (agora - r.t > 6e4) {
      r.t = agora;
      r.n = 0;
    }
    this.ritmo.set("ip" + ip, r);
    if (this.ritmo.size > 5e3) this.ritmo.clear();
    if (++r.n > 60) return { erro: "devagar" };
    if (!this.vale() || this.reg("mod")?.pagina === 0 || !LK.test(o.k || "")) return { erro: "link" };
    const id = this.um("SELECT c FROM lk WHERE t=?", o.k)?.c, kc = "clientes/" + id, c = id && this.reg(kc);
    if (!c || c.apagado) return { erro: "link" };
    const doCli = /* @__PURE__ */ __name((l) => this.q.exec("SELECT k,v FROM reg WHERE json_extract(v,'$.c')=? AND k LIKE ?", id, l + "/%").toArray().map((q) => ({ k: q.k, ...JSON.parse(q.v) })), "doCli"), p1 = String(c.nome).split(" ")[0], poe = /* @__PURE__ */ __name((k, v, a) => {
      const s = JSON.stringify(v), an = this.reg(k);
      this.celular(novidades([[k, an, v]]));
      this.ctx.storage.transactionSync(() => {
        this.grava(k, s);
        this.anota("Cliente, pelo link", k, a);
      });
      this.espalha({ [k]: s });
    }, "poe");
    if (o.ac === "paguei") {
      const f = this.reg("faturas/" + String(o.f || "").slice(0, 40));
      if (f && f.c === id && !f.pago && !f.diz) {
        f.diz = agora;
        poe("faturas/" + f.id, f, "Avisou que pagou");
      }
    }
    if (o.ac === "parou" && c.st === "ativo" && !doCli("os").some((q) => q.st !== "feito")) {
      const i = this.novaOS();
      poe("os/" + i, { id: i, tipo: "Sem internet", c: id, tec: null, dia: null, st: "novo", nota: T2(o.nota, 200) || "J\xE1 reiniciou o roteador e n\xE3o voltou", cr: agora, link: 1 }, "Abriu chamado: Sem internet");
    }
    let cob = null;
    const bco = ligado(this);
    if (bco && o.ac === "pix") {
      const f = this.reg("faturas/" + String(o.f || "").slice(0, 40));
      if (f && f.c === id && !f.pago) {
        cob = await pix(this, String(f.id), raiz);
        if (!cob && !this.reg("faturas/" + f.id)?.pago && !this.reg("empresa")?.pix?.chave) return { erro: "banco" };
      }
    }
    if (bco && o.ac !== "pix") {
      const p = this.um("SELECT mp FROM pix WHERE c=? AND st='aberto' AND vi<? ORDER BY vi LIMIT 1", id, agora - 2e4);
      if (p) await olha(this, p.mp);
    }
    const dI = this.reg("mod")?.indica === 1 && this.reg("mod")?.site === 1 && c.st === "ativo";
    if (dI && !c.ind) {
      c.ind = [...crypto.getRandomValues(new Uint8Array(8))].map((b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
      poe(kc, c, "");
    }
    if (o.ac === "nota") {
      const v = this.reg("os/" + String(o.os || "").replace(/\D/g, "")), n = o.n | 0;
      if (v && v.c === id && v.st === "feito" && v.fim > agora - 15 * 864e5 && n >= 1 && n <= 5 && !this.reg("notas/" + v.id)) poe("notas/" + v.id, { id: String(v.id), c: id, tec: v.tec || "", tipo: v.tipo, n, tx: T2(o.tx, 300), t: agora }, `Deu nota ${n} para a visita`);
    }
    if (o.ac === "assina" && c.pede?.txt && c.pede.t === o.t && !c.contrato) {
      const tr = (Array.isArray(o.tr) ? o.tr : []).slice(0, 60).map((l) => (Array.isArray(l) ? l : []).filter((q) => typeof q === "string" && /^\d{1,3},\d{1,3}$/.test(q)).slice(0, 700)).filter((l) => l.length > 1), n = tr.reduce((s, l) => s + l.length, 0);
      if (n < 8 || n > 1500) return { erro: "assinatura" };
      const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify([this.reg("empresa")?.nome, c.nome, c.pede.txt, agora, tr])));
      const d2 = this.reg(kc);
      if (!d2 || d2.contrato) return { erro: "link" };
      d2.contrato = { t: agora, tr, txt: d2.pede.txt, cod: [...new Uint8Array(h)].slice(0, 8).map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase().replace(/(.{4})(?=.)/g, "$1-"), link: 1 };
      delete d2.pede;
      poe(kc, d2, "Contrato assinado");
    }
    if (!this.reg(kc) || this.reg(kc).apagado) return { erro: "link" };
    const e = this.reg("empresa") || {}, d = this.reg(kc), pl = this.reg("planos/" + d.plano), fs = doCli("faturas"), tos = doCli("os"), av = tos.filter((q) => q.st === "feito" && q.tec && q.fim > agora - 15 * 864e5 && q.tipo !== "Buscar aparelho").sort((a, b) => b.fim - a.fim)[0], os = tos.filter((q) => q.st !== "feito").sort((a, b) => (b.cr || 0) - (a.cr || 0))[0], qd = this.q.exec("SELECT v FROM reg WHERE k LIKE 'quedas/%'").toArray().map((q) => JSON.parse(q.v)).find((q) => !q.fim && (q.cxs ? q.cxs.includes(d.cx) : q.bairro === d.bairro));
    const meus = dI ? this.q.exec("SELECT v FROM reg WHERE k LIKE 'clientes/%' AND json_extract(v,'$.indpor')=?", id).toArray().map((q) => JSON.parse(q.v)) : [];
    return {
      indica: dI ? { cod: d.ind, v: this.reg("cfg")?.premio || 20, n: meus.length, ok: meus.filter((q) => q.premiado).length } : null,
      h: agora,
      bco: bco ? 1 : 0,
      cob,
      emp: { nome: e.nome, logo: e.logo || "", tel: e.tel || "", cidade: e.cidade || "", cnpj: e.cnpj || "", luz: e.luz || "" },
      pix: e.pix?.chave ? e.pix : null,
      multa: this.reg("cfg")?.multa === 0 ? 0 : 1,
      c: { nome: p1, st: d.st, volta: d.st === "pausado" ? d.pausa?.ate || 0 : 0, mega: pl?.mega || 0 },
      queda: qd ? { prev: qd.prev } : null,
      os: os ? { tipo: os.tipo, st: os.st, tec: os.tec ? String(os.tec).split(" ")[0] : "", dia: os.dia, hora: os.hora || "" } : null,
      nota: av && !this.reg("notas/" + av.id) ? { os: av.id, tec: String(av.tec).split(" ")[0], tipo: av.tipo, dia: av.fim } : null,
      ab: fs.filter((f) => !f.pago).sort((a, b) => a.venc - b.venc).slice(0, 24).map((f) => ({ id: f.id, valor: f.valor, venc: f.venc, n: f.avulsa || (f.p ? "Acordo, " + f.p : ""), diz: f.diz || 0, desc: f.desc || 0, pro: f.pro || 0 })),
      pg: fs.filter((f) => f.pago).sort((a, b) => b.pago - a.pago).slice(0, 12).map((f) => ({ valor: f.rec ?? f.valor, venc: f.venc, pago: f.pago })),
      pede: d.pede?.txt && !d.contrato ? d.pede : null,
      ct: d.contrato ? { t: d.contrato.t, cod: d.contrato.cod, txt: d.contrato.txt, tr: d.contrato.tr } : null
    };
  }
  // ---- trazer de volta uma cópia: só põe o que falta, nunca troca nem apaga o que existe. Só o dono ----
  volta(w, u, o) {
    const fim = /* @__PURE__ */ __name((d) => this.manda(w, { t: "volta", i: o.i | 0, ...d }), "fim");
    if (!u.dono) return fim({ erro: "S\xF3 o dono traz uma c\xF3pia." });
    const mandar2 = {};
    let total = this.um("SELECT COUNT(*) c FROM reg").c, pulou = 0;
    const sumiu = /* @__PURE__ */ __name((id) => {
      const c = id && this.reg("clientes/" + id);
      return !!c?.apagado;
    }, "sumiu");
    this.ctx.storage.transactionSync(() => {
      for (const [k, v] of Object.entries(o.d && typeof o.d === "object" ? o.d : {}).slice(0, 1200).sort((a, b) => (b[0].startsWith("clientes/") ? 1 : 0) - (a[0].startsWith("clientes/") ? 1 : 0))) {
        const c = k.split("/")[0];
        if (!CHAVE.test(k) || !VOLTA.has(c) || !k.includes("/") || typeof v !== "string" || v.length > MAX.reg || total >= MAX.regs) {
          pulou++;
          continue;
        }
        let n;
        try {
          n = JSON.parse(v);
        } catch {
          n = null;
        }
        if (!n || typeof n !== "object" || Array.isArray(n)) {
          pulou++;
          continue;
        }
        if (this.reg(k) || this.um("SELECT 1 x FROM fim WHERE k=?", k) && ["faturas", "docs", "ats", "notas"].includes(c)) continue;
        if (sumiu(c === "docs" ? n.id : c === "saiu" ? n.cid : n.c)) {
          if (!HIST.has(c)) continue;
          for (const f of ["nome", "tel", "rua", "nota", "obs"]) delete n[f];
        }
        if (c === "clientes") delete n.lk;
        const s = JSON.stringify(n);
        this.grava(k, s);
        mandar2[k] = s;
        total++;
      }
      const q = Object.keys(mandar2).length;
      if (q) this.anota(u.nome, "copia", `Trouxe de volta ${q} registros de uma c\xF3pia`);
    });
    if (Object.keys(mandar2).length) this.espalha(mandar2);
    fim({ n: Object.keys(mandar2).length, pulou });
  }
  // ---- avisos no celular, com o sistema fechado ----
  async chave() {
    let c = this.info("vapid");
    if (!c) {
      const n = JSON.stringify(await novaChave());
      c = this.info("vapid") || this.info("vapid", n);
    }
    return JSON.parse(c);
  }
  async push(w, e, u, o) {
    const diz = /* @__PURE__ */ __name((d) => this.manda(w, { t: "push", ac: o.ac, ...d }), "diz");
    if (o.ac === "chave") return diz({ pub: (await this.chave()).pub });
    const ep = String(o.sub?.endpoint || o.ep || "").slice(0, 1e3);
    if (o.ac === "poe") {
      if (!valeInscricao(o.sub, this.env.TESTE_PUSH)) return diz({ erro: 1 });
      const quer = Object.fromEntries(Object.keys(QUEM).map((k) => [k, o.quer?.[k] === 0 ? 0 : 1])), sub = { endpoint: ep, keys: { p256dh: String(o.sub.keys.p256dh), auth: String(o.sub.keys.auth) } };
      this.q.exec("INSERT INTO push (ep,email,d,t) VALUES (?1,?2,?3,?4) ON CONFLICT(ep) DO UPDATE SET email=?2, d=?3, t=?4", ep, e.email, JSON.stringify({ sub, quer }), Date.now());
      this.q.exec("DELETE FROM push WHERE email=? AND ep NOT IN (SELECT ep FROM push WHERE email=? ORDER BY t DESC LIMIT 6)", e.email, e.email);
      if (!await this.ctx.storage.getAlarm()) await this.ctx.storage.setAlarm(proxima8());
      return diz({ ok: 1 });
    }
    if (o.ac === "tira") {
      this.q.exec("DELETE FROM push WHERE ep=? AND email=?", ep, e.email);
      return diz({ ok: 1 });
    }
    if (o.ac === "teste") {
      const r = this.um("SELECT 1 x FROM push WHERE ep=? AND email=?", ep, e.email);
      if (r) await new Promise((k) => setTimeout(k, this.env.TESTE_PUSH ? 50 : 5e3));
      return diz({ ok: r ? await this.celular([{ tipo: "teste", titulo: "Avisos ligados", texto: "\xC9 assim que eles chegam neste aparelho.", url: "#/p/ajustes", tag: "teste" }], "", ep) : 0 });
    }
  }
  async celular(l, menos, so) {
    if (!l.length || !this.vale()) return 0;
    const ap = this.q.exec("SELECT ep,email,d FROM push").toArray().filter((p) => (!so || p.ep === so) && p.email !== menos);
    if (!ap.length) return 0;
    const ch = await this.chave(), s = this.info("slug"), env = [];
    let n = 0;
    for (const p of ap) {
      const u = this.membro(p.email), { sub, quer } = JSON.parse(p.d);
      if (!u) continue;
      for (const d of l) if (recebe(u, quer, d)) env.push(mandar(sub, { ...d, tec: void 0, s, ttl: d.tipo === "dia" ? 36e3 : 21600 }, ch).then((st) => {
        if (st === 404 || st === 410) this.q.exec("DELETE FROM push WHERE ep=?", p.ep);
        else if (st < 300) n++;
      }).catch(() => {
      }));
    }
    const t = Promise.allSettled(env);
    this.ctx.waitUntil(t);
    await t;
    return n;
  }
  // todo dia às 8h: quantas mensagens de cobrança estão prontas
  async alarm() {
    const bco = ligado(this), av = this.um("SELECT 1 x FROM push LIMIT 1");
    if (!bco && !av) return;
    await this.ctx.storage.setAlarm(proxima8());
    if (bco) await confereTudo(this, 200);
    if (!av) return;
    const cs = new Map(this.q.exec("SELECT v FROM reg WHERE k LIKE 'clientes/%'").toArray().map((q) => {
      const c = JSON.parse(q.v);
      return [c.id, c];
    })), fs = this.q.exec("SELECT v FROM reg WHERE k LIKE 'faturas/%' AND json_extract(v,'$.pago') IS NULL").toArray().map((q) => JSON.parse(q.v)), d = doDia(fs, (c) => cs.get(c), this.reg("regua") || [[-3, 1], [0, 1], [3, 1], [7, 1], [12, 0]]);
    if (d) await this.celular([d]);
  }
  // ---- fotos da visita: a imagem fica fora da sincronia e só desce quando alguém abre ----
  foto(w, u, o, agora) {
    const id = String(o.id || ""), os = String(o.os || "").replace(/\D/g, ""), fim = /* @__PURE__ */ __name((erro) => this.manda(w, { t: "fotook", id, ...erro ? { erro } : {} }), "fim");
    if (!/^[a-z0-9]{8,24}$/.test(id)) return;
    if (this.reg("fotos/" + id)) return fim();
    const v = this.reg("os/" + os);
    if (!v) return fim("visita");
    if (typeof o.b !== "string" || o.b.length > 42e4 || !/^data:image\/(jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(o.b)) return fim("imagem");
    if (this.um("SELECT COUNT(*) n FROM foto WHERE os=?", os).n >= 8) return fim("limite");
    if (this.ctx.storage.sql.databaseSize > 8e9) return fim("cheio");
    const s = JSON.stringify({ id, os: +os, t: Math.min(agora, Number(o.em) || agora), q: u.nome });
    this.ctx.storage.transactionSync(() => {
      this.q.exec("INSERT INTO foto (id,os,b) VALUES (?,?,?)", id, os, o.b);
      this.grava("fotos/" + id, s);
      this.anota(u.nome, "os/" + os, "P\xF4s uma foto na visita");
    });
    this.espalha({ ["fotos/" + id]: s });
    fim();
  }
  // ---- equipe: só o dono ----
  lista(u) {
    return pode(u, ["aj"]) || u.dono ? this.q.exec("SELECT email,d FROM gente").toArray().map((r) => ({ email: r.email, ...JSON.parse(r.d) })) : [];
  }
  async mexeGente(w, u, o) {
    const nao = /* @__PURE__ */ __name((pq) => this.manda(w, { t: "membro", erro: pq }), "nao");
    if (!u.dono) return nao("S\xF3 o dono mexe na equipe.");
    const email = String(o.email || "").trim().toLowerCase(), slug = this.info("slug"), reg = this.env.REGISTRO.get(this.env.REGISTRO.idFromName("geral")), a = this.membro(email), donos = this.lista(u).filter((g) => g.dono).length;
    if (o.ac === "tira") {
      if (!a) return;
      if (email === u.email) return nao("Voc\xEA n\xE3o pode tirar o seu pr\xF3prio acesso.");
      this.q.exec("DELETE FROM gente WHERE email=?", email);
      this.q.exec("DELETE FROM push WHERE email=?", email);
      await reg.tira(email, slug);
      for (const v of this.todos()) if (v.deserializeAttachment().email === email) {
        this.manda(v, { t: "fora" });
        v.serializeAttachment(null);
        v.close(4403, "fora");
      }
      this.anota(u.nome, "equipe", `Tirou o acesso de ${a.nome}`);
    } else {
      if (!MAIL.test(email)) return nao("Confira o e-mail.");
      const nome = T2(o.nome, 40);
      if (!nome) return nao("Escreva o nome.");
      if (!a && this.um("SELECT COUNT(*) n FROM gente").n >= MAX.gente) return nao("A equipe chegou no limite.");
      const dono = a ? o.dono === void 0 ? a.dono : o.dono ? 1 : 0 : o.dono ? 1 : 0;
      if (a?.dono && !dono && donos < 2) return nao("Precisa ter pelo menos um dono.");
      const d = { id: a?.id || "g" + Date.now().toString(36), nome, dono, ve: VE(o.ve), tec: T2(o.tec, 20) };
      this.q.exec("INSERT INTO gente (email,d) VALUES (?1,?2) ON CONFLICT(email) DO UPDATE SET d=?2", email, JSON.stringify(d));
      if (!a) await reg.poe(email, slug);
      this.anota(u.nome, "equipe", a ? `Mudou o acesso de ${nome}` : `Deu acesso para ${nome}`);
      for (const v of this.todos()) {
        const q = v.deserializeAttachment();
        if (q.email === email && a) this.tudo(v, q.n, this.membro(email));
      }
    }
    for (const v of this.todos()) {
      const q = this.membro(v.deserializeAttachment().email);
      if (q) this.manda(v, { t: "equipe", l: this.lista(q) });
    }
    this.manda(w, { t: "membro", ok: 1 });
  }
  gente() {
    const l = this.todos().map((w) => w.deserializeAttachment()).map((a) => ({ n: a.n, nome: this.membro(a.email)?.nome || "", a: a.a }));
    for (const w of this.todos()) this.manda(w, { t: "gente", l });
  }
  webSocketClose(w) {
    this.sai(w);
    try {
      w.close(1e3);
    } catch {
    }
  }
  webSocketError(w) {
    this.sai(w);
  }
  sai(w) {
    this.ritmo.delete(w);
    if (w.deserializeAttachment()) {
      w.serializeAttachment(null);
      this.gente();
    }
  }
};
var DIAS_TESTE = 7;
var CONVITE = 7 * 864e5;
var Registro = class extends DurableObject {
  static {
    __name(this, "Registro");
  }
  constructor(ctx, env) {
    super(ctx, env);
    this.q = ctx.storage.sql;
    this.q.exec("CREATE TABLE IF NOT EXISTS emp (slug TEXT PRIMARY KEY, nome TEXT NOT NULL, email TEXT NOT NULL, t INTEGER NOT NULL, ativa INTEGER NOT NULL)");
    this.q.exec("CREATE TABLE IF NOT EXISTS mem (email TEXT NOT NULL, slug TEXT NOT NULL, PRIMARY KEY (email, slug))");
    this.q.exec("CREATE TABLE IF NOT EXISTS teste (email TEXT PRIMARY KEY, zap TEXT NOT NULL UNIQUE, slug TEXT NOT NULL, dono TEXT NOT NULL, cidade TEXT NOT NULL, ip TEXT NOT NULL, t INTEGER NOT NULL, ate INTEGER NOT NULL)");
    this.q.exec("CREATE TABLE IF NOT EXISTS conv (c TEXT PRIMARY KEY, nome TEXT NOT NULL, dono TEXT NOT NULL, zap TEXT NOT NULL, dias INTEGER NOT NULL, d TEXT NOT NULL, t INTEGER NOT NULL, usado INTEGER NOT NULL DEFAULT 0, slug TEXT, ate INTEGER NOT NULL DEFAULT 0)");
  }
  um(s, ...a) {
    return this.q.exec(s, ...a).toArray()[0];
  }
  livre(base) {
    let slug = base, i = 1;
    while (this.um("SELECT 1 FROM emp WHERE slug=?", slug)) slug = base.slice(0, 35) + "-" + ++i;
    return slug;
  }
  // Convite: um uso, 7 dias para aceitar. A HR Smart cria; quem abre o link só vê o nome e a logo
  async convida({ nome, dono, zap, dias, d }) {
    const a = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
    let c = "";
    while (c.length < 22) for (const b of crypto.getRandomValues(new Uint8Array(32))) if (b < 224 && c.length < 22) c += a[b % 56];
    this.q.exec("INSERT INTO conv (c,nome,dono,zap,dias,d,t) VALUES (?,?,?,?,?,?,?)", c, nome, dono, zap, dias, JSON.stringify(d || {}), Date.now());
    return c;
  }
  async convite(c) {
    const r = this.um("SELECT nome,dono,dias,d,t,usado FROM conv WHERE c=?", c);
    if (!r) return { erro: "link" };
    if (r.usado) return { erro: "usado" };
    if (Date.now() > r.t + CONVITE) return { erro: "venceu" };
    return { nome: r.nome, dono: r.dono, dias: r.dias, logo: JSON.parse(r.d).logo || "" };
  }
  async aceita(c, email, apelido) {
    const v = await this.convite(c);
    if (v.erro) return v;
    const t = Date.now(), slug = this.livre(apelido), r = this.um("SELECT d FROM conv WHERE c=?", c), ate2 = v.dias ? t + v.dias * 864e5 : 0;
    this.q.exec("UPDATE conv SET usado=?, slug=?, ate=? WHERE c=?", t, slug, ate2, c);
    this.q.exec("INSERT INTO emp VALUES (?,?,?,?,1)", slug, v.nome, email, t);
    this.q.exec("INSERT OR IGNORE INTO mem VALUES (?,?)", email, slug);
    return { ...v, ...JSON.parse(r.d), slug, ate: ate2 };
  }
  async convites() {
    return this.q.exec("SELECT c,nome,dono,zap,dias,t FROM conv WHERE usado=0 ORDER BY t DESC LIMIT 50").toArray().map((c) => ({ ...c, venceu: Date.now() > c.t + CONVITE ? 1 : 0 }));
  }
  async cancela(c) {
    this.q.exec("DELETE FROM conv WHERE c=? AND usado=0", c);
  }
  // Teste grátis: um por e-mail e um por WhatsApp, para sempre; 3 por dia na mesma internet e 40 por dia no total
  async testa({ nome, base, email, dono, zap, cidade, ip }) {
    const t = Date.now(), d = t - 864e5, um = /* @__PURE__ */ __name((s, ...a) => this.q.exec(s, ...a).toArray()[0], "um");
    if (um("SELECT 1 FROM teste WHERE email=? OR zap=?", email, zap) || um("SELECT 1 FROM mem WHERE email=?", email)) return { erro: "ja" };
    if (um("SELECT COUNT(*) n FROM teste WHERE t>?", d).n >= 40 || ip && um("SELECT COUNT(*) n FROM teste WHERE t>? AND ip=?", d, ip).n >= 3) return { erro: "devagar" };
    const slug = this.livre(base);
    const ate2 = t + DIAS_TESTE * 864e5;
    this.q.exec("INSERT INTO emp VALUES (?,?,?,?,1)", slug, nome, email, t);
    this.q.exec("INSERT INTO mem VALUES (?,?)", email, slug);
    this.q.exec("INSERT INTO teste VALUES (?,?,?,?,?,?,?,?)", email, zap, slug, dono, cidade, ip, t, ate2);
    return { slug, ate: ate2 };
  }
  async prazo(slug, ate2) {
    for (const t of ["teste", "conv"]) this.q.exec(`UPDATE ${t} SET ate=? WHERE slug=?`, ate2 || 0, slug);
  }
  async nova(slug, nome, email) {
    if (this.q.exec("SELECT 1 FROM emp WHERE slug=?", slug).toArray().length) return false;
    this.q.exec("INSERT INTO emp VALUES (?,?,?,?,1)", slug, nome, email, Date.now());
    await this.poe(email, slug);
    return true;
  }
  async poe(email, slug) {
    this.q.exec("INSERT OR IGNORE INTO mem VALUES (?,?)", email, slug);
  }
  async tira(email, slug) {
    this.q.exec("DELETE FROM mem WHERE email=? AND slug=?", email, slug);
  }
  async minhas(email) {
    return this.q.exec("SELECT e.slug, e.nome, e.ativa, COALESCE(t.t, c.usado) teste, CASE WHEN c.c IS NULL THEN 0 ELSE 1 END conv FROM mem m JOIN emp e ON e.slug=m.slug LEFT JOIN teste t ON t.slug=e.slug AND t.email=m.email LEFT JOIN conv c ON c.slug=e.slug AND e.email=m.email WHERE m.email=? ORDER BY e.nome", email).toArray();
  }
  async tem(slug) {
    return this.q.exec("SELECT 1 FROM emp WHERE slug=?", slug).toArray().length > 0;
  }
  async todas() {
    return this.q.exec("SELECT e.slug,e.nome,e.email,e.t,e.ativa,COALESCE(t.zap,c.zap) zap,COALESCE(t.dono,c.dono) dono,t.cidade,COALESCE(t.ate,c.ate) ate FROM emp e LEFT JOIN teste t ON t.slug=e.slug LEFT JOIN conv c ON c.slug=e.slug ORDER BY e.t DESC").toArray();
  }
  async ativa(slug, v) {
    this.q.exec("UPDATE emp SET ativa=? WHERE slug=?", v ? 1 : 0, slug);
  }
};
var mail = MAIL;
var limpo = T2;

// worker.js
var COD = /^[2-9A-HJ-NP-Z]{10}$/;
var CHAVE2 = /^[a-z0-9]{1,16}(\/[A-Za-z0-9_-]{1,40})?$/;
var APAGA = 24 * 36e5;
var MAX2 = { aparelhos: 16, msg: 1e6, reg: 6e4, regs: 4e3, total: 6e6, por10s: 120 };
var BLOCO = 4 * 1024 * 1024;
var ruido;
var deixa = /* @__PURE__ */ __name((req, env) => {
  const o = req.headers.get("Origin") || "";
  return env.ORIGENS.split(",").includes(o) ? o : "";
}, "deixa");
async function banco(req, env, u) {
  const SL = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/, EM = /* @__PURE__ */ __name(async (s) => SL.test(s || "") && pronto(env) && await env.REGISTRO.get(env.REGISTRO.idFromName("geral")).tem(s) ? env.EMPRESA.get(env.EMPRESA.idFromName(s)) : null, "EM");
  if (u.pathname === "/mp/volta") {
    if (req.method !== "GET") return new Response("", { status: 405 });
    const st = (u.searchParams.get("state") || "").slice(0, 90), code = (u.searchParams.get("code") || "").slice(0, 200), e2 = await EM(st.split(".")[0]), ok = e2 && code ? await e2.bancoVolta(code, st) : 0;
    return new Response(null, { status: 302, headers: { Location: `${env.ORIGENS.split(",")[0]}/provedor/sistema/?banco=${ok ? "ok" : "nao"}#/p/ajustes`, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
  }
  if (req.method !== "POST") return new Response("", { status: 405 });
  const id = u.searchParams.get("data.id") || "";
  if (!/^[A-Za-z0-9]{1,40}$/.test(id) || !pronto(env)) return new Response("", { status: 200 });
  if (!await assinado(env, id, req)) return new Response("", { status: 401 });
  const e = await EM(u.searchParams.get("s"));
  if (e) await e.bancoAviso(id);
  return new Response("", { status: 200 });
}
__name(banco, "banco");
var worker_default = {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === "/mp/volta" || u.pathname === "/mp/aviso") return banco(req, env, u);
    const o = deixa(req, env);
    if (!o) return new Response("Provedor ao vivo", { status: u.pathname === "/" ? 200 : 403 });
    const h = { "Access-Control-Allow-Origin": o, "Vary": "Origin", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
    if (req.method === "OPTIONS") return new Response(null, { headers: { ...h, "Access-Control-Allow-Methods": "GET, POST", "Access-Control-Allow-Headers": "content-type", "Access-Control-Max-Age": "86400" } });
    if (u.pathname === "/ping") return new Response("1", { headers: h });
    if (u.pathname === "/baixar") {
      if (!ruido) {
        ruido = new Uint8Array(BLOCO);
        const p = crypto.getRandomValues(new Uint8Array(65536));
        for (let i = 0; i < BLOCO; i += 65536) ruido.set(p, i);
      }
      return new Response(ruido, { headers: { ...h, "Content-Type": "application/octet-stream", "Cache-Control": "no-store, no-transform" } });
    }
    if (u.pathname === "/subir" && req.method === "POST") {
      let n = 0;
      if (req.body) for await (const p of req.body) {
        n += p.length;
        if (n > BLOCO) return new Response("", { status: 413, headers: h });
      }
      return new Response(String(n), { headers: h });
    }
    const J2 = /* @__PURE__ */ __name((d, st = 200) => new Response(JSON.stringify(d), { status: st, headers: { ...h, "Content-Type": "application/json; charset=utf-8" } }), "J"), RG = /* @__PURE__ */ __name(() => env.REGISTRO.get(env.REGISTRO.idFromName("geral")), "RG"), EM = /* @__PURE__ */ __name((s) => env.EMPRESA.get(env.EMPRESA.idFromName(s)), "EM");
    const e = u.pathname.match(/^\/e\/([a-z0-9][a-z0-9-]{1,38}[a-z0-9])$/)?.[1];
    if (e && req.headers.get("Upgrade") === "websocket") return await RG().tem(e) ? EM(e).fetch(new Request(req, { headers: (() => {
      const c2 = new Headers(req.headers);
      c2.set("x-raiz", u.origin);
      return c2;
    })() })) : J2({ erro: "n\xE3o existe" }, 404);
    if ((u.pathname === "/c" || u.pathname === "/s") && req.method === "POST") {
      if (Number(req.headers.get("Content-Length") || 0) > 6e4) return J2({ erro: "grande" }, 413);
      let b;
      try {
        b = JSON.parse((await req.text()).slice(0, 6e4));
      } catch {
        return J2({ erro: "link" }, 400);
      }
      if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(b?.s || "") || !await RG().tem(b.s)) return J2({ erro: "link" }, 404);
      const r = await EM(b.s)[u.pathname === "/c" ? "cliente" : "site"](b, req.headers.get("CF-Connecting-IP") || "", u.origin);
      return J2(r, r.erro === "devagar" ? 429 : r.erro === "link" ? 404 : 200);
    }
    if ((u.pathname === "/minhas" || u.pathname === "/hr" || u.pathname === "/teste" || u.pathname === "/convite") && req.method === "POST") {
      if (Number(req.headers.get("Content-Length") || 0) > 14e4) return J2({ erro: "grande" }, 413);
      let b;
      try {
        b = JSON.parse((await req.text()).slice(0, 14e4));
      } catch {
        return J2({ erro: "pedido errado" }, 400);
      }
      if (u.pathname === "/minhas") {
        const p2 = await pessoa(b.k, env);
        return p2 ? J2({ email: p2.email, l: await RG().minhas(p2.email) }) : J2({ erro: "entrar" }, 401);
      }
      const apelido = /* @__PURE__ */ __name((n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 38).replace(/-+$/, ""), "apelido");
      if (u.pathname === "/convite") {
        const c2 = String(b.c || "");
        if (!/^[A-Za-z0-9]{22}$/.test(c2)) return J2({ erro: "link" }, 404);
        if (!b.aceite) {
          const v = await RG().convite(c2);
          return J2(v, v.erro ? 410 : 200);
        }
        const p2 = await pessoa(b.k, env);
        if (!p2) return J2({ erro: "entrar" }, 401);
        const v0 = await RG().convite(c2);
        if (v0.erro) return J2(v0, 410);
        const r = await RG().aceita(c2, p2.email, apelido(v0.nome));
        if (r.erro) return J2(r, 410);
        await EM(r.slug).cria({ slug: r.slug, nome: r.nome, email: p2.email, dono: r.dono, logo: r.logo, cor: r.cor, luz: r.luz });
        if (r.ate) await EM(r.slug).prazo(r.ate);
        return J2({ ok: 1, slug: r.slug, nome: r.nome, logo: r.logo || "" });
      }
      if (u.pathname === "/teste") {
        const p2 = await pessoa(b.k, env);
        if (!p2) return J2({ erro: "entrar" }, 401);
        const nome = limpo(b.nome, 60), dono = limpo(b.dono, 40), cidade = limpo(b.cidade, 50), base = apelido(nome);
        let zap = String(b.zap || "").replace(/\D/g, "");
        if (/^\d{10,11}$/.test(zap)) zap = "55" + zap;
        if (base.length < 3) return J2({ erro: "Escreva o nome do provedor." }, 400);
        if (dono.length < 2) return J2({ erro: "Escreva o seu nome." }, 400);
        if (!/^55\d{10,11}$/.test(zap)) return J2({ erro: "Confira o WhatsApp, com o DDD." }, 400);
        if (cidade.length < 2) return J2({ erro: "Escreva a sua cidade." }, 400);
        if (b.aceite !== true) return J2({ erro: "Marque que leu a privacidade e os termos." }, 400);
        const r = await RG().testa({ nome, base, email: p2.email, dono, zap, cidade, ip: req.headers.get("CF-Connecting-IP") || "" });
        if (r.erro) return J2({ erro: r.erro === "ja" ? "Este e-mail ou WhatsApp j\xE1 usou o teste. Fale com a HR Smart." : "Muitos cadastros agora. Tente mais tarde." }, r.erro === "ja" ? 409 : 429);
        await EM(r.slug).cria({ slug: r.slug, nome, email: p2.email, dono });
        await EM(r.slug).prazo(r.ate);
        return J2({ ok: 1, slug: r.slug, nome, ate: r.ate });
      }
      const p = await daHR(b.k, env);
      if (!p) return J2({ erro: "S\xF3 a HR Smart entra aqui." }, 403);
      if (b.ac === "nova") {
        const nome = limpo(b.nome, 60), email = String(b.email || "").trim().toLowerCase(), slug = apelido(nome);
        if (slug.length < 3) return J2({ erro: "Escreva o nome do provedor." }, 400);
        if (!mail.test(email)) return J2({ erro: "Confira o e-mail do dono." }, 400);
        if (!await RG().nova(slug, nome, email)) return J2({ erro: "J\xE1 existe um provedor com esse nome." }, 409);
        await EM(slug).cria({ slug, nome, email, dono: b.dono });
        return J2({ ok: 1, slug });
      }
      if (b.ac === "convida") {
        const nome = limpo(b.nome, 60), dono = limpo(b.dono, 40);
        let zap = String(b.zap || "").replace(/\D/g, "");
        if (/^\d{10,11}$/.test(zap)) zap = "55" + zap;
        if (apelido(nome).length < 3) return J2({ erro: "Escreva o nome do provedor." }, 400);
        if (dono.length < 2) return J2({ erro: "Escreva o nome do dono." }, 400);
        if (zap && !/^55\d{10,11}$/.test(zap)) return J2({ erro: "Confira o WhatsApp, com o DDD." }, 400);
        const lg = String(b.logo || ""), hx = /* @__PURE__ */ __name((v) => /^#[0-9a-f]{6}$/i.test(v || "") ? v : "", "hx");
        if (lg && (lg.length > 1e5 || !/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(lg))) return J2({ erro: "Use outra imagem na logo." }, 400);
        return J2({ ok: 1, c: await RG().convida({ nome, dono, zap, dias: b.fixo ? 0 : DIAS_TESTE, d: lg ? { logo: lg, cor: hx(b.cor), luz: hx(b.luz) } : {} }) });
      }
      if (b.ac === "cancela") {
        await RG().cancela(String(b.c || ""));
        return J2({ ok: 1 });
      }
      if (b.ac === "lim") {
        if (!(await RG().todas()).some((q) => q.slug === b.slug)) return J2({ erro: "N\xE3o achei." }, 404);
        return J2({ ok: 1, lim: await EM(b.slug).limite(b.n) });
      }
      if (b.ac === "liga") {
        const t = (await RG().todas()).some((q) => q.slug === b.slug);
        if (!t) return J2({ erro: "N\xE3o achei." }, 404);
        await RG().ativa(b.slug, !!b.v);
        await EM(b.slug).liga(!!b.v);
        return J2({ ok: 1 });
      }
      if (b.ac === "prazo") {
        const q = (await RG().todas()).find((q2) => q2.slug === b.slug);
        if (!q) return J2({ erro: "N\xE3o achei." }, 404);
        const ate2 = b.fixo ? 0 : b.vence && env.TESTE_LOGIN === "sim" ? Date.now() : Math.max(Date.now(), q.ate || 0) + DIAS_TESTE * 864e5;
        await RG().prazo(b.slug, ate2);
        await EM(b.slug).prazo(ate2);
        return J2({ ok: 1, ate: ate2 });
      }
      const l = await RG().todas();
      return J2({ cv: await RG().convites(), l: await Promise.all(l.map(async (q) => ({ ...q, ...await EM(q.slug).resumo() }))) });
    }
    const c = u.pathname.match(/^\/sala\/([^/]+)$/)?.[1];
    if (c && COD.test(c) && req.headers.get("Upgrade") === "websocket") return env.SALA.get(env.SALA.idFromName(c)).fetch(req);
    return new Response("", { status: 404, headers: h });
  }
};
var Sala = class extends DurableObject2 {
  static {
    __name(this, "Sala");
  }
  constructor(ctx, env) {
    super(ctx, env);
    this.q = ctx.storage.sql;
    this.ritmo = /* @__PURE__ */ new Map();
    this.q.exec("CREATE TABLE IF NOT EXISTS reg (k TEXT PRIMARY KEY, v TEXT NOT NULL, n INTEGER NOT NULL)");
    this.q.exec("CREATE TABLE IF NOT EXISTS ap (id TEXT PRIMARY KEY, n INTEGER NOT NULL)");
  }
  um(s, ...a) {
    return this.q.exec(s, ...a).toArray()[0];
  }
  existe() {
    return this.um("SELECT COUNT(*) c FROM reg").c > 0;
  }
  async fetch(req) {
    const nova = new URL(req.url).searchParams.get("nova") === "1", p = new WebSocketPair();
    if (this.ctx.getWebSockets().length >= MAX2.aparelhos) {
      p[1].accept();
      p[1].send('{"t":"cheia"}');
      p[1].close(4001, "cheia");
      return new Response(null, { status: 101, webSocket: p[0] });
    }
    if (!nova && !this.existe()) {
      p[1].accept();
      p[1].send('{"t":"acabou"}');
      p[1].close(4004, "acabou");
      return new Response(null, { status: 101, webSocket: p[0] });
    }
    this.ctx.acceptWebSocket(p[1]);
    return new Response(null, { status: 101, webSocket: p[0] });
  }
  manda(o, menos) {
    const s = typeof o === "string" ? o : JSON.stringify(o);
    for (const w of this.ctx.getWebSockets()) if (w !== menos && w.deserializeAttachment()) try {
      w.send(s);
    } catch {
    }
  }
  guarda(d) {
    const L = Object.entries(d || {}), ok = {};
    let { c, s } = this.um("SELECT COUNT(*) c, COALESCE(SUM(LENGTH(v)),0) s FROM reg");
    for (const [k, v] of L) {
      if (!CHAVE2.test(k)) continue;
      if (v === null) {
        this.q.exec("DELETE FROM reg WHERE k=?", k);
        ok[k] = null;
        continue;
      }
      if (typeof v !== "string" || v.length > MAX2.reg) continue;
      try {
        JSON.parse(v);
      } catch {
        continue;
      }
      if (c >= MAX2.regs || s + v.length > MAX2.total) break;
      c++;
      s += v.length;
      this.q.exec("INSERT INTO reg (k,v,n) VALUES (?1,?2,(SELECT COALESCE(MAX(n),0)+1 FROM reg)) ON CONFLICT(k) DO UPDATE SET v=?2", k, v);
      ok[k] = v;
    }
    return ok;
  }
  async webSocketMessage(w, m) {
    if (typeof m !== "string" || m.length > MAX2.msg) return w.close(1009, "grande");
    const agora = Date.now(), r = this.ritmo.get(w) || { t: agora, n: 0 };
    if (agora - r.t > 1e4) {
      r.t = agora;
      r.n = 0;
    }
    if (++r.n > MAX2.por10s) return w.close(4008, "rapido");
    this.ritmo.set(w, r);
    let o;
    try {
      o = JSON.parse(m);
    } catch {
      return;
    }
    const eu = w.deserializeAttachment();
    if (o.t === "oi") {
      const id = String(o.id || "").replace(/[^a-z0-9]/g, "").slice(0, 24);
      if (!id || eu) return;
      this.q.exec("INSERT OR IGNORE INTO ap (id,n) VALUES (?,(SELECT COALESCE(MAX(n),0)+1 FROM ap))", id);
      const n = this.um("SELECT n FROM ap WHERE id=?", id).n;
      for (const v of this.ctx.getWebSockets()) if (v !== w && v.deserializeAttachment()?.id === id) {
        v.serializeAttachment(null);
        v.close(4009, "trocou");
      }
      if (!this.existe()) this.guarda(o.d);
      const d = {};
      for (const l of this.q.exec("SELECT k,v FROM reg ORDER BY n")) d[l.k] = l.v;
      w.serializeAttachment({ id, n, a: this.ap(o.a) });
      w.send(JSON.stringify({ t: "tudo", n, d, h: agora }));
      this.gente();
      await this.ctx.storage.setAlarm(agora + APAGA);
      return;
    }
    if (!eu) return;
    if (o.t === "muda") {
      const d = this.guarda(o.d);
      if (Object.keys(d).length) this.manda({ t: "muda", d, de: eu.n, h: agora }, w);
      w.send(JSON.stringify({ t: "ok", i: o.i | 0 }));
      return;
    }
    if (o.t === "bate") {
      eu.a = this.ap(o.a);
      w.serializeAttachment(eu);
      const s = JSON.stringify({ t: "bate", n: eu.n, a: eu.a });
      this.manda(s, w);
      w.send(`{"t":"eco","i":${o.i | 0}}`);
      return;
    }
    if (o.t === "fim") {
      this.manda({ t: "acabou" });
      for (const v of this.ctx.getWebSockets()) v.close(4004, "acabou");
      this.q.exec("DELETE FROM reg");
      this.q.exec("DELETE FROM ap");
      await this.ctx.storage.deleteAlarm();
    }
  }
  // o que cada aparelho conta de si; só estes campos passam, e nada disso vai para o banco
  ap(a) {
    a = a || {};
    const s = /* @__PURE__ */ __name((v, n) => String(v ?? "").slice(0, n), "s"), num = /* @__PURE__ */ __name((v) => Number.isFinite(+v) && v !== null && v !== "" ? +v : null, "num"), g = a.g && num(a.g[0]) != null && num(a.g[1]) != null ? [num(a.g[0]), num(a.g[1]), num(a.g[2]) || 0] : null;
    return { tp: s(a.tp, 12), te: s(a.te, 2), c: s(a.c, 40), ms: num(a.ms), dorme: a.dorme ? 1 : 0, g };
  }
  gente() {
    this.manda({ t: "gente", l: this.ctx.getWebSockets().map((w) => w.deserializeAttachment()).filter(Boolean).map(({ n, a }) => ({ n, a })) });
  }
  webSocketClose(w) {
    this.sai(w);
  }
  webSocketError(w) {
    this.sai(w);
  }
  sai(w) {
    this.ritmo.delete(w);
    const e = w.deserializeAttachment();
    if (e) {
      w.serializeAttachment(null);
      this.manda({ t: "saiu", n: e.n }, w);
    }
  }
  async alarm() {
    if (this.ctx.getWebSockets().length) return this.ctx.storage.setAlarm(Date.now() + APAGA);
    this.q.exec("DELETE FROM reg");
    this.q.exec("DELETE FROM ap");
  }
};

// ../../../../tmp/wr/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../../../../tmp/wr/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-Oi0NUs/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../../../../tmp/wr/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-Oi0NUs/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  Empresa,
  Registro,
  Sala,
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
