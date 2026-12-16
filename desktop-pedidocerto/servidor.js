// Servidor da loja que roda no notebook: entrega o Pedido Certo para os celulares pelo Wi-Fi e guarda os dados.
// Não precisa de internet. Os dados ficam em <pasta>/estado.json, com uma cópia por dia (30 dias).
// Quem abre pelo QR da mesa (cliente) vê só o cardápio e a própria mesa e só pode fazer pedido/chamar/pagar.
// A equipe (notebook e celulares ligados pelo QR "celular da equipe") vê e muda tudo.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const { merge3, filtrar, aplicarCliente, igual } = require('./mesclar');

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.css': 'text/css' };
const LIMITE_CORPO = 8 * 1024 * 1024;

function ipsDaRede() {
  const r = [];
  for (const [nome, lista] of Object.entries(os.networkInterfaces())) for (const i of lista || []) {
    if (i.family !== 'IPv4' && i.family !== 4 || i.internal || i.address.startsWith('169.254.')) continue;
    const virtual = /virtual|vmware|vbox|hyper-v|vethernet|docker|wsl|loopback|bluetooth/i.test(nome) || i.address.startsWith('192.168.56.');
    const nota = (/wi-?fi|wlan|sem fio|wireless/i.test(nome) ? 0 : /ethernet|eth|local/i.test(nome) ? 1 : 2) + (virtual ? 10 : 0);
    r.push({ nome, ip: i.address, nota });
  }
  return r.sort((a, b) => a.nota - b.nota);
}

