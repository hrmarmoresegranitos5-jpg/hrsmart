/* Aberturas com o tema da loja (pedido do Hangel, 27/12): barbearia, atelie, marmoraria, unhas, olhar. Tudo desenhado na hora em canvas, sem imagem para baixar.
   viva.js chama HRTemas[tema].monta(p) e depois quadro(g, e) a cada quadro. e = tempo já dividido pela velocidade; a logo chega em BATE (620). Unidade: px de tela (o canvas já vem na escala).
   p = { x, y, r (raio da logo), W, H, luz (cor da marca), claro (fundo claro), base (fim do nome) } */
(function () {
  var TAU = 6.2832, BATE = 620, L = function (a, b, u) { return a + (b - a) * u; }, U = function (e, de, ate) { return Math.max(0, Math.min(1, (e - de) / (ate - de))); }, solta = function (u) { return 1 - Math.pow(1 - u, 3); }, vai = function (u) { return u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }, R = Math.random;
  function estrela(g, x, y, s, al, cor) { if (al <= .02) return; g.save(); g.translate(x, y); g.globalAlpha = al; g.fillStyle = cor; g.beginPath(); for (var i = 0; i < 8; i++) { var a = i * TAU / 8, q = i % 2 ? s * .16 : s; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); g.restore(); }
  function anel(g, p, r, w, a0, a1) { g.beginPath(); g.arc(p.x, p.y, r, a0, a1); g.lineWidth = w; g.stroke(); }

  // ---------- barbearia: a navalha corta a tela e revela a logo; em volta gira o poste; a tesoura dá duas tesouradas ----------
  function navalha(g, x, y, ang, k) {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(k, k);
    var m = g.createLinearGradient(0, -20, 0, 22); m.addColorStop(0, '#6f757c'); m.addColorStop(.3, '#c9ced3'); m.addColorStop(.62, '#fdfefe'); m.addColorStop(.75, '#a9b0b6'); m.addColorStop(1, '#ffffff');
    g.fillStyle = m; g.beginPath(); g.moveTo(-6, -15); g.lineTo(112, -17); g.quadraticCurveTo(128, -16, 126, 0); g.quadraticCurveTo(125, 19, 112, 20); g.lineTo(10, 20); g.quadraticCurveTo(0, 18, -4, 4); g.lineTo(-34, 1); g.lineTo(-34, -9); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(40,46,52,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(6, -6); g.lineTo(118, -7); g.stroke();
    var c = g.createLinearGradient(0, -13, 0, 13); c.addColorStop(0, '#5a3a24'); c.addColorStop(.35, '#8d5f3b'); c.addColorStop(1, '#2c1a0f'); g.save(); g.translate(-30, -4); g.rotate(-.42); g.fillStyle = c; g.beginPath(); g.moveTo(8, -9); g.quadraticCurveTo(-70, -17, -142, -5); g.quadraticCurveTo(-154, 3, -142, 10); g.quadraticCurveTo(-70, 5, 8, 10); g.quadraticCurveTo(16, 0, 8, -9); g.fill(); g.fillStyle = '#d9b35e'; [[-134, 2.500], [0, 0]].forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], 3.600, 0, TAU); g.fill(); }); g.restore(); g.restore();
  }
  function tesoura(g, x, y, k, abre, cor, al) {
    g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(k, k); g.strokeStyle = cor; g.fillStyle = cor; g.lineWidth = 3; g.lineCap = 'round';
    [1, -1].forEach(function (l) { g.save(); g.rotate(l * abre); g.beginPath(); g.moveTo(-4, l * 2.600); g.lineTo(40, l * 1.200); g.lineTo(44, 0); g.lineTo(-4, -l * 1.600); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-4, 0); g.quadraticCurveTo(-14, l * -2, -20, l * -7); g.stroke(); g.beginPath(); g.ellipse(-29, l * -11, 10, 7.500, l * .3, 0, TAU); g.stroke(); g.restore(); });
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(0, 0, 1.700, 0, TAU); g.fill(); g.restore();
  }
  function barbearia(p) {
    var ang = -.5, FIOS = [], C = ['#c62f38', '#f5f4f0', '#27519c', '#f5f4f0']; for (var i = 0; i < 26; i++) FIOS.push({ u: .28 + R() * .44, vx: (R() - .5) * 90, vy: -30 - R() * 70, s: 5 + R() * 8, g: R() * TAU, w: (R() - .5) * 9, k: R() * .8 + .3 });
    var alc = p.r * 3.1, pos = function (u) { return [p.x + Math.cos(ang) * L(-alc, alc, u), p.y + Math.sin(ang) * L(-alc, alc, u)]; };
    return function (g, e) {
      var u = vai(U(e, 40, 700)), A = pos(0), P = pos(u), t = U(e, 700, 1050);
      // rastro do corte
      if (e > 60 && t < 1) { var gr = g.createLinearGradient(A[0], A[1], P[0], P[1]); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.75, 'rgba(255,255,255,.55)'); gr.addColorStop(1, '#fff'); g.globalAlpha = 1 - t; g.strokeStyle = gr; g.lineWidth = 2.200; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(P[0], P[1]); g.stroke(); g.globalAlpha = (1 - t) * .25; g.lineWidth = 11; g.stroke(); }
      // poste de barbeiro em volta da logo
      var v = solta(U(e, 430, 1050)); if (v > 0) {
        var r0 = p.r + 5, r1 = p.r + 21, n = 32, gira = e / 2600, tor = .3; g.save(); g.globalAlpha = 1; g.beginPath(); g.moveTo(p.x, p.y); g.arc(p.x, p.y, r1 + 4, -TAU / 4, -TAU / 4 + TAU * v); g.closePath(); g.clip();
        for (var i = 0; i < n; i++) { var a = i / n * TAU + gira, b = a + TAU / n + .004; g.fillStyle = C[i % 4]; g.beginPath(); for (var j = 0; j <= 6; j++) { var q = j / 6; g.lineTo(p.x + Math.cos(a + tor * q) * L(r0, r1, q), p.y + Math.sin(a + tor * q) * L(r0, r1, q)); } for (j = 6; j >= 0; j--) { q = j / 6; g.lineTo(p.x + Math.cos(b + tor * q) * L(r0, r1, q), p.y + Math.sin(b + tor * q) * L(r0, r1, q)); } g.fill(); }
        var s = g.createRadialGradient(p.x, p.y, r0, p.x, p.y, r1); s.addColorStop(0, 'rgba(0,0,0,.55)'); s.addColorStop(.3, 'rgba(0,0,0,.05)'); s.addColorStop(.5, 'rgba(255,255,255,.5)'); s.addColorStop(.66, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(0,0,0,.55)'); g.strokeStyle = s; anel(g, p, (r0 + r1) / 2, r1 - r0, 0, TAU);
        var me = g.createLinearGradient(p.x - r1, p.y - r1, p.x + r1, p.y + r1); me.addColorStop(0, '#fff'); me.addColorStop(.35, '#8b9097'); me.addColorStop(.55, '#f4f5f6'); me.addColorStop(1, '#6d737a'); g.strokeStyle = me; anel(g, p, r0 - 1, 2.600, 0, TAU); anel(g, p, r1 + 1, 2.600, 0, TAU); g.restore();
      }
      // fios cortados
      FIOS.forEach(function (f) { var q = pos(f.u), ini = 40 + 660 * f.u, d = (e - ini) / 1000; if (d < 0 || d > 1.5) return; g.save(); g.globalAlpha = Math.min(1, (1.5 - d) * 1.4); g.translate(q[0] + f.vx * d, q[1] + f.vy * d + 330 * d * d * f.k); g.rotate(f.g + f.w * d); g.strokeStyle = p.claro ? '#4a3527' : '#c8a582'; g.lineWidth = 1.500; g.lineCap = 'round'; g.beginPath(); g.moveTo(-f.s, 0); g.quadraticCurveTo(0, f.s * .7, f.s, -1); g.stroke(); g.restore(); });
      if (u < 1) { g.globalAlpha = 1; navalha(g, P[0], P[1], ang, p.r / 78); if (u > .1) estrela(g, P[0] + Math.cos(ang) * 104, P[1] + Math.sin(ang) * 104, 26 * Math.sin(Math.PI * u), .9, '#fff'); }
      // duas tesouradas embaixo do nome
      var al = U(e, 860, 1000), te = e - 1050, ab = te < 0 ? .42 : te < 300 ? .42 * Math.abs(Math.cos(te / 300 * Math.PI)) : .2; if (al > 0) { var by = Math.min(p.base + 58, p.H - 60); tesoura(g, p.x - 6 - (1 - solta(al)) * 26, by, .8, Math.max(.05, ab), p.luz, al); g.globalAlpha = al * .5; g.strokeStyle = p.luz; g.lineWidth = 1.200; g.beginPath(); [1, -1].forEach(function (l) { g.moveTo(p.x + l * 48, by); g.lineTo(p.x + l * (48 + 58 * solta(al)), by); }); g.stroke(); }
    };
  }

  // ---------- ateliê: a agulha costura em volta da logo, ponto por ponto, e puxa a linha; botões se soltam ----------
  function atelie(p) {
    var r = p.r + 15, N = 30, B = []; for (var i = 0; i < 11; i++) B.push({ a: R() * TAU, f: 70 + R() * 120, s: 6 + R() * 6, g: R() * TAU, w: (R() - .5) * 3, t: R() * 200, c: i % 3 ? p.luz : '#fff' });
    var linha = p.luz;
    return function (g, e) {
      var u = vai(U(e, 30, 640)), fim = -TAU / 4 + TAU * u, som = p.claro ? 'rgba(0,0,0,.22)' : 'rgba(0,0,0,.45)';
      // tecido: um aro fino de costura marcada
      g.globalAlpha = .28 * U(e, 0, 200); g.strokeStyle = p.claro ? '#1a1a1b' : '#fff'; g.setLineDash([1.500, 5]); anel(g, p, r, 1, 0, TAU); g.setLineDash([]);
      g.lineCap = 'round'; for (var i = 0; i < N; i++) { var a = -TAU / 4 + i / N * TAU, b = a + TAU / N * .62; if (a > fim) break; b = Math.min(b, fim); g.globalAlpha = 1; g.strokeStyle = som; g.save(); g.translate(0, 1.800); anel(g, p, r, 4.200, a, b); g.restore(); g.strokeStyle = linha; anel(g, p, r, 4.200, a, b); g.globalAlpha = .55; g.strokeStyle = '#fff'; anel(g, p, r + .9, 1, a + .02, Math.max(a + .02, b - .03)); }
      // agulha com a linha
      var s = U(e, 640, 1150), z = s * s, nx = p.x + Math.cos(fim) * r + z * p.W * .75, ny = p.y + Math.sin(fim) * r - z * 90, ag = u < 1 ? fim + TAU / 4 : -.12; if (s < 1) {
        g.globalAlpha = 1 - U(s, .75, 1); g.strokeStyle = linha; g.lineWidth = 2; g.beginPath(); if (u < 1) { var o = [nx - Math.cos(ag) * 30, ny - Math.sin(ag) * 30]; g.moveTo(o[0], o[1]); g.bezierCurveTo(o[0] + Math.cos(fim) * 46, o[1] + Math.sin(fim) * 46, p.x + Math.cos(fim - .9) * (r + 40), p.y + Math.sin(fim - .9) * (r + 40), p.x + Math.cos(Math.max(-TAU / 4, fim - .55)) * r, p.y + Math.sin(Math.max(-TAU / 4, fim - .55)) * r); } else { g.moveTo(p.x, p.y - r); g.quadraticCurveTo(L(p.x, nx, .5), p.y - r + 34 * Math.sin(Math.PI * s) + 10, nx - 30, ny + 3); } g.stroke();
        g.save(); g.translate(nx, ny); g.rotate(ag); var m = g.createLinearGradient(0, -3, 0, 3); m.addColorStop(0, '#fff'); m.addColorStop(.5, '#d5d9dd'); m.addColorStop(1, '#7d848b'); g.fillStyle = m; g.beginPath(); g.moveTo(30, 0); g.quadraticCurveTo(-10, -2.600, -34, -3.200); g.quadraticCurveTo(-39, 0, -34, 3.200); g.quadraticCurveTo(-10, 2.600, 30, 0); g.fill(); g.fillStyle = linha; g.beginPath(); g.ellipse(-29, 0, 4.200, 1.100, 0, 0, TAU); g.fill(); g.restore(); estrela(g, nx + Math.cos(ag) * 28, ny + Math.sin(ag) * 28, 9, .8, '#fff');
      }
      B.forEach(function (b) { var x = e - BATE - b.t; if (x < 0) return; var q = solta(Math.min(1, x / 1200)), al = Math.min(1, x / 180) * Math.max(0, 1 - x / 2700); if (al < .02) return; g.save(); g.globalAlpha = al; g.translate(p.x + Math.cos(b.a) * (p.r + b.f * q), p.y + Math.sin(b.a) * (p.r + b.f * q) + x * x * .00003 * 1000 / 26); g.rotate(b.g + b.w * x / 1000); g.fillStyle = b.c; g.beginPath(); g.arc(0, 0, b.s, 0, TAU); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (h) { g.moveTo(h[0] * b.s * .28 + b.s * .13, h[1] * b.s * .28); g.arc(h[0] * b.s * .28, h[1] * b.s * .28, b.s * .13, 0, TAU, true); }); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, b.s * .74, 0, TAU); g.stroke(); g.restore(); });
    };
  }

  // ---------- marmoraria: a serra corta o disco na chapa; os cantos caem e a logo fica encaixada no aro de pedra ----------
  function chapa(l, d) {
    var c = document.createElement('canvas'); c.width = c.height = l * d; var g = c.getContext('2d'); g.scale(d, d); var f = g.createLinearGradient(0, 0, l, l); f.addColorStop(0, '#f7f6f3'); f.addColorStop(.5, '#e9e8e4'); f.addColorStop(1, '#f4f2ee'); g.fillStyle = f; g.fillRect(0, 0, l, l);
    for (var k = 0; k < 7; k++) { g.globalAlpha = .1; var n = g.createRadialGradient(R() * l, R() * l, 0, R() * l, R() * l, l * .4); n.addColorStop(0, '#8d9296'); n.addColorStop(1, 'rgba(141,146,150,0)'); g.fillStyle = n; g.fillRect(0, 0, l, l); }
    var veia = function (x, y, a, w, n) { g.lineCap = 'round'; for (var i = 0; i < n; i++) { var x2 = x + Math.cos(a) * 7, y2 = y + Math.sin(a) * 7; g.globalAlpha = .28 + R() * .4; g.lineWidth = Math.max(.4, w * (.6 + R() * .7)); g.strokeStyle = R() < .16 ? '#b9925a' : '#6d7378'; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); x = x2; y = y2; a += (R() - .5) * .75; a += (.75 - a) * .12; if (w > .9 && R() < .09) veia(x, y, a + (R() < .5 ? .8 : -.8), w * .5, n * .4 | 0); } };
    for (k = 0; k < 6; k++) veia(L(-.6, .85, k / 5) * l, -4, .75 + (R() - .5) * .3, 1 + R() * 1.8, 80); return c;
  }
  function marmoraria(p) {
    var l = p.r * 2 + 96, pedra = chapa(l, p.d), rc = p.r + 20, F = []; for (var i = 0; i < 90; i++) F.push({ t: 110 + i / 90 * 480, a: (R() - .5) * .9, f: 60 + R() * 170, l: 180 + R() * 320, s: .8 + R() * 1.300 });
    var ang = function (e) { return -TAU / 4 + TAU * U(e, 90, 600); };
    return function (g, e) {
      var ent = solta(U(e, 0, 130)), c = U(e, BATE, 1250), a = ang(e), x0 = p.x - l / 2, y0 = p.y - l / 2;
      // cantos da chapa, que se separam e caem
      if (c < 1) [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { g.save(); g.globalAlpha = ent * (1 - c); var z = solta(c); g.translate(p.x + q[0] * 46 * z, p.y + q[1] * 26 * z + c * c * 210); g.rotate(q[0] * z * .35); g.beginPath(); var a0 = Math.atan2(q[1], q[0]) - TAU / 8; g.moveTo(Math.cos(a0) * rc, Math.sin(a0) * rc); g.arc(0, 0, rc, a0, a0 + TAU / 4); var X = q[0] * l / 2, Y = q[1] * l / 2; if (q[0] * q[1] > 0) { g.lineTo(0, Y); g.lineTo(X, Y); g.lineTo(X, 0); } else { g.lineTo(X, 0); g.lineTo(X, Y); g.lineTo(0, Y); } g.closePath(); g.clip(); g.drawImage(pedra, -l / 2, -l / 2, l, l); g.restore(); });
      // disco: antes da logo é pedra inteira; depois fica o aro
      g.save(); g.globalAlpha = ent; g.beginPath(); g.arc(p.x, p.y, rc - 1, 0, TAU); if (e > BATE - 70) g.arc(p.x, p.y, L(0, p.r + 4, solta(U(e, BATE - 70, BATE + 60))), 0, TAU, true); g.clip(); g.drawImage(pedra, x0, y0, l, l); g.restore();
      if (e > BATE - 20) { var s = g.createRadialGradient(p.x, p.y, p.r + 4, p.x, p.y, rc); s.addColorStop(0, 'rgba(0,0,0,.4)'); s.addColorStop(.25, 'rgba(255,255,255,.15)'); s.addColorStop(.8, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(0,0,0,.35)'); g.globalAlpha = 1; g.strokeStyle = s; anel(g, p, (p.r + 4 + rc) / 2, rc - p.r - 4, 0, TAU); var gi = U(e, 760, 1350); if (gi > 0 && gi < 1) { g.globalAlpha = Math.sin(Math.PI * gi) * .9; g.strokeStyle = '#fff'; g.lineCap = 'round'; anel(g, p, rc - 5, 3, -2.700 + gi * 3, -2.200 + gi * 3); } }
      // corte: risco escuro, disco da serra, faíscas e pó
      if (e < BATE + 40 && e > 90) { g.globalAlpha = .85; g.strokeStyle = '#2b2d2f'; anel(g, p, rc, 2.400, -TAU / 4, a); }
      if (e > 60 && e < BATE) { var sx = p.x + Math.cos(a) * rc, sy = p.y + Math.sin(a) * rc, ds = 25; g.save(); g.globalAlpha = Math.min(1, (e - 60) / 60, (BATE - e) / 60); g.translate(sx, sy); g.rotate(e / 14); var m = g.createLinearGradient(-ds, -ds, ds, ds); m.addColorStop(0, '#f4f6f7'); m.addColorStop(.45, '#7e858b'); m.addColorStop(.6, '#dfe3e6'); m.addColorStop(1, '#666c72'); g.fillStyle = m; g.beginPath(); for (var i = 0; i < 126; i++) { var b = i / 126 * TAU, q = i % 9 < 8 ? ds : ds - 5; g.lineTo(Math.cos(b) * q, Math.sin(b) * q); } g.closePath(); g.fill(); g.fillStyle = '#33373a'; g.beginPath(); g.arc(0, 0, 6, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.stroke(); g.restore(); }
      F.forEach(function (f) { var q = (e - f.t) / f.l; if (q < 0 || q > 1) return; var b = ang(f.t), x = p.x + Math.cos(b) * rc, y = p.y + Math.sin(b) * rc, di = b + TAU / 4 + Math.PI + f.a, z = solta(q) * f.f, z2 = solta(Math.max(0, q - .14)) * f.f, G = 60 * q * q; g.globalAlpha = 1 - q; g.strokeStyle = q < .35 ? '#fff3cf' : '#ffb14a'; g.lineWidth = f.s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + Math.cos(di) * z2, y + Math.sin(di) * z2 + G); g.lineTo(x + Math.cos(di) * z, y + Math.sin(di) * z + G); g.stroke(); });
    };
  }

  // ---------- estúdio de unhas: o pincel passa o esmalte em volta da logo; o brilho corre e as estrelinhas acendem ----------
  function unhas(p) {
    var r = p.r + 14, w = 15, S = [], cor = p.luz; for (var i = 0; i < 13; i++) S.push({ a: R() * TAU, r: p.r + 8 + R() * 86, t: 560 + R() * 900, s: 7 + R() * 12, l: 500 + R() * 500 });
    var esc = function (c, k) { var n = parseInt(c.slice(1), 16), f = function (v) { return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); }; return 'rgb(' + f(n >> 16) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')'; };
    return function (g, e) {
      var u = vai(U(e, 40, 650)), a0 = -TAU / 4, a = a0 + TAU * u; if (e > 40) {
        g.lineCap = 'round'; g.globalAlpha = .3; g.strokeStyle = '#000'; g.save(); g.translate(0, 3); anel(g, p, r, w, a0, a); g.restore(); g.globalAlpha = 1; g.strokeStyle = esc(cor, -.32); anel(g, p, r, w, a0, a); g.strokeStyle = cor; anel(g, p, r + .8, w - 4, a0, a); g.strokeStyle = esc(cor, .28); g.globalAlpha = .6; anel(g, p, r + 2, 5, a0 + .02, Math.max(a0 + .02, a - .03));
        // reflexo molhado
        g.globalAlpha = .9; g.strokeStyle = '#fff'; [[-2.500, .85], [-1.480, .16], [.55, .5]].forEach(function (q) { var i = q[0] < a0 ? q[0] + TAU : q[0]; if (a > i + q[1]) anel(g, p, r + 3.500, 2.400, i, i + q[1]); }); var gi = U(e, 720, 1500); if (gi > 0 && gi < 1) { g.globalAlpha = Math.sin(Math.PI * gi); anel(g, p, r + 1, 6, -2.900 + gi * 4.500, -2.550 + gi * 4.500); }
      }
      // pincel do vidrinho
      var s = U(e, 650, 1000), z = s * s; if (s < 1) { var x = p.x + Math.cos(a) * r + z * 150, y = p.y + Math.sin(a) * r - z * p.H * .5, ag = -.95 + .25 * Math.sin(u * TAU); g.save(); g.globalAlpha = Math.min(1, e / 90) * (1 - U(s, .8, 1)); g.translate(x, y); g.rotate(ag); g.fillStyle = cor; g.beginPath(); g.moveTo(-7, -2); g.quadraticCurveTo(-9, 0, -7, 2); g.quadraticCurveTo(6, 9, 24, 5.500); g.lineTo(24, -5.500); g.quadraticCurveTo(6, -9, -7, -2); g.fill(); var m = g.createLinearGradient(0, -5, 0, 5); m.addColorStop(0, '#f6e6bd'); m.addColorStop(.5, '#c9a35b'); m.addColorStop(1, '#8a6a2e'); g.fillStyle = m; g.fillRect(24, -4, 26, 8); m = g.createLinearGradient(0, -14, 0, 14); m.addColorStop(0, '#5b5b60'); m.addColorStop(.3, '#2a2a2d'); m.addColorStop(1, '#0c0c0d'); g.fillStyle = m; g.beginPath(); g.moveTo(50, -12); g.lineTo(136, -9); g.quadraticCurveTo(143, 0, 136, 9); g.lineTo(50, 12); g.quadraticCurveTo(46, 0, 50, -12); g.fill(); g.globalAlpha *= .5; g.strokeStyle = '#fff'; g.lineWidth = 1.600; g.beginPath(); g.moveTo(56, -7); g.lineTo(130, -5.500); g.stroke(); g.restore(); }
      S.forEach(function (q) { var k = (e - q.t) / q.l; if (k > 0 && k < 1) estrela(g, p.x + Math.cos(q.a) * q.r, p.y + Math.sin(q.a) * q.r, q.s * Math.sin(Math.PI * k), Math.sin(Math.PI * k), p.claro ? cor : '#fff'); });
    };
  }

  // ---------- sobrancelhas e cílios: o olho se abre e os cílios crescem um a um em volta da logo ----------
  function olhar(p) {
    var r = p.r + 9, C = [], S = []; for (var i = 0; i < 31; i++) { var u = i / 30, m = 1 - Math.abs(u - .5) * 2; C.push({ a: Math.PI + .12 + u * (Math.PI - .24), l: 24 + 26 * Math.pow(m, .6) + (i % 2 ? 7 : 0), t: 190 + Math.abs(u - .5) * 760, k: (u - .5) * 1.500 }); } for (i = 0; i < 9; i++) S.push({ a: Math.PI + R() * Math.PI, r: p.r + 30 + R() * 60, t: 700 + R() * 700, s: 7 + R() * 9, l: 500 + R() * 400 });
    var cor = p.claro ? '#1d1719' : '#fff';
    return function (g, e) {
      var o = solta(U(e, 20, 520)); g.lineCap = 'round'; g.globalAlpha = 1; g.strokeStyle = cor;
      // pálpebras: de uma linha fechada até o círculo
      [1, -1].forEach(function (l) { g.lineWidth = l > 0 ? 3.600 : 1.600; g.globalAlpha = l > 0 ? 1 : .6; g.beginPath(); g.ellipse(p.x, p.y, r, Math.max(.5, r * o), 0, l > 0 ? Math.PI : 0, l > 0 ? TAU : Math.PI); g.stroke(); }); g.globalAlpha = 1;
      C.forEach(function (c) { var u = solta(U(e, c.t, c.t + 340)); if (u <= 0) return; var x = p.x + Math.cos(c.a) * r, y = p.y + Math.sin(c.a) * r * o, d = c.a + c.k * .35, l = c.l * u, x2 = x + Math.cos(d) * l, y2 = y + Math.sin(d) * l, cx = x + Math.cos(d - c.k * .8) * l * .55, cy = y + Math.sin(d - c.k * .8) * l * .55, nx = -Math.sin(d) * 1.900, ny = Math.cos(d) * 1.900; g.fillStyle = cor; g.beginPath(); g.moveTo(x - nx, y - ny); g.quadraticCurveTo(cx - nx * .6, cy - ny * .6, x2, y2); g.quadraticCurveTo(cx + nx * .6, cy + ny * .6, x + nx, y + ny); g.fill(); });
      var gi = U(e, 760, 1400); if (gi > 0 && gi < 1) { g.globalAlpha = Math.sin(Math.PI * gi); g.strokeStyle = p.luz; g.lineWidth = 4; g.beginPath(); g.arc(p.x, p.y, r, Math.PI + gi * 2.700, Math.PI + .4 + gi * 2.700); g.stroke(); }
      S.forEach(function (q) { var k = (e - q.t) / q.l; if (k > 0 && k < 1) estrela(g, p.x + Math.cos(q.a) * q.r, p.y + Math.sin(q.a) * q.r, q.s * Math.sin(Math.PI * k), Math.sin(Math.PI * k), p.luz); });
    };
  }
  // nome e frase para a tela Detalhes do aplicativo
  window.HRTemas = { barbearia: { monta: barbearia, nome: 'Barbearia', diz: 'Navalha, poste girando e tesoura' }, atelie: { monta: atelie, nome: 'Costura', diz: 'A agulha costura em volta da logo' }, marmoraria: { monta: marmoraria, nome: 'Marmoraria', diz: 'A serra corta a chapa e revela a logo' }, unhas: { monta: unhas, nome: 'Esmalte', diz: 'O pincel pinta em volta da logo' }, olhar: { monta: olhar, nome: 'Olhar', diz: 'O olho abre e os cílios crescem' } };
})();
