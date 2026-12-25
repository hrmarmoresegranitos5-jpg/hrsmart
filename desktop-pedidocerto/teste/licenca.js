// Testa o teste grátis do programa: pedir, esperar, liberar, vencer, pausar, sem internet e quem já usava. Uso: node teste/licenca.js
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert'), http = require('http');
const { abrirLicenca, fimDoPrazo } = require('../licenca'), { iniciar } = require('../servidor');
const pasta = () => fs.mkdtempSync(path.join(os.tmpdir(), 'pc-')), dia = n => { const d = new Date(Date.now() + n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
(async () => {
  let banco = {}, net = true;
  const fala = http.createServer((q, r) => { let b = ''; q.on('data', d => b += d).on('end', () => { const u = new URL(q.url, 'http://x'); if (!net) return r.destroy(); if (q.method === 'POST') { const id = u.searchParams.get('documentId'); if (banco[id]) { r.writeHead(409); return r.end('{}'); } banco[id] = JSON.parse(b).fields; r.end('{}'); } else { const d = banco[u.pathname.slice(3)]; r.writeHead(d ? 200 : 404); r.end(JSON.stringify({ fields: d || {} })); } }); });
  await new Promise(k => fala.listen(0, k)); const base = `http://127.0.0.1:${fala.address().port}/p`, op = { base, busca: (u, o) => u.startsWith(base) ? fetch(u, o) : Promise.resolve({ ok: true }) };
  const muda = (id, o) => Object.entries(o).forEach(([k, v]) => banco[id][k] = { stringValue: v });
  let trocas = [], rel = 0; const p = pasta(), nova = () => abrirLicenca(p, { ...op, agora: () => Date.now() + rel, aoMudar: x => trocas.push(x) }); let l = nova();
  const app = pasta(); fs.mkdirSync(path.join(app, 'icons')); fs.writeFileSync(path.join(app, 'index.html'), '<html><head></head><body>SISTEMA</body></html>');
  const srv = await iniciar({ pastaDados: p, pastaApp: app, pastaVendor: app, porta: 8190, licenca: { permitido: () => l.permitido(), resumo: () => l.resumo(), confere: () => l.confere(), pedir: d => l.pedir(d) } }), U = `http://127.0.0.1:${srv.porta()}`, tela = async () => (await fetch(U + '/')).text(), manda = (d, h = { 'Content-Type': 'application/json' }) => fetch(U + '/api/teste', { method: 'POST', headers: h, body: JSON.stringify(d) });
  assert(!(await tela()).includes('SISTEMA')); assert.equal((await fetch(U + '/api/estado')).status, 402); assert.equal((await fetch(U + '/api/estado', { method: 'PUT', body: '{"estado":{}}' })).status, 402);
  assert((await (await manda({ loja: 'x' })).json()).erro); assert.equal((await manda({}, { 'Content-Type': 'text/plain' })).status, 415);
  net = false; assert((await (await manda({ loja: 'Lanche', nome: 'Rita', whatsapp: '74999990000', cidade: 'Remanso' })).json()).erro); net = true;
  assert.equal((await (await manda({ loja: 'Lanche', nome: 'Rita', whatsapp: '(74) 99999-0000', cidade: 'Remanso' })).json()).status, 'pedido'); const id = Object.keys(banco)[0]; assert(/^p[0-9a-f]{28}$/.test(id)); assert.equal(banco[id].whatsapp.stringValue, '5574999990000');
  await l.confere(); assert.equal(l.resumo().status, 'pedido');
  muda(id, { status: 'recusado' }); await l.confere(); assert.equal(l.resumo().status, 'recusado');
  muda(id, { status: 'liberado', ate: dia(7) }); await l.confere(); assert(l.permitido()); assert.deepEqual(trocas, [true]); assert((await tela()).includes('SISTEMA'));
  net = false; l = nova(); await l.confere(); assert(l.permitido(), 'sem internet continua'); 
  rel = 9 * 864e5; await l.confere(); assert.equal(l.resumo().status, 'terminou'); assert((await tela()).includes('teste grátis')); rel = 0; assert(!l.permitido(), 'atrasar o relógio não estica'); net = true;
  await l.confere(); assert(l.permitido(), 'a internet acerta a hora');
  muda(id, { ate: '' }); await l.confere(); rel = 900 * 864e5; assert(l.permitido(), 'sem prazo'); rel = 0; muda(id, { status: 'pausado' }); await l.confere(); assert.equal(l.resumo().status, 'pausado'); 
  const f = new Date(fimDoPrazo('2026-12-31')); assert.equal(f.getHours(), 6); assert.equal(f.getDate(), 1);
  const q = pasta(); fs.writeFileSync(path.join(q, 'estado.json'), '{}'); const v = abrirLicenca(q, op); assert(v.permitido(), 'quem já usava'); assert.equal(v.resumo().status, 'antigo'); await v.confere(); assert(v.permitido());
  srv.fechar(); fala.close(); console.log('Tudo certo'); process.exit(0);
})().catch(e => { console.error('ERRO', e); process.exit(1); });
