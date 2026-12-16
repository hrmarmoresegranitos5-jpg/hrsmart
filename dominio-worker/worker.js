// hrsmart-dominio (Cloudflare Worker) — endereços profissionais da HR Smart em hrsmart.app.br
//   hrsmart.app.br                → site da HR Smart (pasta site/)
//   hrsmart.app.br/mercadinho/…   → sistemas e demonstrações (pastas do repositório: mercadinho, celulares, barbearia, painel…)
//   bittencourtt.hrsmart.app.br   → página de agendamento da Bittencourtt (o cliente marca o horário)
//   hrsmart.app.br/bittencourtt   → leva pro endereço acima
// Tudo vem do GitHub Pages: qualquer melhoria publicada lá já aparece aqui.
const PAGES = 'https://hrmarmoresegranitos5-jpg.github.io/hrsmart';
const BARBEARIAS = { bittencourtt: 1 };            // nome no endereço = código da barbearia no sistema
const APPS = new Set(['mercadinho', 'celulares', 'barbearia', 'painel', 'site', 'pedidocerto']); // pastas servidas como estão
const ATALHOS = {                                   // links curtos pra mandar no WhatsApp
  demo: '/site/#demos',
  'demo-mercadinho': '/mercadinho/index.html?demo&apresentar',
  'demo-celulares': '/celulares/index.html?demo',
  'demo-vitrine': '/celulares/vitrine.html',
  'demo-barbearia': '/barbearia/index.html?demo',
  'demo-padaria': '/mercadinho/index.html?demo&tipo=padaria',
  'demo-pedidocerto': '/pedidocerto/',
};

async function puxar(req, caminho, search) {
  const r = await fetch(PAGES + caminho + search, { method: req.method === 'HEAD' ? 'HEAD' : 'GET', redirect: 'follow', cf: { cacheTtl: 60, cacheEverything: true } });
  const h = new Headers(r.headers);
  h.set('x-hrsmart', 'dominio');
  if (/\.html$|\/$/.test(caminho) || (h.get('content-type') || '').includes('text/html')) h.set('cache-control', 'no-cache');
  return new Response(r.body, { status: r.status, headers: h });
}

export default {
  async fetch(req) {
    const u = new URL(req.url), host = u.hostname.toLowerCase();
    if (host === 'www.hrsmart.app.br') return Response.redirect('https://hrsmart.app.br' + u.pathname + u.search, 301);
    const sub = host.endsWith('.hrsmart.app.br') ? host.slice(0, -'.hrsmart.app.br'.length) : '';

    // subdomínio de barbearia
    if (sub) {
      if (!BARBEARIAS[sub]) return new Response('Endereço não encontrado', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      const c = ['/', '/index.html', '/agendar', '/agendar.html'].includes(u.pathname) ? '/agendar.html' : u.pathname;
      return puxar(req, '/barbearia' + c, u.search);
    }

    const partes = u.pathname.split('/'), p1 = (partes[1] || '').toLowerCase();
    if (BARBEARIAS[p1]) return Response.redirect(`https://${p1}.hrsmart.app.br/`, 301);
    if (ATALHOS[p1] && partes.length <= 3) return Response.redirect('https://hrsmart.app.br' + ATALHOS[p1], 302);
    if (APPS.has(p1)) {
      if (partes.length === 2) return Response.redirect(`https://hrsmart.app.br/${p1}/${u.search}`, 301); // /mercadinho → /mercadinho/
      return puxar(req, u.pathname, u.search);
    }
    // o resto é o site da HR Smart (raiz do domínio = pasta site/)
    return puxar(req, '/site' + (u.pathname === '/' ? '/' : u.pathname), u.search);
  },
};
