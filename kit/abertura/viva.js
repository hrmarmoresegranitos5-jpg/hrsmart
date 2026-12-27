/* Monta a abertura viva em cima da abertura.js: logo da HR em desenho, aro, letras do nome e poeira de luz. Ver viva.css. */
(function () {
  var ab = document.getElementById('abertura'); if (!ab || !ab.classList.contains('ab-viva')) return;
  var m = ab.querySelector('.ab-marca'), b = m.querySelector('.ab-nome b'), logo = m.querySelector('.ab-logo'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  logo.insertAdjacentHTML('afterend', '<div class="av-hr"></div><span class="av-brilho"></span><svg class="av-aro" viewBox="0 0 204 204" aria-hidden="true"><circle cx="102" cy="102" r="88" pathLength="1"/><circle cx="102" cy="102" r="98" pathLength="1"/></svg>');
  var hr = ab.classList.contains('ab-hr') && window.HRLogo, v = +getComputedStyle(ab).getPropertyValue('--v') || 1, faisca = null;
  if (hr) HRLogo.monta(m.querySelector('.av-hr'), { v: v * 1.05, bateu: function (x, y) { if (faisca) faisca(x, y); } }); // a barrinha encaixa no R e solta as faíscas
  function letras() { var t = b.textContent; b.setAttribute('aria-label', t); b.innerHTML = ''; Array.prototype.forEach.call(t, function (c, i) { var s = document.createElement('span'); s.style.setProperty('--i', i); s.textContent = c; b.append(s); }); }
  // quebra de linha só entre palavras: cada palavra num bloco
  function porPalavra() { letras(); var p = document.createDocumentFragment(), w = document.createElement('i'); w.style.cssText = 'font-style:normal;display:inline-block;white-space:nowrap'; Array.prototype.slice.call(b.children).forEach(function (s) { if (s.textContent === ' ') { p.append(w, ' '); w = w.cloneNode(false); } else w.append(s); }); p.append(w); b.append(p); }
  porPalavra(); window.HRAbertura = { nome: function (t) { b.textContent = t; porPalavra(); } };
  if (calmo) return; if (window.HRSom) HRSom.abre(hr ? HRLogo.BATE * v * 1.05 : 620 * v);
  // poeira de luz: vem de fora em espiral, se junta no aro e depois sobe devagar
  var c = document.createElement('canvas'), g = c.getContext('2d'), d = Math.min(2, devicePixelRatio || 1), W, H, cx, cy, P = [], t0 = performance.now(), cores = hr ? ['#8f9bff', '#6fe3bf', '#ffffff'] : ['#ffffff', '#ffe9c9', '#f6c9b2'];
  ab.insertBefore(c, m); W = c.width = innerWidth * d; H = c.height = innerHeight * d; cx = W / 2; cy = H * .44 - 46 * d;
  if (hr) { var F = [], tf = 0; faisca = function (x, y) { tf = performance.now(); for (var i = 0; i < 54; i++) { var a = Math.random() * 6.283, f = (90 + Math.random() * 330) * d; F.push({ x: x * d, y: y * d, a: a, f: f, s: (.8 + Math.random() * 1.8) * d, c: cores[i % 3], l: 520 + Math.random() * 900 }); } requestAnimationFrame(solta); };
    var solta = function (n) { if (!ab.isConnected) return; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; var e = n - tf, viva = false; F.forEach(function (p) { var u = e / p.l; if (u >= 1) return; viva = true; var r = p.f * (1 - Math.pow(1 - u, 3)), X = p.x + Math.cos(p.a) * r, Y = p.y + Math.sin(p.a) * r + 70 * d * u * u, al = 1 - u; g.globalAlpha = al * .22; g.fillStyle = p.c; g.beginPath(); g.arc(X, Y, p.s * 4, 0, 6.283); g.fill(); g.globalAlpha = al; g.beginPath(); g.arc(X, Y, p.s, 0, 6.283); g.fill(); }); if (viva) requestAnimationFrame(solta); }; return; }
  for (var i = 0; i < 70; i++) P.push({ a: Math.random() * 6.283, r: (.5 + Math.random() * .6) * Math.max(W, H) * .6, f: 94 * d * (1 + (Math.random() - .5) * .16), t: Math.random() * 260, s: (.7 + Math.random() * 1.9) * d, c: cores[i % 3], g: 1.4 + Math.random() * 1.6, k: Math.random() * 6.283 });
  (function q(n) {
    if (!ab.isConnected || ab.classList.contains('ab-2')) return; var e = (n - t0) / v; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    P.forEach(function (p) {
      var x = Math.max(0, Math.min(1, (e - p.t) / 850)), z = 1 - Math.pow(1 - x, 3), o = Math.max(0, e - p.t - 850), R = p.r + (p.f - p.r) * z + o * .012 * d, a = p.a + (1 - z) * -p.g + o * .00016, X = cx + Math.cos(a) * R, Y = cy + Math.sin(a) * R - o * .012 * d, al = x * Math.max(0, 1 - o / 2600) * (.55 + .45 * Math.sin(n / 190 + p.k));
      if (al < .02) return; g.globalAlpha = al * .22; g.fillStyle = p.c; g.beginPath(); g.arc(X, Y, p.s * 4, 0, 6.283); g.fill(); g.globalAlpha = al; g.beginPath(); g.arc(X, Y, p.s, 0, 6.283); g.fill();
    });
    requestAnimationFrame(q);
  })(t0);
})();
