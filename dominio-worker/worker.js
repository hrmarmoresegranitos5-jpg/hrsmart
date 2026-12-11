// hrsmart-dominio (Cloudflare Worker) — endereços profissionais da HR Smart em hrsmart.app.br
//   bittencourtt.hrsmart.app.br  → página de agendamento da Bittencourtt (o cliente marca o horário)
//   hrsmart.app.br/bittencourtt  → leva pro endereço acima
// O conteúdo vem do GitHub Pages (pasta barbearia/): qualquer melhoria publicada lá já aparece aqui.
const ORIGEM = 'https://hrmarmoresegranitos5-jpg.github.io/hrsmart/barbearia';
const BARBEARIAS = { bittencourtt: 1 }; // nome no endereço = código da barbearia no sistema

export default {
  async fetch(req) {
    const u = new URL(req.url), host = u.hostname.toLowerCase(), sub = host.endsWith('.hrsmart.app.br') ? host.slice(0, -'.hrsmart.app.br'.length) : '';
    if (!sub || sub === 'www') {
      const p = u.pathname.split('/')[1]?.toLowerCase();
      if (p && BARBEARIAS[p]) return Response.redirect(`https://${p}.hrsmart.app.br/`, 301);
      return Response.redirect('https://hrmarmoresegranitos5-jpg.github.io/hrsmart/', 302);
    }
    if (!BARBEARIAS[sub]) return new Response('Endereço não encontrado', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    const caminho = ['/', '/index.html', '/agendar', '/agendar.html'].includes(u.pathname) ? '/agendar.html' : u.pathname;
    const r = await fetch(ORIGEM + caminho + u.search, { method: req.method === 'HEAD' ? 'HEAD' : 'GET', redirect: 'follow', cf: { cacheTtl: 60, cacheEverything: true } });
    const h = new Headers(r.headers);
    h.set('x-hrsmart', 'dominio');
    if (caminho.endsWith('.html')) h.set('cache-control', 'no-cache');
    return new Response(r.body, { status: r.status, headers: h });
  },
};
