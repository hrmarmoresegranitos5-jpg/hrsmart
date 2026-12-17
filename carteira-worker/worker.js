// HR Smart · Carteira do Google para o cartão fidelidade da barbearia
// GET  /salvar?b=<barbearia>&k=<token>  → leva o cliente para "Salvar no Google Carteira" (cartão com os selos)
// POST /atualizar  {b, k}                → atualiza os selos do cartão que já está na Carteira
// GET  /status                           → diz se a Carteira está configurada
// Aviso de "passou perto": a localização da barbearia (merchantLocations) vai só no cartão de quem está
// há dias sem cortar (campo `perto` do cartão, que o sistema da barbearia liga e desliga sozinho).
// Quem cortou há pouco não recebe nada. Quem decide a distância e o texto do aviso é o Google.
// Segredos (Cloudflare → Workers → hrsmart-carteira → Configurações → Variáveis e segredos):
//   GW_ISSUER_ID = número do emissor no Google Pay & Wallet Console
//   GW_CONTA     = JSON inteiro da chave da conta de serviço do Google Cloud
// Os dados vêm só do Firestore público: /barbearias/{b} e /barbearias/{b}/cartoes/{k} (primeiro nome, selos, meta, prêmio).
const PROJETO = 'hr-smart-barbearia';
const API = 'https://walletobjects.googleapis.com/walletobjects/v1';
const SITE = 'https://hrsmart.app.br/barbearia/';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', ...CORS } });
const limpo = s => String(s || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 60);

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    try {
      if (u.pathname === '/status') return json({ ok: !!(env.GW_ISSUER_ID && env.GW_CONTA) });
      if (!env.GW_ISSUER_ID || !env.GW_CONTA) return pagina('A Carteira do Google ainda não foi ligada nesta barbearia.', 503);
      if (u.pathname === '/salvar' && req.method === 'GET') return salvar(env, limpo(u.searchParams.get('b')), limpo(u.searchParams.get('k')));
      if (u.pathname === '/atualizar' && req.method === 'POST') { const d = await req.json().catch(() => ({})); return json(await atualizar(env, limpo(d.b), limpo(d.k))); }
      return json({ erro: 'não encontrado' }, 404);
    } catch (e) { return u.pathname === '/salvar' ? pagina('Não deu pra abrir a Carteira agora. Tente de novo daqui a pouco.', 500) : json({ erro: String(e.message || e) }, 500); }
  },
};

