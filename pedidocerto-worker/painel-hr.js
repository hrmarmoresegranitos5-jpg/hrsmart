// Loja criada pelo painel da HR Smart: quem pode, que endereço ela ganha e a limpeza dos dados lidos da conversa.
const API_KEY = 'AIzaSyAIqfm-0E_aEMCpSFMURfrhifI1XFhqK1E', FS = 'https://firestore.googleapis.com/v1/projects/hr-smart-barbearia/databases/(default)/documents'; // chave pública do Firebase
// endereços que já são outra coisa em hrsmart.app.br (testes/dominio.mjs confere com o dominio-worker)
export const RESERVADO = new Set(['admin', 'api', 'www', 'app', 'loja', 'lojas', 'kit', 'img', 'site', 'mercadinho', 'celulares', 'barbearia', 'painel', 'pedidocerto', 'italo', 'sexta', 'unhas', 'marmoraria', 'atelie', 'conversa', 'bittencourtt', 'ellen-nails', 'demo', 'demo-mercadinho', 'demo-celulares', 'demo-vitrine', 'demo-barbearia', 'demo-padaria', 'demo-pedidocerto', 'demo-atelie', 'demo-fotos', 'fotos', 'armazem', 'provedor', 'roberto', 'demo-unhas', 'poeira', 'jogo']);

// só quem está em hrsm/config.admins, com e-mail confirmado (as regras do Firestore só deixam o admin ler)
export async function adminHR(t, env) {
  if (!t || typeof t !== 'string' || t.length > 5000) return { erro: 'sem login' };
  const g = env.TESTE_HR ? async u => fetch(env.TESTE_HR + u.replace(/^https:\/\//, '/'), { method: 'POST', body: t }) : null;
  const r = await (g ? g('https://lookup') : fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: t }) })), us = r.ok && (await r.json()).users?.[0], email = us && us.emailVerified === true && String(us.email || '').toLowerCase(); if (!email) return { erro: 'sem login' };
  const d = await (g ? g('https://config') : fetch(`${FS}/hrsm/config`, { headers: { Authorization: 'Bearer ' + t } })), ads = d.ok ? ((await d.json()).fields?.admins?.arrayValue?.values || []).map(v => String(v.stringValue || '').toLowerCase()) : [];
  return ads.includes(email) ? { email } : { erro: 'não é da HR Smart' };
}
const simples = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function apelido(nome, marcas = {}) { const m = Object.keys(marcas).find(k => marcas[k].nome && simples(marcas[k].nome) === simples(nome)); if (m) return m; const s = simples(nome).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 38).replace(/-+$/, ''); return s.length >= 3 ? s : 'loja-' + (s || 'nova'); }

const T = (x, n) => String(x ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n), V = x => { const n = Math.round(+x * 100) / 100; return n > 0 && n < 100000 ? n : 0; }, H = x => /^([01]\d|2[0-3]):[0-5]\d$/.test(x || '') ? x : '';
export function limpaDados(d) {
  d = d && typeof d === 'object' ? d : {}; const l = (x, n) => (Array.isArray(x) ? x : []).slice(0, n);
  return { endereco: T(d.endereco, 160), cidade: T(d.cidade, 60), whats: String(d.whats || '').replace(/\D/g, '').slice(0, 13), abre: H(d.abre), fecha: H(d.fecha), folgas: [...new Set(l(d.folgas, 7).filter(n => Number.isInteger(n) && n >= 0 && n < 7))].slice(0, 6), mesas: Math.min(200, Math.max(0, Math.round(+d.mesas || 0))), taxa: d.taxa == null ? null : Math.min(30, Math.max(0, +d.taxa || 0)),
    equipe: l(d.equipe, 30).map(e => ({ nome: T(e && e.nome, 30) })).filter((e, i, a) => e.nome && a.findIndex(x => x.nome === e.nome) === i),
    itens: l(d.itens, 300).map(i => ({ nome: T(i && i.nome, 60), cat: T(i && i.cat, 30) || 'Cardápio', desc: T(i && i.desc, 160), preco: V(i && i.preco), alcool: !!(i && i.alcool), bar: !!(i && i.bar), tam: l(i && i.tam, 8).map(t => ({ nome: T(t && t.nome, 30), preco: V(t && t.preco) })).filter(t => t.nome && t.preco) })).filter(i => i.nome),
    logo: typeof d.logo === 'string' && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(d.logo) && d.logo.length < 9e5 ? d.logo : '' };
}
