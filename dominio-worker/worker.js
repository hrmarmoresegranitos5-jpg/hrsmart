// hrsmart-dominio (Cloudflare Worker) — endereços profissionais da HR Smart em hrsmart.app.br
//   hrsmart.app.br                → site da HR Smart (pasta site/)
//   hrsmart.app.br/mercadinho/…   → sistemas e demonstrações (pastas do repositório: mercadinho, celulares, barbearia, painel…)
//   bittencourtt.hrsmart.app.br   → fidelidade da Bittencourtt e agendamento em /agendar
//   hrsmart.app.br/bittencourtt   → leva pro endereço acima
//   hrsmart.app.br/gomes/         → cardápio da Churrascaria Gomes (Pedido Certo com a marca da loja)
//   hrsmart.app.br/italo/         → site do Arquiteto Ítalo Lopes (demo: site + painel + área do cliente; pasta italo/)
// Tudo vem do GitHub Pages: qualquer melhoria publicada lá já aparece aqui.
const PAGES = 'https://hrmarmoresegranitos5-jpg.github.io/hrsmart';
const BARBEARIAS = { bittencourtt: 1 };            // nome no endereço = código da barbearia no sistema
const APPS = new Set(['mercadinho', 'celulares', 'barbearia', 'painel', 'site', 'pedidocerto', 'italo', 'sexta', 'kit', 'unhas', 'marmoraria', 'atelie', 'fotos', 'conversa', 'armazem', 'provedor', 'roberto', 'poeira', 'pista']); // pastas servidas como estão
const LOJAS_PC = {                                  // cardápio próprio da loja: hrsmart.app.br/gomes/ (marca em pedidocerto/lojas/gomes.js)
  gomes: { titulo: 'Cardápio · Churrascaria Gomes', desc: 'Churrasco inteiro e meio, porções, marmitas e bebidas. Veja o cardápio e peça pelo celular.' },
  barao: { titulo: 'Cardápio · Barão Chopp Bar', desc: 'Chopp gelado, drinks e petiscos em Pilão Arcado. Veja o cardápio, o happy hour e os shows.',
    sis: { titulo: 'O sistema do Barão Chopp Bar', desc: 'Mesa, garçom, cozinha, caixa e o painel do dono. Toque e veja a apresentação em 3 minutos.' } },   // hrsmart.app.br/barao/sistema
  ponto3: { titulo: 'Cardápio · Ponto 3 Gastrobar', desc: 'Pastéis, hambúrgueres e bebidas em Pilão Arcado. Boa comida, boas resenhas! Cardápio de exemplo.',
    sis: { titulo: 'O sistema do Ponto 3 Gastrobar', desc: 'Mesa, garçom, cozinha, caixa e o painel do dono. Toque e veja a apresentação em 4 minutos.' } },   // demonstração: hrsmart.app.br/ponto3/sistema
  italiana: { titulo: 'Cardápio · Pizzaria Italiana', desc: 'Monte a sua pizza meio a meio e peça pelo celular. Cardápio de demonstração.',
    sis: { titulo: 'O sistema da Pizzaria Italiana', desc: 'Siga um pedido do celular do cliente até a porta de casa. Toque e veja a apresentação em 4 minutos.' } },   // hrsmart.app.br/italiana/sistema
};                    // cardápio próprio da loja: hrsmart.app.br/gomes/ (marca em pedidocerto/lojas/gomes.js)
const ATALHOS = {                                   // links curtos pra mandar no WhatsApp
  demo: '/site/#demos',
  'demo-mercadinho': '/mercadinho/index.html?demo&apresentar',
  'demo-celulares': '/celulares/index.html?demo',
  'demo-vitrine': '/celulares/vitrine.html',
  'demo-barbearia': '/barbearia/index.html?demo',
  'demo-padaria': '/mercadinho/padaria.html',
  'demo-pedidocerto': '/pedidocerto/',
  'demo-atelie': '/atelie/index.html?demo',
  'demo-fotos': '/fotos/index.html?demo',
  jogo: '/poeira/',
  'demo-unhas': '/unhas/index.html?demo',
  'ellen-nails': '/unhas/agendar.html?b=ellen-nails',   // link curto da bio da Ellen
};

