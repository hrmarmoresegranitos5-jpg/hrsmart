// Servidor da loja que roda no notebook: entrega o Pedido Certo para os celulares pelo Wi-Fi e guarda os dados.
// Não precisa de internet. Os dados ficam em <pasta>/estado.json, com uma cópia por dia (30 dias).
// Quem abre pelo QR da mesa (cliente) vê só o cardápio e a própria mesa e só pode fazer pedido/chamar/pagar.
// A equipe (notebook e celulares ligados pelo QR "celular da equipe") vê e muda tudo.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const { merge3, igual, diffEstado } = require('./mesclar');
const { visao, semDono, voltaDono, aplicaCliente, pedidosNovos, achaCupom } = require('./regras'), { dif, aplica, vazio } = require('./app/nuvem.js');   // o cliente segue as mesmas regras da internet

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.css': 'text/css' };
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

function iniciar({ pastaDados, pastaApp, pastaVendor, porta = 8090, licenca = null, pronta = null, prontas: lojas = null, aoEscolher = () => {} }) { // licenca: ver licenca.js; sem ela (testes) o sistema abre direto
  fs.mkdirSync(pastaDados, { recursive: true });
  const arq = path.join(pastaDados, 'estado.json'), arqChave = path.join(pastaDados, 'chave-equipe.txt');
  let ver = 0, S = null;
  // Fotos (logo, capa, produtos) ficam em arquivos e o estado guarda só o endereço: antes cada mudança mandava
  // as fotos inteiras para todos os celulares (1 MB+ por aviso) e a loja travava em noite cheia.
  const pastaFotos = path.join(pastaDados, 'mimg'); fs.mkdirSync(pastaFotos, { recursive: true });
  const tirarFotos = o => {
    if (typeof o === 'string') {
      const m = o.length > 1500 && /^data:image\/(png|jpe?g|webp|gif);base64,/.exec(o);
      if (!m) return o;
      const nome = crypto.createHash('sha1').update(o).digest('hex').slice(0, 24) + '.' + (m[1] === 'jpeg' ? 'jpg' : m[1]), arqF = path.join(pastaFotos, nome);
      if (!fs.existsSync(arqF)) fs.writeFileSync(arqF, Buffer.from(o.slice(m[0].length), 'base64'));
      return '/mimg/' + nome;
    }
    if (Array.isArray(o)) { let r = null; o.forEach((v, i) => { const n = tirarFotos(v); if (n !== v) { r = r || o.slice(); r[i] = n; } }); return r || o; }
    if (o && typeof o === 'object') { let r = null; for (const k of Object.keys(o)) { const v = o[k], n = tirarFotos(v); if (n !== v) { r = r || { ...o }; r[k] = n; } } return r || o; }
    return o;
  };
  try { const d = JSON.parse(fs.readFileSync(arq, 'utf8')); ver = d.ver || 1; S = d.estado ? tirarFotos(d.estado) : null; } catch (e) {}
  // primeira vez: nome, ramo e PIN que o dono escolheu ficam aqui até a loja nascer; depois o arquivo some (o PIN só fica guardado protegido)
  const arqIni = path.join(pastaDados, 'comeco.json'); let ini = null; if (!S) try { ini = JSON.parse(fs.readFileSync(arqIni, 'utf8')); } catch (e) {}
  const falta = () => !!licenca && !S && !ini;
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
    const velho = S, de = ver;
    S = novo; ver++; historico.set(ver, S);
    if (ini) { ini = null; try { fs.unlinkSync(arqIni); } catch (e) {} }
    for (const k of historico.keys()) if (k < ver - 150) historico.delete(k);
    gravar();
    // cada aviso é montado UMA vez e vai só com o que mudou; quem estava atrasado pede o estado inteiro
    let eq = null, eq2 = null; const prontas = new Map();
    for (const c of conexoes) {
      if (c.equipe && !c.dono) { if (!eq2) eq2 = velho ? 'data: ' + JSON.stringify({ ver, de, ...diffEstado(semDono(velho), semDono(S)) }) + '\n\n' : msgCheia(true, 1); escrever(c, eq2); }
      else if (c.equipe) { if (!eq) eq = velho ? 'data: ' + JSON.stringify({ ver, de, ...diffEstado(velho, S) }) + '\n\n' : msgCheia(true); escrever(c, eq); }
      else {   // cada cliente recebe só o que é da mesa dele
        const k = c.cli + '|' + c.mesa; let msg = prontas.get(k);
        if (!msg) { const x = velho ? dif(visao(velho, c), visao(S, c)) : null; msg = 'data: ' + JSON.stringify(!x ? { ver } : vazio(x) ? { ver, de } : { ver, de, dif: x }) + '\n\n'; prontas.set(k, msg); }
        escrever(c, msg);
      }
    }
  }
  const msgCheia = (equipe, sem) => 'data: ' + JSON.stringify(equipe ? { ver, estado: sem ? semDono(S) : S } : { ver }) + '\n\n';   // o cliente, se estiver atrasado, pede o que é dele
  function escrever(c, msg) { try { c.res.write(msg); } catch (e) {} }
  function enviarEvento(c) { escrever(c, msgCheia(c.equipe, !c.dono)); }

  const local = req => { const a = req.socket.remoteAddress || ''; return a === '127.0.0.1' || a === '::1' || a === '::ffff:127.0.0.1'; };
  const cookie = req => Object.fromEntries((req.headers.cookie || '').split(';').map(x => x.trim().split('=')).filter(x => x[0]));
  // Quem é o celular do cliente: o número guardado nele (os pedidos dele) e a mesa do QR que ele leu
  const resumo = n => crypto.createHash('sha256').update('cli' + n).digest('hex').slice(0, 24);
  const quem = req => { const c = cookie(req); return { cli: /^[a-f0-9]{32}$/.test(c.pc_cli || '') ? resumo(c.pc_cli) : '', mesa: /^[A-Z0-9]{2,8}$/.test(c.pc_mesa || '') ? c.pc_mesa : '' }; };
  const vezes = new Map(); setInterval(() => { const t = Date.now(); for (const [k, v] of vezes) if (v.ate < t) vezes.delete(k); }, 6e4).unref();
  const segura = (k, max) => { const t = Date.now(); let v = vezes.get(k); if (!v || v.ate < t) vezes.set(k, v = { n: 0, ate: t + 6e5 }); return ++v.n > max; };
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
    const eq = daEquipe(req), c = quem(req);
    if (!eq && !S) { res.writeHead(200, { 'Content-Type': TIPOS['.html'], 'Cache-Control': 'no-store' }); return res.end('<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light dark"><title>Pedido Certo</title><body style="font:18px/1.5 system-ui;padding:40px 24px;text-align:center"><h1 style="font-size:24px">O cardápio está sendo preparado</h1><p>Volte em breve.</p>'); }
    if (!eq && !c.cli) { const n = crypto.randomBytes(16).toString('hex'); c.cli = resumo(n); res.setHeader('Set-Cookie', `pc_cli=${n}; Path=/; Max-Age=15552000; HttpOnly; SameSite=Lax`); }
    const pc = { lan: enderecoLan(), equipe: eq, notebook: local(req), ...(eq && /lojas\/barao/.test(((S && S.marca && S.marca.img) || (ini && ini.marca) || {}).logo || '') ? { forte: 1 } : {}), linkEquipe: local(req) ? linkEquipe() : undefined, inicio: ini && local(req) ? ini : undefined, ver, estado: eq ? local(req) ? S : semDono(S) : visao(S, c), ...(eq ? {} : { nuvem: 1, local: 1, loja: 'notebook' }) };
    const marca = fs.existsSync(path.join(pastaDados, 'marca.js')) ? '<script src="marca.js"></script>' : '';
    const inj = `<script>window.PC_LOCAL=${JSON.stringify(pc).replace(/</g, '\\u003c')};</script>${eq ? '' : '<script src="juntar.js"></script>'}${marca}${pronta && eq ? '<script src="exemplo.js"></script>' : ''}`;
    const i = html.indexOf('<script src="nuvem.js');   // antes do nuvem.js: é ele que traz o Pix com a chave da loja
    html = i >= 0 ? html.slice(0, i) + inj + '\n' + html.slice(i) : html.replace('</head>', inj + '</head>');
    res.writeHead(200, { 'Content-Type': TIPOS['.html'], 'Cache-Control': 'no-store' }); res.end(html);
  }

  // o que o celular do cliente mandou: nada entra sem conferir (preço, mesa, estoque e horário são refeitos aqui)
  function doCliente(d, c, ip, res) {
    if (!c.cli) return json(res, 403, { erro: 'Recarregue a página e tente de novo.' });
    if (!S) return json(res, 409, { erro: 'sem dados' });
    if (segura('p' + c.cli, 240) || segura('p' + ip, c.mesa ? 6000 : 600)) return json(res, 429, { erro: 'Muitas ações seguidas. Aguarde um pouco.' });
    const o = x => x && typeof x === 'object' && !Array.isArray(x), b = d && o(d.dif) ? historico.get(Number(d.base)) : null;
    const dd = !d ? null : o(d.dif) ? d.dif : o(d.estado) ? dif(o(d.baseEstado) ? d.baseEstado : visao(historico.get(Number(d.base)) || S, c), d.estado) : null; if (!dd) return json(res, 400, { erro: 'dados' });
    if (pedidosNovos(S, dd) && (segura('n' + c.cli, c.mesa ? 12 : 6) || segura((c.mesa ? 'im' : 'i') + ip, c.mesa ? 400 : 30))) return json(res, 429, { erro: 'Muitos pedidos seguidos. Aguarde alguns minutos ou chame o garçom.' });
    const { estado, recusas } = aplicaCliente(S, dd, c); mudar(estado); const v = visao(S, c);
    return json(res, 200, { ver, ...(b ? { dif: dif(aplica(visao(b, c), dd), v) } : { estado: v }), ...(recusas.length ? { recusas } : {}) });
  }

  function arquivo(res, raiz, rel, cache) {
    const p = path.normalize(path.join(raiz, rel));
    if (!p.startsWith(path.normalize(raiz + path.sep))) { res.writeHead(403); return res.end(); }
    fs.readFile(p, (e, d) => {
      if (e) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Não encontrado'); }
      res.writeHead(200, { 'Content-Type': TIPOS[path.extname(p).toLowerCase()] || 'application/octet-stream', 'Cache-Control': cache || 'no-cache' }); res.end(d);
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
      if (licenca) {
        // só o próprio notebook pede ou confere o teste (JSON obrigatório: página de fora não consegue mandar)
        if (rota === '/api/teste') {
          if (!local(req)) return json(res, 403, { erro: 'notebook' });
          if (req.method === 'POST') { if (!/^application\/json/.test(req.headers['content-type'] || '')) return json(res, 415, { erro: 'tipo' }); return json(res, 200, await licenca.pedir(await corpo(req))); }
          if (u.searchParams.has('agora')) await licenca.confere();
          return json(res, 200, { ...licenca.resumo(), comecar: falta(), pronta: pronta ? pronta.nome : '', temCodigo: !!lojas && !pronta && falta() });
        }
        // código da loja: só antes de existir loja neste computador
        if (rota === '/api/codigo' && req.method === 'POST') {
          if (!local(req) || !lojas || pronta || !falta() || !/^application\/json/.test(req.headers['content-type'] || '')) return json(res, 403, { erro: 'Abra o programa de novo.' });
          const c = String((await corpo(req)).codigo || '').normalize('NFD').replace(/[^a-z0-9]/gi, '').toUpperCase(), l = Object.prototype.hasOwnProperty.call(lojas, c) ? lojas[c] : null;
          if (!l) return json(res, 200, { erro: 'Não achei esse código. Confira com a HR Smart.' });
          licenca.comCodigo(l.dias); pronta = l; fs.writeFileSync(path.join(pastaDados, 'loja-codigo.txt'), c); aoEscolher(l); return json(res, 200, { ok: true });
        }
        if (rota === '/api/comecar' && req.method === 'POST') {
          if (!local(req) || !licenca.permitido() || !falta()) return json(res, 403, { erro: 'Abra o programa de novo.' });
          if (!/^application\/json/.test(req.headers['content-type'] || '')) return json(res, 415, { erro: 'tipo' });
          const d = await corpo(req);
          if (pronta && d.exemplo) { ini = { nome: pronta.nome, pin: 'BARAO123', ramo: pronta.ramo, marca: pronta.marca, exemplo: 1 }; fs.writeFileSync(arqIni, JSON.stringify(ini)); return json(res, 200, { ok: true }); }
          const nome = pronta ? pronta.nome : String(d.nome || '').trim().replace(/\s+/g, ' ').slice(0, 60), pin = String(d.pin || '').trim().toUpperCase();
          const gar = String(d.garcom || '').trim().replace(/\s+/g, ' ').slice(0, 30), gpin = String(d.garcomPin || '');
          if (nome.length < 2) return json(res, 200, { erro: 'Escreva o nome da loja.' });
          if (!/^(?=.*[A-Z])(?=.*\d)[A-Z0-9]{8}$/.test(pin)) return json(res, 200, { erro: 'O PIN do dono precisa ter 8 caracteres, com letras e números.' });
          if (gar && !/^\d{4,6}$/.test(gpin)) return json(res, 200, { erro: 'O PIN do garçom precisa ter de 4 a 6 números.' });
          if (gar && gpin === pin) return json(res, 200, { erro: 'O PIN do garçom tem que ser diferente do PIN do dono.' });
          ini = { nome, pin, ramo: pronta ? pronta.ramo : /^[a-z]{3,20}$/.test(d.ramo || '') ? d.ramo : 'lanchonete', ...(pronta ? { marca: pronta.marca } : {}), ...(gar ? { garcom: { nome: gar, pin: gpin } } : {}) }; fs.writeFileSync(arqIni, JSON.stringify(ini));
          return json(res, 200, { ok: true });
        }
        // sai da noite de exemplo: guarda uma cópia e volta para a tela de criar os PINs. Só vale para a noite de exemplo, nunca para uma loja de verdade
        if (rota === '/api/de-verdade' && req.method === 'POST') {
          if (!local(req) || !S || !S.exemplo || !/^application\/json/.test(req.headers['content-type'] || '')) return json(res, 403, { erro: 'não é a noite de exemplo' });
          const c = path.join(pastaDados, 'copias'); fs.mkdirSync(c, { recursive: true }); fs.writeFileSync(path.join(c, 'noite-de-exemplo.json'), JSON.stringify(S));
          clearTimeout(gravarT); S = null; ini = null; ver++; historico.clear(); for (const f of [arq, arqIni]) fs.rmSync(f, { force: true });
          chave = crypto.randomBytes(16).toString('hex'); fs.writeFileSync(arqChave, chave); for (const x of conexoes) { try { x.res.end(); } catch (e) {} }   // celular da apresentação não entra na loja de verdade
          return json(res, 200, { ok: true });
        }
        if (!licenca.permitido() || falta() || (ini && !local(req))) {
          if (rota === '/icons/app-192.png') return arquivo(res, pastaApp, 'icons/app-192.png');
          if (rota.startsWith('/api/')) return json(res, 402, { erro: 'pausado' });
          const pg = local(req) ? fs.readFileSync(path.join(__dirname, 'liberar.html'), 'utf8') : '<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light dark"><title>Pedido Certo</title><body style="font:18px/1.5 system-ui;padding:40px 24px;text-align:center"><h1 style="font-size:24px">O sistema da loja não está aberto agora</h1><p>Chame alguém da loja para fazer o pedido.</p>';
          res.writeHead(200, { 'Content-Type': TIPOS['.html'], 'Cache-Control': 'no-store' }); return res.end(pg);
        }
      }
      // QR colado na mesa: guarda a mesa no celular do cliente e abre o cardápio (o QR antigo, com #, também passa por aqui)
      if (rota.startsWith('/m/')) {
        const cod = rota.slice(3).toUpperCase(), ok = !!S && S.mesas.some(m => m.codigo === cod);
        if (!ok && segura('m' + req.socket.remoteAddress, 40)) return json(res, 429, { erro: 'Espere alguns minutos e leia o QR de novo.' });
        if (ok && /^[A-Z0-9]{2,8}$/.test(cod)) res.setHeader('Set-Cookie', `pc_mesa=${cod}; Path=/; Max-Age=21600; HttpOnly; SameSite=Lax`);
        res.writeHead(302, { Location: '/#m/' + (ok ? cod : 'x'), 'Cache-Control': 'no-store' }); return res.end();
      }
      if (rota === '/' || rota === '/index.html') return paginaInicial(req, res);
      if (rota === '/api/estado' && req.method === 'GET') return json(res, 200, { ver, estado: daEquipe(req) ? local(req) ? S : semDono(S) : visao(S, quem(req)) });
      if (rota === '/api/cupom') { if (segura('c' + req.socket.remoteAddress, 15)) return json(res, 429, { erro: 'Aguarde um pouco' }); return json(res, 200, { cupom: S ? achaCupom(S, u.searchParams.get('c')) : null }); }
      if (rota === '/api/estado' && req.method === 'PUT') {
        const d = await corpo(req), eq = daEquipe(req);
        if (!eq) return doCliente(d, quem(req), req.socket.remoteAddress, res);
        if (!d || typeof d.estado !== 'object' || !d.estado) return json(res, 400, { erro: 'dados' });
        d.estado = tirarFotos(d.estado);
        if (!S) { mudar(d.estado); return json(res, 200, { ver, estado: S }); }
        let base = historico.get(Number(d.base));
        // Aparelho que ficou muito para trás (celular na gaveta, Wi-Fi fraco): antes a última ação dele era descartada.
        // Equipe: manda junto a base que tinha e a mudança entra por cima.
        if (!base && d.baseEstado && typeof d.baseEstado === 'object') base = tirarFotos(d.baseEstado);
        if (!base) return json(res, 409, { erro: 'versão antiga', ver, estado: local(req) ? S : semDono(S) });
        const junto = merge3(base, d.estado, S); mudar(local(req) ? junto : voltaDono(S, junto));
        return json(res, 200, { ver, estado: local(req) ? S : semDono(S) });
      }
      if (rota === '/api/eventos') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
        const c = { res, equipe: daEquipe(req), dono: local(req), ...quem(req) }; conexoes.add(c); enviarEvento(c);
        const vivo = setInterval(() => { try { res.write(': ok\n\n'); } catch (e) {} }, 20000);
        req.on('close', () => { clearInterval(vivo); conexoes.delete(c); });
        return;
      }
      // PIN no celular da equipe: o navegador só faz a conta segura (PBKDF2) em https; aqui o notebook faz
      if (rota === '/api/pin' && req.method === 'POST') {
        if (!daEquipe(req)) return json(res, 403, { erro: 'equipe' });
        const d = await corpo(req);
        if (!/^(\d{4,6}|[A-Z0-9]{8})$/.test(String(d.pin || ''))) return json(res, 400, { erro: 'pin' });
        const sal = d.sal ? Buffer.from(String(d.sal), 'base64') : crypto.randomBytes(16);
        const hash = crypto.pbkdf2Sync(String(d.pin), sal, 150000, 32, 'sha256');
        return json(res, 200, { sal: sal.toString('base64'), hash: hash.toString('base64') });
      }
      if (pronta && pronta.codigo) {   // programa da Store com código: o celular também instala com o nome e o ícone da loja
        const ic = rota.match(/^\/icons\/app-(180|192|512)\.png$/); if (ic) return arquivo(res, pastaApp, `lojas/${pronta.id}-${ic[1]}.png`);
        if (rota === '/manifest.json') { const m = JSON.parse(fs.readFileSync(path.join(pastaApp, 'manifest.json'), 'utf8')); m.name = pronta.nome; m.short_name = pronta.curto; m.icons = m.icons.filter(i => !/app-m-|maskable/.test(i.src)); delete m.screenshots; return json(res, 200, m); }
      }
      if (rota === '/marca.js') return arquivo(res, pastaDados, 'marca.js');
      if (rota.startsWith('/mimg/') && /^\/mimg\/[a-f0-9]{24}\.(jpg|png|webp|gif)$/.test(rota)) return arquivo(res, pastaFotos, rota.slice(6), 'public, max-age=31536000, immutable');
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
      restaurar(novo) { if (!novo || typeof novo !== 'object' || !novo.loja || !Array.isArray(novo.pedidos)) throw new Error('Este arquivo não é uma cópia do Pedido Certo'); mudar(tirarFotos(novo)); },
      // depois do treino: apaga pedidos, vendas e clientes de teste; cardápio, equipe, mesas, QR e ajustes continuam
      zerar() {
        if (!S) return; const n = { ...S, mesas: S.mesas.filter(m => !m.cmd).map(m => { const { couv, contaEm, ...r } = m; return { ...r, status: 'livre', abertaEm: 0, garcom: '', serv: true }; }) };
        for (const k of ['pedidos', 'chamados', 'pagamentos', 'vendas', 'registro', 'reservas', 'espera', 'fones', 'gContas', 'gFixas', 'gPags', 'gExtras']) if (Array.isArray(n[k])) n[k] = []; n.clientes = {}; for (const k of ['gRegras', 'gRet']) if (n[k]) n[k] = {}; if (n.rascunhos) n.rascunhos = {};
        mudar(n);
      },
      // programa de uma loja que já foi aberto sem a noite de exemplo: troca por ela (o main.js guarda a cópia antes)
      virarExemplo() { if (!pronta) return; clearTimeout(gravarT); S = null; ver++; historico.clear(); fs.rmSync(arq, { force: true }); ini = { nome: pronta.nome, pin: 'BARAO123', ramo: pronta.ramo, marca: pronta.marca, exemplo: 1 }; fs.writeFileSync(arqIni, JSON.stringify(ini)); },
      fechar() { clearTimeout(gravarT); if (S) gravarAgora(); servidor.close(); },
    }));
  });
}

module.exports = { iniciar, ipsDaRede };