function iniciar({ pastaDados, pastaApp, pastaVendor, porta = 8090 }) {
  fs.mkdirSync(pastaDados, { recursive: true });
  const arq = path.join(pastaDados, 'estado.json'), arqChave = path.join(pastaDados, 'chave-equipe.txt');
  let ver = 0, S = null;
  try { const d = JSON.parse(fs.readFileSync(arq, 'utf8')); ver = d.ver || 1; S = d.estado || null; } catch (e) {}
  let chave = ''; try { chave = fs.readFileSync(arqChave, 'utf8').trim(); } catch (e) {}
  if (!/^[a-f0-9]{32}$/.test(chave)) { chave = crypto.randomBytes(16).toString('hex'); fs.writeFileSync(arqChave, chave); }
  const historico = new Map(); if (S) historico.set(ver, S);
  const conexoes = new Set();
  let gravarT = null;

  function gravar() {
    clearTimeout(gravarT);
    gravarT = setTimeout(gravarAgora, 250);
  }
  function gravarAgora() {
      try {
        const tmp = arq + '.tmp';
        fs.writeFileSync(tmp, JSON.stringify({ ver, estado: S }));
        fs.renameSync(tmp, arq);
        const dia = new Date().toISOString().slice(0, 10), copiaDia = path.join(pastaDados, 'copias', 'estado-' + dia + '.json');
        fs.mkdirSync(path.dirname(copiaDia), { recursive: true });
        fs.copyFileSync(arq, copiaDia);
        const velhas = fs.readdirSync(path.dirname(copiaDia)).filter(f => /^estado-\d{4}-\d\d-\d\d\.json$/.test(f)).sort();
        velhas.slice(0, Math.max(0, velhas.length - 30)).forEach(f => { try { fs.unlinkSync(path.join(path.dirname(copiaDia), f)); } catch (e) {} });
      } catch (e) { console.error('Falha ao gravar', e); }
  }
  function mudar(novo) {
    if (igual(novo, S)) return;
    S = novo; ver++; historico.set(ver, S);
    for (const k of historico.keys()) if (k < ver - 150) historico.delete(k);
    gravar();
    for (const c of conexoes) enviarEvento(c);
  }
  function enviarEvento(c) { try { c.res.write('data: ' + JSON.stringify({ ver, estado: c.equipe ? S : filtrar(S) }) + '\n\n'); } catch (e) {} }

  const local = req => { const a = req.socket.remoteAddress || ''; return a === '127.0.0.1' || a === '::1' || a === '::ffff:127.0.0.1'; };
  const cookie = req => Object.fromEntries((req.headers.cookie || '').split(';').map(x => x.trim().split('=')).filter(x => x[0]));
  const daEquipe = req => local(req) || cookie(req).pc_equipe === chave;
  const linkEquipe = () => { const l = enderecoLan(); return l ? l + '?equipe=' + chave + '&v=garcom' : null; };
  const enderecoLan = () => { const i = ipsDaRede()[0]; return i ? `http://${i.ip}:${servidor.address().port}/` : null; };

  function json(res, cod, d) { res.writeHead(cod, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(d)); }
  function corpo(req) {
    return new Promise((ok, erro) => {
      let n = 0; const partes = [];
      req.on('data', p => { n += p.length; if (n > LIMITE_CORPO) { erro(new Error('grande')); req.destroy(); } else partes.push(p); });
      req.on('end', () => { try { ok(JSON.parse(Buffer.concat(partes).toString('utf8') || '{}')); } catch (e) { erro(e); } });
      req.on('error', erro);
    });
  }

  function paginaInicial(req, res) {
    let html = fs.readFileSync(path.join(pastaApp, 'index.html'), 'utf8');
    html = html.replace(/https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/qrcode-generator\/[^"']*qrcode\.min\.js/, 'vendor/qrcode.min.js');
    const eq = daEquipe(req);
    const pc = { lan: enderecoLan(), equipe: eq, notebook: local(req), linkEquipe: local(req) ? linkEquipe() : undefined, ver, estado: S ? (eq ? S : filtrar(S)) : null };
    const marca = fs.existsSync(path.join(pastaDados, 'marca.js')) ? '<script src="marca.js"></script>' : '';
    const inj = `<script>window.PC_LOCAL=${JSON.stringify(pc).replace(/</g, '\\u003c')};</script>${marca}`;
    const i = html.indexOf('<script>\n/* ===== Pedido Certo');
    html = i >= 0 ? html.slice(0, i) + inj + '\n' + html.slice(i) : html.replace('</head>', inj + '</head>');
    res.writeHead(200, { 'Content-Type': TIPOS['.html'], 'Cache-Control': 'no-store' }); res.end(html);
  }

  function arquivo(res, raiz, rel) {
    const p = path.normalize(path.join(raiz, rel));
    if (!p.startsWith(path.normalize(raiz + path.sep))) { res.writeHead(403); return res.end(); }
    fs.readFile(p, (e, d) => {
      if (e) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Não encontrado'); }
      res.writeHead(200, { 'Content-Type': TIPOS[path.extname(p).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(d);
    });
  }

  const servidor = http.createServer(async (req, res) => {
    let u; try { u = new URL(req.url, 'http://x'); } catch (e) { res.writeHead(400); return res.end(); }
    const rota = decodeURIComponent(u.pathname);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    try {
      // Celular da equipe: o QR traz a chave uma vez; depois fica guardada no celular (cookie)
      if (u.searchParams.has('equipe')) {
        if (u.searchParams.get('equipe') === chave) res.setHeader('Set-Cookie', `pc_equipe=${chave}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Strict`);
        res.writeHead(302, { Location: '/' + (u.searchParams.get('v') ? '#v=' + encodeURIComponent(u.searchParams.get('v')) : '') }); return res.end();
      }
      if (rota === '/' || rota === '/index.html') return paginaInicial(req, res);
      if (rota === '/api/estado' && req.method === 'GET') return json(res, 200, { ver, estado: daEquipe(req) ? S : filtrar(S) });
      if (rota === '/api/estado' && req.method === 'PUT') {
        const d = await corpo(req), eq = daEquipe(req);
        if (!d || typeof d.estado !== 'object' || !d.estado) return json(res, 400, { erro: 'dados' });
        if (!S) { if (!eq) return json(res, 409, { erro: 'sem dados', ver, estado: null }); mudar(d.estado); return json(res, 200, { ver, estado: S }); }
        const base = historico.get(Number(d.base));
        if (!base) return json(res, 409, { erro: 'versão antiga', ver, estado: eq ? S : filtrar(S) });
        mudar(eq ? merge3(base, d.estado, S) : aplicarCliente(filtrar(base), d.estado, S));
        return json(res, 200, { ver, estado: eq ? S : filtrar(S) });
      }
      if (rota === '/api/eventos') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
        const c = { res, equipe: daEquipe(req) }; conexoes.add(c); enviarEvento(c);
        const vivo = setInterval(() => { try { res.write(': ok\n\n'); } catch (e) {} }, 20000);
        req.on('close', () => { clearInterval(vivo); conexoes.delete(c); });
        return;
      }
      // PIN no celular da equipe: o navegador só faz a conta segura (PBKDF2) em https; aqui o notebook faz
      if (rota === '/api/pin' && req.method === 'POST') {
        if (!daEquipe(req)) return json(res, 403, { erro: 'equipe' });
        const d = await corpo(req);
        if (!/^\d{4,6}$/.test(String(d.pin || ''))) return json(res, 400, { erro: 'pin' });
        const sal = d.sal ? Buffer.from(String(d.sal), 'base64') : crypto.randomBytes(16);
        const hash = crypto.pbkdf2Sync(String(d.pin), sal, 150000, 32, 'sha256');
        return json(res, 200, { sal: sal.toString('base64'), hash: hash.toString('base64') });
      }
      if (rota === '/marca.js') return arquivo(res, pastaDados, 'marca.js');
      if (rota.startsWith('/vendor/')) return arquivo(res, pastaVendor, rota.slice(8));
      if (rota === '/sw.js') { res.writeHead(404); return res.end(); }
      return arquivo(res, pastaApp, rota.slice(1));
    } catch (e) {
      console.error(e); if (!res.headersSent) json(res, 500, { erro: 'falha' }); else res.end();
    }
  });

  return new Promise((ok, erro) => {
    let p = porta;
    servidor.on('error', e => { if (e.code === 'EADDRINUSE' && p < porta + 10) { p++; servidor.listen(p, '0.0.0.0'); } else erro(e); });
    servidor.listen(p, '0.0.0.0', () => ok({
      servidor, porta: () => servidor.address().port, enderecoLan, ipsDaRede, chave: () => chave,
      linkEquipe,
      trocarChave() { chave = crypto.randomBytes(16).toString('hex'); fs.writeFileSync(arqChave, chave); for (const c of conexoes) if (c.equipe) { try { c.res.end(); } catch (e) {} } },
      estado: () => S,
      restaurar(novo) { if (!novo || typeof novo !== 'object' || !novo.loja || !Array.isArray(novo.pedidos)) throw new Error('Este arquivo não é uma cópia do Pedido Certo'); mudar(novo); },
      fechar() { clearTimeout(gravarT); if (S) gravarAgora(); servidor.close(); },
    }));
  });
}

module.exports = { iniciar, ipsDaRede };
