/* Pedir mudança à HR Smart com fotos e legendas, e teste grátis. Serve a qualquer sistema com login no Firebase da HR Smart.
   HRPedido.abrir({ bid, loja, sistema, nome, email, whatsapp, demo, escuro, grava(col, id, dados, junta) → Promise, token() → Promise, enviado(pedido, id) })
   grava precisa esperar a nuvem confirmar: a regra do banco confere o envio aberto antes de aceitar a foto. Fotos em /envios (`pedido`, `ordem`) + /partes; pedido em /hrsm_pedidos.
   HRPedido.teste(licenca, criadoEm) → { n, falta, ate, valor } ou null. HRPedido.avisaTeste(t, cfg) mostra o aviso flutuante do dia. */
(function () {
  var MAX = 6, AV = 'https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev/hr/pedido', P = null, C = null, foco = null;
  var TIPOS = [['funcao', 'Quero uma função nova'], ['naoGostou', 'Não gostei de algo'], ['desligar', 'Esconder o que não uso'], ['outro', 'Outra coisa']];
  var X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>', FT = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="4" width="17" height="16" rx="2.500"/><circle cx="9" cy="9.500" r="1.600"/><path d="M4 17l5-4.500 3.500 3L16 12l4.500 4.500"/></svg>';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }, q = function (s) { return document.querySelector('#hrpd ' + s); };
  var limpo = function () { return { tipo: 'funcao', texto: '', fotos: [] }; }, agora = function () { return new Date().toISOString(); };
  var novo = function () { var a = crypto.getRandomValues(new Uint8Array(16)); return Array.prototype.map.call(a, function (b) { return b.toString(16).padStart(2, '0'); }).join(''); };
  function reduz(arq) { return new Promise(function (ok, no) { var u = URL.createObjectURL(arq), m = new Image(); m.onerror = function () { URL.revokeObjectURL(u); no(new Error('foto')); }; m.onload = function () { URL.revokeObjectURL(u); var k = Math.min(1, 1400 / Math.max(m.width, m.height)), c = document.createElement('canvas'), z = .84; c.width = Math.round(m.width * k); c.height = Math.round(m.height * k); c.getContext('2d').drawImage(m, 0, 0, c.width, c.height); var r = c.toDataURL('image/jpeg', z); while (r.length > 600000 && z > .4) r = c.toDataURL('image/jpeg', z -= .1); ok(r); }; m.src = u; }); }
  function marcada(f) { return f.x == null ? Promise.resolve(f.img) : new Promise(function (ok, no) { var m = new Image(); m.onerror = no; m.onload = function () { var c = document.createElement('canvas'), g = c.getContext('2d'), w, r; c.width = m.naturalWidth; c.height = m.naturalHeight; r = Math.min(c.width, c.height) * .085; w = Math.max(5, r * .13); g.drawImage(m, 0, 0); g.beginPath(); g.arc(f.x * c.width, f.y * c.height, r, 0, 7); g.lineWidth = w * 2; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = w; g.strokeStyle = '#e0261b'; g.stroke(); ok(c.toDataURL('image/jpeg', .8)); }; m.src = f.img; }); }
  function corpo() {
    return '<fieldset><legend>Sobre o quê?</legend><div class="hrpd-t">' + TIPOS.map(function (t) { return '<label><input type="radio" name="hrpdT" value="' + t[0] + '"' + (P.tipo === t[0] ? ' checked' : '') + '><span>' + t[1] + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<label class="l">Conte o que você quer<textarea data-tx rows="3" maxlength="600" placeholder="Ex.: queria um botão para isso na tela inicial">' + esc(P.texto) + '</textarea></label>' +
      P.fotos.map(function (f, i) { return '<figure class="hrpd-f"><div class="hrpd-i" data-mk="' + i + '"><img src="' + f.img + '" alt="Foto ' + (i + 1) + '">' + (f.x != null ? '<i style="left:' + f.x * 100 + '%;top:' + f.y * 100 + '%"></i>' : '') + '<em>' + (i + 1) + '</em></div><button type="button" class="x" data-tira="' + i + '" aria-label="Tirar a foto ' + (i + 1) + '">' + X + '</button><label class="l">O que mudar nesta foto<textarea data-lg="' + i + '" rows="2" maxlength="180" placeholder="Ex.: esse botão podia ser maior">' + esc(f.leg) + '</textarea></label></figure>'; }).join('') +
      (P.fotos.length ? '<p>Toque na foto para circular o lugar exato.</p>' : '') + (P.fotos.length < MAX ? '<label class="bt hrpd-a">' + FT + (P.fotos.length ? 'Mais fotos' : 'Pôr fotos ou prints') + '<input type="file" accept="image/*" multiple></label>' : '') + '<div class="e" role="alert" hidden></div><p>Se aparecer nome ou telefone de cliente, cubra antes. As fotos são apagadas quando o pedido é atendido.</p>';
  }
  function pinta() { var c = q('.hrpd-c'), y = c.scrollTop, f; c.innerHTML = corpo(); c.scrollTop = y; if (foco != null) { f = q('[data-lg="' + foco + '"]'); foco = null; if (f) { f.focus({ preventScroll: true }); f.closest('figure').scrollIntoView({ block: 'nearest' }); } } }
  function erro(t) { var e = q('.e'); if (!e) return; e.textContent = t; e.hidden = false; e.scrollIntoView({ block: 'nearest' }); }
  function fecha() { var d = document.getElementById('hrpd'); if (!d) return; d.classList.remove('on'); setTimeout(function () { d.remove(); }, 220); document.removeEventListener('keydown', tecla, true); if (C && C.volta && C.volta.isConnected) C.volta.focus({ preventScroll: true }); }
  function tecla(e) { if (e.key === 'Escape') { e.stopPropagation(); fecha(); } }
  function abrir(cfg) {
    C = cfg; C.volta = document.activeElement; P = P || limpo(); if (cfg.texto && !P.texto) { P.texto = cfg.texto; P.tipo = 'outro'; } var a = document.getElementById('hrpd'); if (a) a.remove();
    var d = document.createElement('div'); d.id = 'hrpd'; if (cfg.escuro) d.className = 'escuro'; d.innerHTML = '<div class="hrpd" role="dialog" aria-modal="true" aria-label="Pedir mudança" tabindex="-1"><header><h2>Pedir mudança</h2><button type="button" class="x" data-fx aria-label="Fechar">' + X + '</button></header><div class="hrpd-c"></div><footer><button type="button" class="bt pri" data-vai>Mandar para a HR Smart</button></footer></div>';
    document.body.append(d); pinta(); void d.offsetWidth; d.classList.add('on'); q('.hrpd').focus({ preventScroll: true }); document.addEventListener('keydown', tecla, true);
    d.addEventListener('input', function (e) { var t = e.target; if (t.dataset.lg) P.fotos[+t.dataset.lg].leg = t.value; else if (t.dataset.tx != null) P.texto = t.value; else if (t.name === 'hrpdT') P.tipo = t.value; var r = q('.e'); if (r) r.hidden = true; });
    d.addEventListener('change', function (e) { if (e.target.type !== 'file') return; var l = Array.prototype.slice.call(e.target.files, 0, MAX - P.fotos.length), n = P.fotos.length, ruim = 0; l.reduce(function (p, a) { return p.then(function () { return reduz(a).then(function (i) { P.fotos.push({ img: i, leg: '', x: null, y: null }); }, function () { ruim++; }); }); }, Promise.resolve()).then(function () { if (P.fotos.length > n) foco = n; if (document.getElementById('hrpd')) { pinta(); if (ruim) erro('Uma foto não abriu. Tente outra.'); } }); });
    d.addEventListener('click', function (e) {
      if (e.target === d || e.target.closest('[data-fx]')) return fecha(); var t = e.target.closest('[data-tira]'), m = e.target.closest('[data-mk]');
      if (t) { P.fotos.splice(+t.dataset.tira, 1); return pinta(); }
      if (m) { var f = P.fotos[+m.dataset.mk], r = m.querySelector('img').getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; if (f.x != null && Math.hypot((f.x - x) * r.width, (f.y - y) * r.height) < 34) f.x = f.y = null; else { f.x = x; f.y = y; } return pinta(); }
      if (e.target.closest('[data-vai]')) envia(e.target.closest('[data-vai]'));
    });
  }
  // cada passo espera o anterior
  async function manda(cfg, p, anda) {
    if (!cfg.demo && !navigator.onLine) throw new Error('net');
    var id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), i, f, d, e;
    for (i = 0; i < p.fotos.length; i++) {
      f = p.fotos[i]; if (anda) anda('Mandando foto ' + (i + 1) + ' de ' + p.fotos.length + '…'); d = (await marcada(f)).split(',')[1]; e = novo(); if (cfg.demo) continue;
      await cfg.grava('/envios', e, { bid: cfg.bid, empresa: cfg.loja || '', nome: 'foto-' + (i + 1) + '.jpg', tipo: 'image/jpeg', tamanho: Math.round(d.length * .75), desc: f.leg.trim().slice(0, 180), partes: 1, status: 'enviando', por: cfg.email || '', porNome: cfg.nome || '', criadoEm: agora(), pedido: id, ordem: i }, false);
      await cfg.grava('/envios/' + e + '/partes', '0', { d: d }, false); await cfg.grava('/envios', e, { status: 'ok' }, true);
    }
    if (anda) anda('Mandando…');
    var ped = { bid: cfg.bid, loja: cfg.loja || '', sistema: cfg.sistema, tipo: p.tipo, texto: p.texto.slice(0, 600), nome: cfg.nome || '', email: (cfg.email || '').toLowerCase(), whatsapp: cfg.whatsapp || '', status: 'novo', em: agora() };
    await cfg.grava('/hrsm_pedidos', id, ped, false);
    if (!cfg.demo) cfg.token().then(function (t) { return fetch(AV, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: id, idToken: t }) }); }).catch(function () { });
    if (cfg.enviado) cfg.enviado(ped, id); return id;
  }
  async function envia(b) {
    var leg = P.fotos.map(function (f, i) { return f.leg.trim() && 'Foto ' + (i + 1) + ': ' + f.leg.trim(); }).filter(Boolean).join('\n'), tx = P.texto.trim() || leg, t = b.textContent; if (tx.length < 3) return erro('Escreva o que você quer mudar.');
    b.disabled = true; try { await manda(C, { tipo: P.tipo, texto: tx, fotos: P.fotos }, function (x) { b.textContent = x; }); P = null; fecha(); if (window.HRAviso) HRAviso.mostra({ id: 'foi', tipo: 'ok', titulo: 'Pedido recebido', texto: C.demo ? 'Na demonstração a resposta chega em alguns segundos, para você ver como fica.' : 'A HR Smart já foi avisada. Quando ficar pronto, o aviso aparece aqui.' }); }
    catch (x) { console.error(x); b.disabled = false; b.textContent = t; erro(x.message === 'net' ? 'Sem internet. Seu pedido continua aqui: mande quando voltar.' : 'Não consegui mandar. Tente de novo.'); }
  }
  // ---------- teste grátis ----------
  var dia = function (s) { s = String(s); if (s.length > 10) { var x = new Date(s); return new Date(x.getFullYear(), x.getMonth(), x.getDate()); } var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }, ymd = function (d) { return d.toLocaleDateString('sv'); };
  function teste(l, criado) { if (!l || l.plano !== 'teste') return null; var de = l.testeDe || criado; if (!de) return null; var n = +l.testeDias || 7, h = new Date(); h.setHours(0, 0, 0, 0); var f = n - Math.max(0, Math.round((h - dia(de)) / 864e5)), ate = dia(de); ate.setDate(ate.getDate() + n - 1); return { n: n, falta: f, ate: ymd(ate), valor: +l.valorMes || 0 }; }
  function avisaTeste(t, cfg) { // um aviso por dia, para o dono
    if (!t || t.falta < 1 || !window.HRAviso) return; var k = 'hr_teste_' + cfg.bid, h = ymd(new Date()), quer = localStorage.getItem(k + '_quer'); if (localStorage.getItem(k) === h) return; localStorage.setItem(k, h); if (quer && t.falta > 1) return;
    var v = t.valor ? ' Depois, R$ ' + t.valor.toFixed(2).replace('.', ',') + ' por mês.' : '';
    HRAviso.mostra({ id: k, tipo: t.falta <= 2 ? 'alerta' : 'info', titulo: t.falta === 1 ? 'Hoje é o último dia do seu teste' : 'Faltam ' + t.falta + ' dias de teste grátis', texto: 'Use à vontade até ' + t.ate.split('-').reverse().slice(0, 2).join('/') + '.' + v, tempo: 0, acoes: [quer ? { t: 'Entendi', pri: 1 } : { t: 'Quero continuar', pri: 1, faz: function () { manda(cfg, { tipo: 'outro', texto: 'Quero continuar com o sistema depois do teste grátis.', fotos: [] }).then(function () { localStorage.setItem(k + '_quer', '1'); HRAviso.mostra({ tipo: 'ok', titulo: 'Que bom!', texto: 'A HR Smart vai falar com você para combinar.' }); }, function () { HRAviso.mostra({ tipo: 'alerta', titulo: 'Não consegui avisar', texto: 'Confira a internet e tente em Pedir à HR Smart.' }); }); } }, { t: 'Pedir mudança', faz: function () { abrir(cfg); } }] });
  }
  // aviso de "atendemos" e "estamos fazendo": o sistema passa a lista de pedidos da loja
  function atendeu(x, ver, visto) { HRAviso.mostra({ id: x.id, tipo: 'ok', titulo: String(x.respostaTitulo || 'Atendemos seu pedido').replace(/\s*\p{Extended_Pictographic}\uFE0F?/gu, ''), texto: x.resposta || '', cita: x.texto, tempo: 0, aoFechar: visto, acoes: (ver ? [{ t: 'Ver agora', pri: 1, faz: ver }] : []).concat({ t: 'Entendi', pri: !ver }) }); }
  function fazendo(l, bid) { var k = 'hr_fazendo_' + bid, v = []; try { v = JSON.parse(localStorage.getItem(k)) || []; } catch (e) { } l.forEach(function (x) { if (x.status !== 'novo' || !x.fazendo || v.indexOf(x.id) >= 0) return; v.push(x.id); HRAviso.mostra({ id: x.id + '_f', tipo: 'info', titulo: 'Estamos fazendo o que você pediu', cita: x.texto, tempo: 8000 }); }); localStorage.setItem(k, JSON.stringify(v.slice(-50))); }
  window.HRPedido = { abrir: abrir, aberto: function () { return !!document.getElementById('hrpd'); }, teste: teste, avisaTeste: avisaTeste, atendeu: atendeu, fazendo: fazendo };
})();