// Loja de verdade do Pedido Certo: qualquer endereço criado pelo painel abre sozinho (pedidocerto-worker, ligação PEDIDO). Enquanto ela não existe, vale a demonstração ou o site.
const vistas = new Map();
// Lojas com marca pronta (pedidocerto-worker/marcas.js): /<loja>/dono já responde antes de existir, e a loja nasce quando a HR Smart entra com o Gmail
const NASCE = new Set(['barao', 'barao-treino']);
async function temLoja(env, s) {
  if (!env.PEDIDO || !/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(s) || APPS.has(s) || BARBEARIAS[s] || ATALHOS[s]) return false;
  const v = vistas.get(s), t = Date.now(); if (v && t - v.em < (v.tem ? 6e5 : 15e3)) return v.tem; let tem = v ? v.tem : false;
  try { const r = await env.PEDIDO.fetch('https://hrsmart.app.br/_tem/' + s); if (r.ok) { tem = (await r.json()).tem === true; if (vistas.size > 500) vistas.clear(); vistas.set(s, { tem, em: t }); } } catch (e) { console.log('loja', e?.message || e); } return tem;
}

async function puxar(req, caminho, search) {
  const fixo = /\/fotos\/.*\.(webp|jpe?g|png|mp4)$/.test(caminho) || /\.(js|css)$/.test(caminho) && /[?&]v=\d+/.test(search);   // fotos, filmes e arquivos com versão: ficam guardados perto do cliente
  const r = await fetch(PAGES + caminho + search, { method: req.method === 'HEAD' ? 'HEAD' : 'GET', redirect: 'follow', cf: { cacheTtl: fixo ? 3600 : 60, cacheEverything: true } });
  const h = new Headers(r.headers);
  h.set('x-hrsmart', 'dominio');
  if (caminho.endsWith('/cartao.html')) {
    h.set('referrer-policy', 'no-referrer');
    h.set('cache-control', 'private, no-store');
  }
  else if (/\.html$|\/$/.test(caminho) || (h.get('content-type') || '').includes('text/html')) h.set('cache-control', 'no-cache');
  else if (fixo && r.status === 200) h.set('cache-control', 'public, max-age=86400, stale-while-revalidate=604800');
  return new Response(r.body, { status: r.status, headers: h });
}

// Prévia do link no WhatsApp/Instagram: título, texto e imagem da loja (o robô do WhatsApp não roda JavaScript)
function previaLoja(r, cod, l, sis) {
  const url = `https://hrsmart.app.br/${cod}/${sis ? 'sistema' : ''}`, img = `https://hrsmart.app.br/${cod}/lojas/${cod}${sis ? '-sistema' : ''}-previa.jpg`;
  const tags = [['og:type', 'website'], ['og:site_name', 'HR Smart'], ['og:title', l.titulo], ['og:description', l.desc], ['og:url', url], ['og:image', img], ['og:image:width', '1200'], ['og:image:height', '630'], ['og:locale', 'pt_BR']]
    .map(([k, v]) => `<meta property="${k}" content="${v}">`).join('') + `<meta name="twitter:card" content="summary_large_image">`;
  return new HTMLRewriter()
    .on('title', { element(e) { e.setInnerContent(l.titulo); } })
    .on('meta[name="description"]', { element(e) { e.setAttribute('content', l.desc); } })
    .on('meta[property^="og:"], meta[name^="twitter:"]', { element(e) { e.remove(); } })   // tira a prévia genérica do Pedido Certo: vale só a da loja
    .on('head', { element(e) { e.prepend(tags, { html: true }); } })   // no começo: o WhatsApp só lê o início da página
    .transform(r);
}