// ---------- dados públicos do Firestore ----------
async function doc(caminho) {
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents/${caminho}`);
  if (r.status === 404) return null; if (!r.ok) throw new Error('firestore ' + r.status);
  return valor({ mapValue: { fields: (await r.json()).fields || {} } });
}
function valor(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue; if ('integerValue' in v) return +v.integerValue; if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue; if ('nullValue' in v) return null; if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(valor);
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, valor(x)]));
  return null;
}

// ---------- montar classe (a barbearia) e objeto (o cartão do cliente) ----------
const linkCartao = (b, k) => `${SITE}cartao.html?b=${b}&k=${k}`;
const linkAgendar = b => `https://${b}.hrsmart.app.br/agendar`;
function img(u, desc) { if (!u || !/^https:\/\//.test(u)) u = SITE + 'icons/hr-512.png'; return { sourceUri: { uri: u }, contentDescription: { defaultValue: { language: 'pt-BR', value: desc } } }; }
const locDe = bar => bar?.local && isFinite(bar.local.lat) && isFinite(bar.local.lng) ? [{ latitude: +bar.local.lat, longitude: +bar.local.lng }] : [];
function classe(env, b, bar) {
  const loc = []; // nunca na classe (valeria pra todos): só no cartão de quem está sumido
  const logo = bar.logo && /^https:/.test(bar.logo) ? bar.logo : /^bittencourt/.test(b) ? SITE + 'img/logo.png' : '';
  return {
    id: `${env.GW_ISSUER_ID}.bb_${b}`, issuerName: (bar.nome || 'Barbearia').slice(0, 40), programName: 'Cartão fidelidade',
    programLogo: img(logo, bar.nome || 'Barbearia'), hexBackgroundColor: '#1a1510', reviewStatus: 'UNDER_REVIEW',
    merchantLocations: loc,
    linksModuleData: { uris: [{ uri: linkAgendar(b), description: 'Agendar horário', id: 'agendar' }] },
  };
}
function objeto(env, b, k, c, bar) {
  const meta = Math.max(2, Math.min(30, +c.meta || 10)), s = Math.max(0, +c.selos || 0), disp = Math.floor(s / meta), resto = s - disp * meta;
  const falta = meta - resto;
  return {
    id: `${env.GW_ISSUER_ID}.bb_${b}_${k}`, classId: `${env.GW_ISSUER_ID}.bb_${b}`, state: 'ACTIVE',
    accountName: (c.nome || 'Cliente').slice(0, 30), accountId: k.slice(0, 6).toUpperCase(),
    loyaltyPoints: { label: 'Selos', balance: { string: `${disp && !resto ? meta : resto}/${meta}` } },
    secondaryLoyaltyPoints: { label: 'Prêmios', balance: { int: disp } },
    barcode: { type: 'QR_CODE', value: linkCartao(b, k), alternateText: 'Mostre na barbearia' },
    textModulesData: [{ id: 'premio', header: 'Recompensa', body: disp ? `🎁 ${c.premio || 'Prêmio'} liberado! É só avisar na próxima visita.` : `Faltam ${falta} ${falta === 1 ? 'selo' : 'selos'} pro seu ${c.premio || 'prêmio'}.` }],
    linksModuleData: { uris: [{ uri: linkCartao(b, k), description: 'Ver meu cartão', id: 'cartao' }] },
    merchantLocations: c.perto ? locDe(bar) : [],
  };
}

async function salvar(env, b, k) {
  if (!b || !k) return pagina('Link incompleto. Peça o link do seu cartão na barbearia.', 400);
  const [bar, c] = await Promise.all([doc(`barbearias/${b}`), doc(`barbearias/${b}/cartoes/${k}`)]);
  if (!bar || !c) return pagina('Cartão não encontrado. Peça o link atualizado na barbearia.', 404);
  const tk = await token(env), cl = classe(env, b, bar);
  // a classe da barbearia: cria na primeira vez; depois mantém nome, logo e localização em dia
  const g = await fetch(`${API}/loyaltyClass/${cl.id}`, { headers: { Authorization: 'Bearer ' + tk } });
  if (g.status === 404) { const r = await fetch(`${API}/loyaltyClass`, { method: 'POST', headers: { Authorization: 'Bearer ' + tk, 'content-type': 'application/json' }, body: JSON.stringify(cl) }); if (!r.ok) throw new Error('classe ' + r.status + ' ' + await r.text()); }
  else if (g.ok) { const { reviewStatus, ...resto } = cl; await fetch(`${API}/loyaltyClass/${cl.id}`, { method: 'PATCH', headers: { Authorization: 'Bearer ' + tk, 'content-type': 'application/json' }, body: JSON.stringify(resto) }); }
  const ob = objeto(env, b, k, c, bar);
  const ex = await fetch(`${API}/loyaltyObject/${ob.id}`, { method: 'PUT', headers: { Authorization: 'Bearer ' + tk, 'content-type': 'application/json' }, body: JSON.stringify(ob) });
  if (ex.status === 404) { const r = await fetch(`${API}/loyaltyObject`, { method: 'POST', headers: { Authorization: 'Bearer ' + tk, 'content-type': 'application/json' }, body: JSON.stringify(ob) }); if (!r.ok) throw new Error('objeto ' + r.status + ' ' + await r.text()); }
  // link "Salvar no Google Carteira": JWT só com o id do objeto (já criado acima)
  const conta = JSON.parse(env.GW_CONTA), agora = Math.floor(Date.now() / 1000);
  const jwt = await assinar(conta, { iss: conta.client_email, aud: 'google', typ: 'savetowallet', iat: agora, origins: ['https://hrsmart.app.br', `https://${b}.hrsmart.app.br`], payload: { loyaltyObjects: [{ id: ob.id }] } });
  return Response.redirect('https://pay.google.com/gp/v/save/' + jwt, 302);
}

async function atualizar(env, b, k) {
  if (!b || !k) return { ok: false };
  const [c, bar] = await Promise.all([doc(`barbearias/${b}/cartoes/${k}`), doc(`barbearias/${b}`)]); if (!c) return { ok: false, motivo: 'sem cartão' };
  const tk = await token(env), ob = objeto(env, b, k, c, bar);
  const r = await fetch(`${API}/loyaltyObject/${ob.id}`, { method: 'PATCH', headers: { Authorization: 'Bearer ' + tk, 'content-type': 'application/json' }, body: JSON.stringify({ loyaltyPoints: ob.loyaltyPoints, secondaryLoyaltyPoints: ob.secondaryLoyaltyPoints, textModulesData: ob.textModulesData, accountName: ob.accountName, merchantLocations: ob.merchantLocations }) });
  // selo novo de agora há pouco: notificação no celular "Parabéns… só faltam X" (o Google limita a 3 por dia por cartão)
  let avisou = false;
  if (r.ok && c.novoSelo && Date.now() - Date.parse(c.atualizadoEm || 0) < 15 * 60e3) {
    const meta = Math.max(2, Math.min(30, +c.meta || 10)), s = Math.max(0, +c.selos || 0), resto = s % meta, falta = meta - resto;
    const nome = String(c.nome || '').split(' ')[0], pr = c.premio || 'prêmio';
    const msg = { id: 'selo_' + Date.now(), messageType: 'TEXT_AND_NOTIFY',
      header: s && !resto ? `🎉 Parabéns${nome ? ', ' + nome : ''}! Completou o cartão` : `✂️ Parabéns${nome ? ', ' + nome : ''}! +1 selo`,
      body: s && !resto ? `Seu ${pr} tá liberado! É só avisar na próxima visita.` : `Agora são ${resto}/${meta}. Só ${falta === 1 ? 'falta 1 selo' : `faltam ${falta} selos`} pro seu ${pr}.` };
    const m = await fetch(`${API}/loyaltyObject/${ob.id}/addMessage`, { method: 'POST', headers: { Authorization: 'Bearer ' + tk, 'content-type': 'application/json' }, body: JSON.stringify({ message: msg }) });
    avisou = m.ok;
  }
  return { ok: r.ok, naCarteira: r.status !== 404, avisou, perto: !!ob.merchantLocations.length };
}

// ---------- Google: token de acesso e assinatura (RS256) ----------
let TK = null;
async function token(env) {
  if (TK && TK.ate > Date.now() + 60e3) return TK.v;
  const conta = JSON.parse(env.GW_CONTA), agora = Math.floor(Date.now() / 1000);
  const a = await assinar(conta, { iss: conta.client_email, scope: 'https://www.googleapis.com/auth/wallet_object.issuer', aud: 'https://oauth2.googleapis.com/token', iat: agora, exp: agora + 3600 });
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + a });
  const d = await r.json(); if (!d.access_token) throw new Error('token: ' + JSON.stringify(d));
  TK = { v: d.access_token, ate: Date.now() + (d.expires_in || 3600) * 1000 }; return TK.v;
}
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64uTxt = s => b64u(new TextEncoder().encode(s));
async function assinar(conta, corpo) {
  const der = Uint8Array.from(atob(conta.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '')), c => c.charCodeAt(0));
  const chave = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const ini = b64uTxt(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64uTxt(JSON.stringify(corpo));
  return ini + '.' + b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', chave, new TextEncoder().encode(ini)));
}

function pagina(msg, st) {
  return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cartão fidelidade</title>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#120f0b;color:#f4f1ea;font:16px system-ui;text-align:center;padding:24px"><div><div style="font-size:48px">💈</div><p>${msg}</p><p><a style="color:#e2c48a" href="javascript:history.back()">Voltar</a></p></div></body>`, { status: st, headers: { 'content-type': 'text/html; charset=utf-8' } });
}
