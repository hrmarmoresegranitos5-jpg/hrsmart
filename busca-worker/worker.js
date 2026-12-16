// HR Smart · Busca de produto pelo código de barras (servidor único para todas as lojas)
// GET /ean?c=7891234567895 → { ok, nome, categoria, foto, fonte } — pesquisa na internet pela Groq (chave só aqui, no segredo GROQ_KEY)
// Cada código é pesquisado uma vez: o resultado fica guardado no KV (achado: 180 dias; não achado: 7 dias).
// GET /status → últimos sucessos/erros (para conferir se a busca está funcionando).
const ORIGENS = /^https:\/\/(hrmarmoresegranitos5-jpg\.github\.io|([a-z0-9-]+\.)?hrsmart\.app\.br)$|^http:\/\/localhost(:\d+)?$/;
const MODELOS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'];
const CATS = 'Bebidas, Laticínios, Açougue, Doces e biscoitos, Padaria, Hortifruti, Limpeza, Higiene, Papelaria, Utilidades, Mercearia';
const porIp = new Map(); // limite simples por instância: 60 pesquisas novas por hora por IP

const cors = o => ({ 'Access-Control-Allow-Origin': o && ORIGENS.test(o) ? o : 'https://hrmarmoresegranitos5-jpg.github.io', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Vary': 'Origin' });
const J = (d, s, o) => new Response(JSON.stringify(d), { status: s || 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(o) } });

async function anotar(env, tipo, txt) {
  try { const st = JSON.parse(await env.CACHE.get('status') || '{}'); st[tipo] = { em: new Date().toISOString(), txt: String(txt).slice(0, 200) }; st[tipo + '_n'] = (st[tipo + '_n'] || 0) + 1; await env.CACHE.put('status', JSON.stringify(st)); } catch (_) { }
}

async function groq(env, cod) {
  const pede = `Pesquise na internet o produto com código de barras (GTIN/EAN) ${cod}, vendido no Brasil. Responda SÓ um JSON, sem mais nada: {"nome":"nome do produto como na embalagem, com marca e tamanho","categoria":"uma destas: ${CATS}","foto":"link https direto de uma imagem do produto, ou vazio"}. Se não achar com certeza, responda {"nome":""}.`;
  let erro = '';
  for (const model of MODELOS) {
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env.GROQ_KEY },
        body: JSON.stringify({ model, messages: [{ role: 'user', content: pede }], tools: [{ type: 'browser_search' }], tool_choice: 'required', temperature: 0.2, max_completion_tokens: 1500, reasoning_effort: 'low' }),
      });
      const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch (_) { }
      if (!r.ok) { erro = `groq ${r.status} ${j?.error?.message || ''}`; continue; }
      const m = String(j.choices?.[0]?.message?.content || '').match(/\{[\s\S]*\}/); if (!m) { erro = 'resposta sem JSON'; continue; }
      const d = JSON.parse(m[0]);
      if (!d?.nome || String(d.nome).length < 3) return { achou: false };
      const foto = /^https:\/\/\S+\.(jpe?g|png|webp)(\?\S*)?$/i.test(d.foto || '') && d.foto.length < 400 ? d.foto : '';
      return { achou: true, nome: String(d.nome).slice(0, 100), categoria: String(d.categoria || '').slice(0, 40), foto };
    } catch (e) { erro = 'falha ' + e.message; }
  }
  return { erro: erro || 'sem resposta' };
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url), o = req.headers.get('Origin');
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(o) });
    if (u.pathname === '/status') return J(JSON.parse(await env.CACHE.get('status') || '{}'), 200, o);
    if (u.pathname !== '/ean') return J({ ok: false, erro: 'caminho' }, 404, o);
    if (o && !ORIGENS.test(o)) return J({ ok: false, erro: 'origem' }, 403, o);
    const cod = String(u.searchParams.get('c') || '').replace(/\D/g, '');
    if (cod.length < 8 || cod.length > 14) return J({ ok: false, erro: 'código inválido' }, 400, o);
    const salvo = await env.CACHE.get('ean:' + cod, 'json');
    if (salvo) return J({ ok: !!salvo.nome, ...salvo, fonte: 'pesquisa na internet (HR Smart) · confira', cache: true }, 200, o);
    const ip = req.headers.get('CF-Connecting-IP') || '?', h = Math.floor(Date.now() / 3600e3), k = ip + ':' + h, n = (porIp.get(k) || 0) + 1;
    porIp.set(k, n); if (porIp.size > 5000) porIp.clear();
    if (n > 60) return J({ ok: false, erro: 'muitas pesquisas agora, tente daqui a pouco' }, 429, o);
    if (!env.GROQ_KEY) return J({ ok: false, erro: 'servidor sem chave' }, 503, o);
    const r = await groq(env, cod);
    if (r.erro) { await anotar(env, 'erro', cod + ' · ' + r.erro); return J({ ok: false, erro: 'a pesquisa na internet não respondeu agora' }, 502, o); }
    if (!r.achou) { await env.CACHE.put('ean:' + cod, JSON.stringify({ nome: '' }), { expirationTtl: 7 * 86400 }); return J({ ok: false, erro: 'não achei esse código na internet' }, 200, o); }
    const d = { nome: r.nome, categoria: r.categoria, foto: r.foto };
    await env.CACHE.put('ean:' + cod, JSON.stringify(d), { expirationTtl: 180 * 86400 });
    await anotar(env, 'ok', cod + ' · ' + r.nome);
    return J({ ok: true, ...d, fonte: 'pesquisa na internet (HR Smart) · confira' }, 200, o);
  },
};
