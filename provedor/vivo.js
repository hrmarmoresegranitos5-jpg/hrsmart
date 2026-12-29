/* Ao vivo: a rede inteira numa tela (celular, notebook ou TV da sala), com a luz correndo na fibra.
   "Simular fibra rompida" mostra o sistema achando o ponto, avisando os clientes e chamando o técnico mais perto.
   O movimento é simulado; o que acontece (queda, chamado, aviso) entra de verdade nos dados da demonstração. */
(function () {
  'use strict';
  const { P, S, LD, G, I, B, U, D, L, x, R, pl, fecha, render, diz, ir, cli, plano, nm, hj, primeiro, quem, emQueda, noMapa, $ } = window.PROV, A = window.PROV.A, E = window.EXTRA;
  const caiu = c => c.s30 != null && c.s30 - c.sinal >= 2.5, cx = id => B.caixas.find(k => k.id === id), N = n => 'Caixa ' + String(n).padStart(2, '0'), SEDE = { x: 172, y: 108 }, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  LD.unshift(['aovivo', 'Ao vivo', G.vivo]); P.aovivo = () => { setTimeout(() => ir('v')); return ''; };
  const rompida = () => B.quedas.find(q => !q.fim && q.rompe), ini = E.inicio, capa = `<button class="vivob" data-a="ir" data-v="v"><canvas aria-hidden="true"></canvas><span><b>Ao vivo</b><small>A sua rede inteira numa tela</small></span>${I(G.seta)}</button>`;
  E.inicio = () => ini() + capa + `<button class="b" data-a="resumo" style="width:100%;margin:0 0 12px">${I(G.hist)}Resumo do dia</button>`; E.capa = () => `<div style="width:min(100%,640px);margin-top:10px">${capa}</div>`;

  // ---------- desenho da rede ----------
  let ev = null, raf = 0, cena = null;
  function monta() {
    const tr = (L.troncos || noMapa().map((_, i) => [i + 1])).map(t => t.map(N).map(cx).filter(Boolean)).filter(t => t.length), seg = [];
    tr.forEach(t => t.forEach((k, i) => { const a = i ? t[i - 1] : { ...SEDE, sede: 1 }, m = { x: (a.x + k.x) / 2 + (k.y - a.y) * .13, y: (a.y + k.y) / 2 - (k.x - a.x) * .13 }; seg.push({ a, b: k, m, p: Math.random(), d: Math.hypot(a.x - k.x, a.y - k.y) }); }));
    const casas = []; noMapa().forEach(k => B.clientes.filter(c => c.cx === k.id && c.st !== 'cancelado').forEach((c, i) => { const g = i * 2.4 + k.x, r = 11 + (i * 7 % 13); casas.push({ c, k, x: k.x + Math.cos(g) * r * 1.15, y: k.y + Math.sin(g) * r * .95, f: Math.random() * 6 }); }));
    const tec = B.tecs.slice(0, 2).map((t, i) => { const o = B.os.find(o => o.tec === t && o.st !== 'feito'), p = o ? E.lugar(o) : { x: SEDE.x + (i ? -14 : 14), y: SEDE.y + 16 }; return { n: t, x: p.x + 5, y: p.y - 16, tx: p.x + 5, ty: p.y - 16, v: 0 }; });
    return { seg, casas, tec, z: 1, cxx: 170, cy: 102, faisca: [] };
  }
  const bz = (s, t) => { const u = 1 - t; return { x: u * u * s.a.x + 2 * u * t * s.m.x + t * t * s.b.x, y: u * u * s.a.y + 2 * u * t * s.m.y + t * t * s.b.y }; };
  const fora = () => { const q = rompida(); return new Set(ev ? ev.cxs : q ? q.cxs : B.caixas.filter(k => B.quedas.some(q => !q.fim && q.bairro === k.bairro)).map(k => k.id)); };
  function desenha(cv, t, mini) {
    const w = cv.clientWidth, h = cv.clientHeight, dp = Math.min(2, devicePixelRatio || 1); if (!w) return; if (cv.width !== Math.round(w * dp) || cv.height !== Math.round(h * dp)) { cv.width = Math.round(w * dp); cv.height = Math.round(h * dp); }
    const g = cv.getContext('2d'), s = cena, off = fora(), foco = !mini && (ev || rompida()) ? s.seg.find(q => q.b.id === [...off][0]) : null, alvo = foco && (!ev || ev.t > 1.4) ? { ...foco.m, z: 1.75 } : { x: 170, y: 102, z: 1 }, k = calmo ? 1 : .045;
    if (!mini) { s.z += (alvo.z - s.z) * k; s.cxx += (alvo.x - s.cxx) * k; s.cy += (alvo.y - s.cy) * k; }
    const cob = mini ? Math.max(w / 300, h / 180) : Math.min(w / 340, h / 205) * .97, z = cob * (mini ? 1 : s.z), dx = mini || calmo ? 0 : Math.sin(t * .22) * 3, ox = w / 2 - (mini ? 170 : s.cxx) * z + dx, oy = h / 2 - (mini ? 102 : s.cy) * z;
    g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(dp * z, 0, 0, dp * z, dp * ox, dp * oy); g.lineCap = 'round';
    // ruas
    g.lineWidth = .55; L.bairros.forEach((b, bi) => { const l = noMapa().filter(q => q.bairro === b); if (!l.length) return; g.save(); g.translate(l.reduce((a, q) => a + q.x, 0) / l.length, l.reduce((a, q) => a + q.y, 0) / l.length); g.rotate((bi * 23 - 14) * Math.PI / 180); g.strokeStyle = 'rgba(150,215,150,.13)'; g.beginPath(); for (let i = -3; i < 4; i++) { g.moveTo(-86, i * 19); g.lineTo(86, i * 19); g.moveTo(i * 25, -64); g.lineTo(i * 25, 64); } g.stroke(); g.restore(); });
    // ligação da caixa até a casa
    g.lineWidth = .35; for (const c of s.casas) { g.strokeStyle = off.has(c.k.id) ? 'rgba(255,110,95,.2)' : 'rgba(120,230,110,.2)'; g.beginPath(); g.moveTo(c.k.x, c.k.y); g.lineTo(c.x, c.y); g.stroke(); }
    // fibra e luz
    for (const q of s.seg) { const m = off.has(q.b.id); g.strokeStyle = m ? 'rgba(255,95,80,.65)' : 'rgba(110,235,95,.55)'; g.lineWidth = 1.5; if (m) g.setLineDash([3, 3.5]); g.beginPath(); g.moveTo(q.a.x, q.a.y); g.quadraticCurveTo(q.m.x, q.m.y, q.b.x, q.b.y); g.stroke(); g.setLineDash([]); if (m) continue;
      for (let i = 0; i < 3; i++) { const v = calmo ? (i + .5) / 3 : (q.p + t * 34 / q.d + i / 3) % 1; for (let j = 0; j < 6; j++) { const p = bz(q, Math.max(0, v - j * .018)); g.fillStyle = `rgba(215,255,200,${.95 - j * .16})`; g.beginPath(); g.arc(p.x, p.y, 1.7 - j * .2, 0, 7); g.fill(); } } }
    // casas
    for (const c of s.casas) { const m = off.has(c.k.id), sus = c.c.st === 'suspenso', q = c.c.st === 'ativo' && caiu(c.c); g.fillStyle = m ? '#ff6b5c' : sus ? '#7d857b' : q ? '#ffc24d' : '#8df06c'; g.globalAlpha = calmo ? 1 : m ? .5 + .5 * Math.sin(t * 7 + c.f) ** 2 : .72 + .28 * Math.sin(t * 1.6 + c.f); g.beginPath(); g.arc(c.x, c.y, 1.75, 0, 7); g.fill(); } g.globalAlpha = 1;
    if (!mini) E.marca?.(g, s.casas, t);
    // caixas e central
    for (const q of noMapa()) { const m = off.has(q.id); g.fillStyle = m ? '#d8372a' : '#1f8a12'; g.strokeStyle = m ? '#ffb3a9' : '#c9ffb8'; g.lineWidth = 1; g.beginPath(); g.arc(q.x, q.y, 6.6, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = '800 6.5px Archivo'; g.textAlign = 'center'; g.fillText(q.id.slice(-2).replace(/^0/, ''), q.x, q.y + 2.3); }
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(SEDE.x - 9, SEDE.y - 7, 18, 14, 4); g.fill(); g.fillStyle = '#123f0b'; g.font = '800 5px Archivo'; g.fillText('Sede', SEDE.x, SEDE.y + 1.8);
    if (mini) return;
    if (s.z < 1.3) { g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '700 7.5px Archivo'; L.bairros.forEach(b => { const l = noMapa().filter(q => q.bairro === b); if (l.length) g.fillText(b, l.reduce((a, q) => a + q.x, 0) / l.length, Math.max(9, Math.min(...l.map(q => q.y)) - 22 < 9 ? Math.max(...l.map(q => q.y)) + 33 : Math.min(...l.map(q => q.y)) - 22)); }); }
    // ponto do rompimento
    if (foco && (!ev || ev.t > 3)) { const p = bz(foco, .5), a = calmo ? .5 : t % 1.2 / 1.2; g.strokeStyle = `rgba(255,120,100,${1 - a})`; g.lineWidth = 1.2; g.beginPath(); g.arc(p.x, p.y, 4 + a * 15, 0, 7); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x - 3, p.y - 3); g.lineTo(p.x + 3, p.y + 3); g.moveTo(p.x + 3, p.y - 3); g.lineTo(p.x - 3, p.y + 3); g.stroke(); }
    // técnicos
    for (const c of s.tec) { c.x += (c.tx - c.x) * (calmo ? 1 : .018); c.y += (c.ty - c.y) * (calmo ? 1 : .018); const la = g.measureText(c.n); g.font = '750 5.6px Archivo'; const lw = Math.max(16, la.width * .82 + 8); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(c.x - lw / 2, c.y - 5, lw, 10, 5); g.fill(); g.fillStyle = '#10240c'; g.fillText(c.n, c.x, c.y + 2); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(c.x - 2, c.y + 4.8); g.lineTo(c.x + 2, c.y + 4.8); g.lineTo(c.x, c.y + 8); g.fill(); }
  }

  // ---------- tela ----------
  const online = () => { const o = fora(); return B.clientes.filter(c => c.st === 'ativo' && !o.has(c.cx)).length; };
  E.vivo = () => { cena = monta(); const q = rompida(); return `<div class="vv ${q ? 'mal' : ''}" id="vv" data-q="${q ? q.ini : 0}"><header><img src="${L.logo}" alt=""><b>${x(L.nome)}</b><i class="ld">Ao vivo</i><span id="vh"></span><button data-a="sala" aria-label="Ligar outros aparelhos">${I(G.cel)}</button><button data-a="telacheia" aria-label="Tela cheia">${I(G.tv)}</button><button data-a="saivivo" aria-label="Fechar">${I(G.xis)}</button></header><canvas id="vc" role="img" aria-label="Mapa da rede com as caixas, as casas e os técnicos"></canvas>
    <section class="vk"><div><small>Com internet agora</small><strong id="vo">${online()}</strong></div><div><small>Passando na rede</small><strong id="vt">0</strong><canvas id="vg" aria-hidden="true"></canvas></div><div><small>Técnicos na rua</small><strong>${B.tecs.length}</strong></div></section>
    <section class="vf"><div id="vx">${q ? passosFeitos(q) : `<h2>Acontecendo</h2><div id="vl"></div>`}</div><div class="vb" id="vb">${botoes(q)}</div><p>Movimento simulado, com dados de exemplo.<br>Nome em branco no mapa é um celular de verdade ligado agora.</p></section></div>`; };
  const botoes = q => q ? `<button class="b g p" data-a="emenda">${I(G.ok)}Fibra emendada</button><div class="g2" style="margin-top:8px"><button class="b" data-a="vercli">Ver no cliente</button><button class="b" data-a="vertec">Ver no técnico</button></div>` : `<button class="b g p" data-a="rompe">${I(G.al)}Simular fibra rompida</button>`;
  E.vivoEstado = () => ({ off: ev && ev.t < 1.4 ? new Set() : fora(), rompe: !!(ev ? ev.t > 3 : rompida()) });   // o satélite desenha a mesma rede
  const PS = q => [[0, 'Caíram ' + q.n + ' clientes no mesmo segundo', 'Ninguém ligou ainda'], [1.5, `A luz chega na ${q.de} e não chega na ${q.ate}`, 'O sistema comparou caixa por caixa'], [3.1, 'Fibra rompida entre as duas', 'O ponto já está no mapa'], [4.7, q.n + ' clientes avisados', 'Com a previsão de volta, no aplicativo'], [6.3, `${q.tec} é quem está mais perto`, 'Já recebeu o lugar no celular']];
  const li = (p, i, u) => `<div class="vp ${i === u ? 'novo' : ''}"><i>${I(i === 0 ? G.al : G.ok)}</i><span><b>${x(p[1])}</b><small>${x(p[2])}</small></span></div>`, passosFeitos = q => `<h2>Fibra rompida</h2>${PS(q).map((p, i) => li(p, i, -1)).join('')}`;
  function rompe() {
    if (ev || rompida()) return; const t = (L.troncos || []).map(t => t.map(N).filter(cx)).filter(t => t.length > 1).pop(); if (!t) return diz('Sem caixas em sequência', 'Volte aos dados de exemplo em Ajustes.', 'alerta');
    const cxs = t.slice(1), n = B.clientes.filter(c => c.st === 'ativo' && cxs.includes(c.cx)).length, s = cena.seg.find(q => q.b.id === cxs[0]), tec = [...cena.tec].sort((a, b) => Math.hypot(a.x - s.m.x, a.y - s.m.y) - Math.hypot(b.x - s.m.x, b.y - s.m.y))[0];
    ev = { cxs, n, de: t[0], ate: cxs[0], tec: tec.n, t0: performance.now(), t: 0, i: -1, s, tecO: tec, bairro: cx(cxs[0]).bairro }; $('#vv').classList.add('mal'); $('#vx').innerHTML = '<h2>Fibra rompida</h2>'; $('#vb').innerHTML = ''; if (innerWidth < 900) $('#vx').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function grava(e, i) { if (i === 3) { const h = new Date(Date.now() + 2 * 36e5), prev = h.getHours() >= 22 ? 'amanhã cedo' : String(h.getHours()).padStart(2, '0') + ':00'; B.quedas.unshift({ rompe: 1, bairro: e.bairro, cxs: e.cxs, ini: Date.now(), prev, n: e.n, de: e.de, ate: e.ate, tec: e.tec }); D.salvar(); } if (i === 4) { B.os.unshift({ id: B.prox++, tipo: 'Fibra rompida', rompe: 1, cxs: [e.ate], nome: `Entre a ${e.de} e a ${e.ate}`, tel: '', bairro: e.bairro, rua: 'No poste entre as duas caixas', tec: e.tec, dia: hj(), hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), st: 'agendado', nota: e.n + ' clientes sem internet' }); D.salvar(); e.tecO.tx = e.s.m.x + 12; e.tecO.ty = e.s.m.y - 10; } }
  function anda(e, tudo) { const ps = PS(e); while (e.i < 4 && (tudo || e.t >= ps[e.i + 1][0])) { e.i++; grava(e, e.i); const v = $('#vx'); if (v) { v.insertAdjacentHTML('beforeend', li(ps[e.i], e.i, e.i)); v.lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } } if (e.i === 4 && (tudo || e.t > 7.4)) { ev = null; const b = $('#vb'); if (b) { $('#vx').insertAdjacentHTML('beforeend', '<div class="vz2"><strong>8 segundos</strong><span>do rompimento até o técnico saber onde ir</span></div>'); b.innerHTML = botoes(1); b.scrollIntoView({ block: 'end', behavior: 'smooth' }); } } }
  S.rompe = rompe; E.vivoMudou = () => { const q = rompida(), k = q ? q.ini : 0; if (ev || !$('#vv')) return; if (k !== +$('#vv').dataset.q) render(1); };
  S.emenda = () => { const q = rompida(); if (!q) return; const o = B.os.find(o => o.rompe && o.st !== 'feito'); q.fim = Date.now(); if (o) Object.assign(o, { st: 'feito', fim: Date.now(), sinal: -19.6 }); D.salvar(); $('#vv').classList.remove('mal'); $('#vx').innerHTML = `<div class="vz2 ok"><strong>${q.n} de volta</strong><span>Todos já receberam o aviso de que a internet voltou</span></div><h2>Acontecendo</h2><div id="vl"></div>`; $('#vb').innerHTML = botoes(null); fila = []; };
  S.vercli = () => ir('c'); S.vertec = () => { const o = B.os.find(o => o.rompe && o.st !== 'feito'); if (o) U.tec = o.tec; ir(o ? 't/' + o.id : 't'); }; S.saivivo = () => { if (document.fullscreenElement) document.exitFullscreen(); ir('p/inicio'); };
  S.telacheia = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => { }); };

  // ---------- o que vai acontecendo (dos próprios dados) ----------
  let fila = [], ult = 0, tr = [];
  function novo() { if (!fila.length) { const p = B.faturas.filter(f => f.pago && f.forma === 'Pix').sort((a, b) => b.pago - a.pago).slice(0, 9).map(f => [G.din, `Pix de ${R(f.valor)}`, cli(f.c)?.nome]), a = B.conv.filter(c => c.st === 'ok').map(c => [G.fala, `Atendente resolveu: ${c.tema.toLowerCase()}`, cli(c.c)?.nome]), o = B.os.filter(o => o.st === 'feito').map(o => [G.os, `${o.tec || 'Técnico'} terminou uma visita`, o.tipo]); fila = [...p, ...a, ...o].map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]); } return fila.pop(); }
  function quadro(ms) {
    const v = $('#vc'); raf = 0; if (!v) { const m = document.querySelectorAll('.vivob canvas'); if (!m.length || document.hidden) return; if (!cena) cena = monta(); m.forEach(c => desenha(c, ms / 1000, 1)); if (!calmo) raf = requestAnimationFrame(quadro); return; }
    const t = ms / 1000; if (ev) { ev.t = (performance.now() - ev.t0) / 1000; anda(ev); }
    desenha(v, t); const on = online(), o = $('#vo'), at = +o.textContent; if (at !== on) o.textContent = at + Math.sign(on - at) * Math.max(1, Math.round(Math.abs(on - at) / 9));
    if (t - ult > 1.1) { ult = t; const m = on * (3.1 + Math.sin(t * .4) * .35 + Math.random() * .4); tr.push(m); tr = tr.slice(-40); $('#vt').textContent = m >= 1000 ? (m / 1000).toFixed(2).replace('.', ',') + ' giga' : Math.round(m) + ' mega'; const c = $('#vg'), w = c.width = c.clientWidth * 2, h = c.height = c.clientHeight * 2, g = c.getContext('2d'), mx = Math.max(...tr) * 1.25; g.strokeStyle = '#8df06c'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); tr.forEach((q, i) => g.lineTo(w - (tr.length - 1 - i) * w / 39, h - 4 - q / mx * (h - 10))); g.stroke(); $('#vh').textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); const l = $('#vl'); if (l && !ev && !window.AOVIVO?.tem() && (!l.children.length || Math.random() < .45)) { const n = novo(); if (n) l.insertAdjacentHTML('afterbegin', `<div class="vp novo"><i>${I(n[0])}</i><span><b>${x(n[1])}</b><small>${x(n[2] || '')}</small></span></div>`); while (l.children.length > 5) l.lastElementChild.remove(); } }
    raf = requestAnimationFrame(quadro);
  }
  E.depois = t => { const sg = $('.sg'), on = sg?.querySelector('.on'); if (on && on.offsetLeft + on.offsetWidth > sg.clientWidth) sg.scrollLeft = on.offsetLeft - 20; if (t !== 'v') { if (ev) anda(ev, 1); cena = null; } document.documentElement.classList.toggle('vvh', t === 'v'); if (!raf) raf = requestAnimationFrame(quadro); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) raf = requestAnimationFrame(quadro); });

  const tour = E.tour; E.tour = v => { const a = tour(v); return [{ t: 'A sua rede ao vivo', x: 'A luz correndo na fibra, casa por casa. Se romper, o mapa mostra onde.', alvo: '#vb', antes: v('v') }, ...a.slice(0, 4), { t: 'Raio-X da internet', x: 'Um toque diz se o problema é na rua, na caixa ou no Wi-Fi.', alvo: '#laudo', antes: () => { v('p/clientes')(); const c = B.clientes.find(c => c.ch90 >= 3 && c.st === 'ativo') || B.clientes[0]; S.raiox({ id: c.id }); } }, { t: 'Vender na rua', x: 'Toque na casa e saiba na hora se dá para instalar.', alvo: '#rua', antes: v('p/vender') }, ...a.slice(4)]; };
  render(1);
})();