const FIREBASE = 'https://hr-smart-barbearia.firebaseapp.com';
async function loginGoogle(req, u) {
  if (!['GET', 'HEAD', 'POST'].includes(req.method)) return new Response(null, { status: 405 });
  const h = new Headers(); for (const k of ['accept', 'accept-language', 'content-type', 'user-agent']) if (req.headers.get(k)) h.set(k, req.headers.get(k));   // sem cookie nem mais nada nosso
  const r = await fetch(FIREBASE + u.pathname + u.search, { method: req.method, headers: h, body: req.method === 'POST' ? await req.arrayBuffer() : undefined, redirect: 'manual' }), s = new Headers(r.headers);
  s.delete('set-cookie'); s.set('cache-control', 'no-store'); return new Response(r.body, { status: r.status, headers: s });
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url), host = u.hostname.toLowerCase();
    if (host === 'www.hrsmart.app.br') return Response.redirect('https://hrsmart.app.br' + u.pathname + u.search, 301);
    const sub = host.endsWith('.hrsmart.app.br') ? host.slice(0, -'.hrsmart.app.br'.length) : '';

    // subdomínio de barbearia
    if (sub) {
      if (!BARBEARIAS[sub]) return new Response('Endereço não encontrado', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      if (u.pathname === '/api/fidelidade') return fidelidade(req, env, sub);
      const raiz = ['/', '/index.html'].includes(u.pathname);
      const c = raiz && !u.search ? '/entrada.html' : raiz || u.pathname === '/agendar' ? '/agendar.html' : u.pathname;
      return puxar(req, '/barbearia' + c, c === '/cartao.html' ? '' : u.search);
    }

    // volta do login do Google pelo nosso endereço (kit/login/volta.js): quem responde é o Firebase, daqui só repassa
    if (/^\/__\/(auth|firebase)\//.test(u.pathname)) return loginGoogle(req, u);
    const partes = u.pathname.split('/'), p1 = (partes[1] || '').toLowerCase();
    if (BARBEARIAS[p1]) return Response.redirect(`https://${p1}.hrsmart.app.br/`, 301);
    if (ATALHOS[p1] && partes.length <= 3) return Response.redirect('https://hrsmart.app.br' + ATALHOS[p1], 302);
    if (env.PEDIDO && p1 === 'admin') return partes.length === 2 ? Response.redirect('https://hrsmart.app.br/admin/', 301) : env.PEDIDO.fetch(req);   // criar e pausar lojas do Pedido Certo (só a HR Smart)
    if (env.PEDIDO && NASCE.has(p1)) {
      const r1 = partes.slice(2).join('/');
      if (r1 === 'dono' || r1.startsWith('api/dono')) { const r = await env.PEDIDO.fetch(req); if (r.ok && req.method === 'POST') vistas.set(p1, { tem: true, em: Date.now() }); return r; }
      if (/(^|;\s*)pc_eq=[a-f0-9]{64}/.test(req.headers.get('cookie') || '') && !(vistas.get(p1) || {}).tem) vistas.delete(p1);   // acabou de nascer: não espera o guardado vencer
    }
    if (await temLoja(env, p1)) {
      if (partes.length === 2) return Response.redirect(`https://hrsmart.app.br/${p1}/${u.search}`, 301);
      if (LOJAS_PC[p1]?.sis && (partes[2] === 'sistema' || partes[2] === '' && u.searchParams.has('sistema'))) return Response.redirect(`https://hrsmart.app.br/pedidocerto/?loja=${p1}&sistema=1`, 302);   // a apresentação continua, em outro endereço
      return env.PEDIDO.fetch(req);
    }
    if (LOJAS_PC[p1]) {                              // /gomes → /gomes/ ; /gomes/… vem de /pedidocerto/…
      if (partes.length === 2) return Response.redirect(`https://hrsmart.app.br/${p1}/${u.search}`, 301);
      const L = LOJAS_PC[p1], sis = L.sis && u.searchParams.has('sistema');
      if (L.sis && /^sistema\/?$/.test(partes.slice(2).join('/'))) { const w = (u.searchParams.get('w') || '').replace(/\D/g, '').slice(0, 13); return Response.redirect(`https://hrsmart.app.br/${p1}/?sistema=1${w ? '&w=' + w : ''}`, 302); }   // link curto da apresentação
      const resto = partes.slice(2).join('/'), r = await puxar(req, '/pedidocerto/' + resto, u.search);
      return resto === '' || resto === 'index.html' ? previaLoja(r, p1, sis ? L.sis : L, sis) : r;
    }
    if (APPS.has(p1)) {
      if (partes.length === 2) return Response.redirect(`https://hrsmart.app.br/${p1}/${u.search}`, 301); // /mercadinho → /mercadinho/
      return puxar(req, u.pathname, u.search);
    }
    // o resto é o site da HR Smart (raiz do domínio = pasta site/)
    return puxar(req, '/site' + (u.pathname === '/' ? '/' : u.pathname), u.search);
  },
};

