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
// loja de verdade ligada (env.PEDIDO): o endereço do Barão vai para o sistema com banco
const foi = []; const E = { PEDIDO: { fetch: r => { foi.push(new URL(r.url).pathname); return new Response('nuvem'); } } }, n = async c => { const r = await W.fetch(new Request('https://hrsmart.app.br' + c), E); return [r.status, r.headers.get('location'), await r.text()]; };
for (const c of ['/barao/', '/barao/m/AB12', '/barao/api/estado', '/barao/dono', '/barao/lojas/barao-logo.jpg', '/admin/', '/admin/lojas']) diz((await n(c))[2] === 'nuvem' && foi.at(-1) === c, 'ligado:', c);
for (const c of ['/barao/sistema', '/barao/?sistema=1']) diz((await n(c))[1] === 'https://hrsmart.app.br/pedidocerto/?loja=barao&sistema=1', 'apresentação continua:', c);
foi.length = 0; r = await n('/gomes/'); diz(/Gomes/.test(r[2]) && !foi.length, 'ligado: Gomes continua na demonstração');
console.log(ruim ? ruim + ' erro(s)' : 'Tudo certo'); process.exit(ruim ? 1 : 0);
