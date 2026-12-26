// Endereços de loja no domínio: link curto da apresentação e prévia certa no WhatsApp. Uso, na raiz: node testes/dominio.mjs
import fs from 'node:fs';
let ruim = 0; const diz = (ok, ...a) => { ruim += !ok; console.log(ok ? 'ok  ' : 'ERRO', ...a); };
globalThis.HTMLRewriter = class { constructor() { this.t = ''; } on(s, h) { if (s === 'head') h.element({ prepend: x => { this.t = x; } }); return this; } transform() { return new Response(this.t); } };
globalThis.fetch = async u => new Response('<html>' + u, { headers: { 'content-type': 'text/html' } });
fs.writeFileSync('/tmp/_dom.mjs', fs.readFileSync('dominio-worker/worker.js')); const W = (await import('/tmp/_dom.mjs')).default, v = async c => { const r = await W.fetch(new Request('https://hrsmart.app.br' + c), {}); return [r.status, r.headers.get('location'), await r.text()]; };
let r = await v('/barao/sistema'); diz(r[0] === 302 && r[1] === 'https://hrsmart.app.br/barao/?sistema=1', 'link curto', r[1]);
r = await v('/barao/sistema?w=55 74 99999-9999<x>'); diz(r[1].endsWith('&w=5574999999999'), 'leva o WhatsApp limpo', r[1]);
r = await v('/barao/?sistema=1'); diz(/O sistema do Barão/.test(r[2]) && r[2].includes('barao-sistema-previa.jpg') && r[2].includes('/barao/sistema"'), 'prévia do sistema');
r = await v('/barao/?sistema'); diz(/O sistema do Barão/.test(r[2]), 'link antigo também');
r = await v('/barao/'); diz(/Cardápio · Barão/.test(r[2]) && r[2].includes('barao-previa.jpg'), 'cardápio continua com a prévia dele');
r = await v('/gomes/?sistema'); diz(/Churrascaria Gomes/.test(r[2]), 'Gomes intacta'); r = await v('/barao'); diz(r[0] === 301, 'barra no fim');
for (const f of ['barao-previa', 'barao-sistema-previa']) diz(fs.statSync(`pedidocerto/lojas/${f}.jpg`).size < 300000, f, 'leve para o WhatsApp');
// loja de verdade ligada (env.PEDIDO): o domínio pergunta se a loja existe; sem loja, continua a demonstração ou o site
const foi = [], TEM = new Set(['barao', 'bar-do-ze']); const E = { PEDIDO: { fetch: r => { const p = new URL(r.url || r).pathname; if (p.startsWith('/_tem/')) return Response.json({ tem: TEM.has(p.slice(6)) }); foi.push(p); return new Response('nuvem'); } } }, n = async c => { const r = await W.fetch(new Request('https://hrsmart.app.br' + c), E); return [r.status, r.headers.get('location'), await r.text()]; };
for (const c of ['/barao/', '/barao/m/AB12', '/barao/api/estado', '/barao/dono', '/barao/lojas/barao-logo.jpg', '/bar-do-ze/', '/bar-do-ze/equipe/x', '/admin/', '/admin/painel']) diz((await n(c))[2] === 'nuvem' && foi.at(-1) === c, 'ligado:', c);
for (const c of ['/barao/sistema', '/barao/?sistema=1']) diz((await n(c))[1] === 'https://hrsmart.app.br/pedidocerto/?loja=barao&sistema=1', 'apresentação continua:', c);
foi.length = 0; r = await n('/gomes/'); diz(/Gomes/.test(r[2]) && !foi.length, 'ligado: Gomes continua na demonstração'); for (const c of ['/mercadinho/', '/painel/', '/', '/nao-existe/']) { await n(c); diz(!foi.length, 'não vai para a loja:', c); }
fs.writeFileSync('/tmp/_dom2.mjs', fs.readFileSync('dominio-worker/worker.js', 'utf8')); const semBarao = (await import('/tmp/_dom2.mjs')).default, r2 = await semBarao.fetch(new Request('https://hrsmart.app.br/barao/'), { PEDIDO: { fetch: () => Response.json({ tem: false }) } }); diz(/Cardápio · Barão/.test(await r2.text()), 'Barão ainda sem loja: mostra a demonstração');
const fonte = fs.readFileSync('dominio-worker/worker.js', 'utf8'), { RESERVADO } = await import('../pedidocerto-worker/painel-hr.js'), usados = [...fonte.match(/const APPS = new Set\(\[(.*?)\]/s)[1].matchAll(/'([^']+)'/g), ...fonte.match(/const ATALHOS = \{(.*?)\n\};/s)[1].matchAll(/^\s+'?([a-z0-9-]+)'?:/gm), ...fonte.match(/const BARBEARIAS = \{(.*?)\}/s)[1].matchAll(/([a-z0-9-]+):/g)].map(x => x[1]), faltam = usados.filter(x => !RESERVADO.has(x)); diz(usados.length > 15 && !faltam.length, 'endereços ocupados não viram loja', faltam.join(' '));
console.log(ruim ? ruim + ' erro(s)' : 'Tudo certo'); process.exit(ruim ? 1 : 0);