// API exclusiva do subdomínio. Não recebe slug, saldo, cliente ou token do formulário.
const raizDB = 'projects/hr-smart-barbearia/databases/(default)/documents';
const baseDB = 'https://firestore.googleapis.com/v1/';
const texto = stringValue => ({stringValue});
const numero = n => ({integerValue:String(n)});
const resposta = (data, status=200) => Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const bytes = s => new TextEncoder().encode(s);
const b64 = a => btoa(String.fromCharCode(...new Uint8Array(a))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
let acesso;
async function credencial(env) {
  const agora = Math.floor(Date.now()/1000);
  if (acesso?.ate > agora + 60) return acesso.token;
  const conta = JSON.parse(env.FID_CONTA);
  const endpoint = 'https://oauth2.googleapis.com/token';
  const enc = o => b64(bytes(JSON.stringify(o)));
  const dados = enc({alg:'RS256',typ:'JWT'}) + '.' + enc({iss:conta.client_email,
    scope:'https://www.googleapis.com/auth/datastore',aud:endpoint,iat:agora,exp:agora+3600});
  const der = Uint8Array.from(atob(conta.private_key.replace(/-----[^-]+-----|\s/g,'')), c=>c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8',der,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
  const assinatura = b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,bytes(dados)));
  const r = await fetch(endpoint,{method:'POST',body:new URLSearchParams({
    grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:dados+'.'+assinatura
  })});
  if (!r.ok) throw Error('autorização');
  const t = await r.json();
  acesso = {token:t.access_token,ate:agora+t.expires_in};
  return acesso.token;
}
async function programa(bid) {
  const raiz = baseDB+raizDB+'/barbearias/'+bid;
  const get = async url => {
    const r = await fetch(url);
    if (!r.ok) throw Error('cadastro');
    return r.json();
  };
  const {fields:b} = await get(raiz);
  const bar = {whatsapp:b.whatsapp?.stringValue,nome:b.nome.stringValue,logo:b.logo?.stringValue,
    endereco:[b.endereco?.stringValue,b.cidade?.stringValue].filter(Boolean).join(' · ')};
  const f = b.fidelidade?.mapValue.fields;
  if (!f?.ativo?.booleanValue) return bar;
  const meta = Number(f.meta?.integerValue ?? f.meta?.doubleValue);
  if (!Number.isInteger(meta) || meta<2 || meta>30) return bar;
  const p = f.premio?.mapValue?.fields;
  let premio = p?.nome?.stringValue;
  if (!p || p.tipo?.stringValue === 'servico') {
    const docs = (await get(raiz+'/servicos?pageSize=300&mask.fieldPaths=nome&mask.fieldPaths=ativo&mask.fieldPaths=ordem')).documents || [];
    const servico = p ? docs.find(d=>d.name.split('/').pop()===p.id?.stringValue)
      : docs.find(d=>/^corte$/i.test(d.fields.nome?.stringValue)) ||
        docs.filter(d=>d.fields.ativo?.booleanValue!==false).sort((a,b)=>(+a.fields.ordem?.integerValue||99)-(+b.fields.ordem?.integerValue||99))[0];
    if (servico?.fields.nome) premio = servico.fields.nome.stringValue+' grátis';
  } else if (p.tipo?.stringValue === 'desconto') {
    const v = Number(p.valor?.integerValue ?? p.valor?.doubleValue);
    if (Number.isFinite(v)) premio = v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+' de desconto';
  } else if (p.tipo?.stringValue === 'produto') {
    // Produtos são privados. Não buscar o catálogo sob credenciais administrativas aqui.
    if (!premio) return bar;
    premio += ' de brinde';
  }
  return premio ? {...bar,meta,premio} : bar;
}
// Pages oferece KV. Também aceita o binding de Rate Limiting no Workers.
async function permitir(limite,bid,ip) {
  const key = b64(await crypto.subtle.digest('SHA-256',bytes(bid+':'+ip+':'+Math.floor(Date.now()/60000))));
  if (limite.limit) return (await limite.limit({key})).success;
  const n = Number(await limite.get(key) || 0);
  if (n>=6) return false;
  await limite.put(key,String(n+1),{expirationTtl:120});
  return true;
}
async function fidelidade(req,env,bid) {
  try {
    const liberado = !!(env.FID_CONTA && env.FID_LIMITE && env.FID_REGRAS_OK === 'sim');
    if (req.method==='GET') return resposta({...await programa(bid), liberado});
    if (req.method!=='POST') return resposta({},405);
    if (req.headers.get('Origin')!=='https://'+bid+'.hrsmart.app.br' ||
        !/^application\/json\b/i.test(req.headers.get('Content-Type')||'')) return resposta({},403);
    if (!liberado) return resposta({},503);
    const ip = req.headers.get('CF-Connecting-IP');
    if (!ip || !await permitir(env.FID_LIMITE,bid,ip)) return resposta({},429);
    if (+req.headers.get('content-length')>1024) return resposta({},413);
    const d = await req.json().catch(()=>null);
    const nome = typeof d?.nome==='string' ? d.nome.trim().replace(/\s+/gu,' ') : '';
    if (d?.aceito!==true || !/^[\p{L}][\p{L}\p{M} .’'-]{1,69}$/u.test(nome) ||
        typeof d.tel!=='string' || !/^[+()0-9 .-]{10,22}$/.test(d.tel)) return resposta({},400);
    const local = d.tel.replace(/\D/g,'').replace(/^55(?=\d{11}$)/,'');
    if (!/^[1-9]\d9\d{8}$/.test(local)) return resposta({},400);
    const bar = await programa(bid);
    if (!bar.meta) return resposta({},403);
    return await cadastrar(bid,nome,local,bar,await credencial(env));
  } catch { return resposta({},503); }
}
async function cadastrar(bid,nome,local,bar,token) {
  const parent = raizDB+'/barbearias/'+bid;
  const post = (path,body)=>fetch(baseDB+path,{method:'POST',headers:{
    Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)});
  const tel='55'+local;
  const ddd=local.slice(0,2), numeroLocal=local.slice(2,7)+'-'+local.slice(7);
  const formatos=[tel,local,'+'+tel,'('+ddd+') '+numeroLocal,ddd+' '+numeroLocal,'+55 ('+ddd+') '+numeroLocal];
  // O balcão salva telLimpo. Não entregar o cartão de outra pessoa só porque alguém sabe o número.
  const r = await post(parent+':runQuery',{structuredQuery:{
    from:[{collectionId:'clientes'}],select:{fields:[{fieldPath:'__name__'}]},
    where:{fieldFilter:{field:{fieldPath:'tel'},op:'IN',value:{arrayValue:{values:formatos.map(texto)}}}},limit:1}});
  if (!r.ok) throw Error('consulta');
  if ((await r.json()).some(row=>row.document)) return resposta({},409);
  // A mesma barbearia e o mesmo telefone sempre disputam o mesmo documento.
  // Uma única operação atômica impede que duas requisições criem cartões simultaneamente.
  const id = 'fid_'+b64(await crypto.subtle.digest('SHA-256',bytes(bid+':'+tel)));
  const k = Array.from(crypto.getRandomValues(new Uint8Array(18)),v=>'abcdefghijkmnpqrstuvwxyz23456789'[v%32]).join('');
  const agora = new Date().toISOString();
  const criar = (path,fields)=>({update:{name:parent+'/'+path,fields},currentDocument:{exists:false}});
  const commit = await post(raizDB+':commit',{writes:[
    criar('clientes/'+id,{nome:texto(nome),tel:texto(tel),cartao:texto(k),selos:numero(0),visitas:numero(0),
      totalGasto:numero(0),criadoEm:texto(new Date(Date.now()-10800000).toISOString().slice(0,10)),consentimentoEm:texto(agora)}),
    criar('cartoes/'+k,{nome:texto(nome.split(' ')[0]),selos:numero(0),meta:numero(bar.meta),
      premio:texto(bar.premio),novoSelo:{booleanValue:false},atualizadoEm:texto(agora)})
  ]});
  if (commit.status===409) return resposta({},409);
  if (!commit.ok) throw Error('gravação');
  return resposta({k},201);
}
