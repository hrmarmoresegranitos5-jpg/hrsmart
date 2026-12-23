/* Monta a abertura viva em cima da abertura.js: logo da HR em desenho, aro, letras do nome e poeira de luz. Ver viva.css. */
(function () {
  var ab = document.getElementById('abertura'); if (!ab || !ab.classList.contains('ab-viva')) return;
  var m = ab.querySelector('.ab-marca'), b = m.querySelector('.ab-nome b'), logo = m.querySelector('.ab-logo'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  logo.insertAdjacentHTML('afterend', '<svg class="av-hr" viewBox="-4 -4 244 158" aria-hidden="true"><defs><linearGradient id="avG" x1="0" y1="0" x2="236" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6C7BFF"/><stop offset=".4" stop-color="#6C7BFF"/><stop offset=".6" stop-color="#4FC3A1"/><stop offset="1" stop-color="#4FC3A1"/></linearGradient><mask id="avM" maskUnits="userSpaceOnUse" x="-40" y="-40" width="320" height="230"><rect x="-40" y="-40" width="320" height="230" fill="#fff"/><path class="l" pathLength="1" d="M46 108L162 47" stroke="#000" stroke-width="22" fill="none"/><circle class="n" cx="46" cy="108" r="18"/><circle class="n n2" cx="162" cy="47" r="19.5"/></mask></defs><g fill="url(#avG)" mask="url(#avM)"><rect class="h" x="0" y="0" width="42" height="150" rx="4"/><path class="r" fill-rule="evenodd" d="M88 0H174A47 47 0 0 1 174 94H126V146Q126 150 122 150H88Q84 150 84 146V4Q84 0 88 0Z M162 26A21 21 0 1 0 162.01 26Z"/><path class="p" d="M146 94H188L236 150H192Z"/></g><path class="l" pathLength="1" d="M46 108L162 47" stroke="url(#avG)" stroke-width="11" fill="none"/><circle class="n" cx="46" cy="108" r="12.5" fill="#6C7BFF"/><circle class="n n2" cx="162" cy="47" r="11.5" fill="none" stroke="#4FC3A1" stroke-width="8"/><circle class="o" cx="162" cy="47" r="16"/></svg><span class="av-brilho"></span><svg class="av-aro" viewBox="0 0 204 204" aria-hidden="true"><circle cx="102" cy="102" r="88" pathLength="1"/><circle cx="102" cy="102" r="98" pathLength="1"/></svg>');
  function letras() { var t = b.textContent; b.setAttribute('aria-label', t); b.innerHTML = ''; Array.prototype.forEach.call(t, function (c, i) { var s = document.createElement('span'); s.style.setProperty('--i', i); s.textContent = c; b.append(s); }); }
  // quebra de linha só entre palavras: cada palavra num bloco
  function porPalavra() { letras(); var p = document.createDocumentFragment(), w = document.createElement('i'); w.style.cssText = 'font-style:normal;display:inline-block;white-space:nowrap'; Array.prototype.slice.call(b.children).forEach(function (s) { if (s.textContent === ' ') { p.append(w, ' '); w = w.cloneNode(false); } else w.append(s); }); p.append(w); b.append(p); }
  porPalavra(); window.HRAbertura = { nome: function (t) { b.textContent = t; porPalavra(); } };
  if (calmo) return;
  // poeira de luz: vem de fora em espiral, se junta no aro e depois sobe devagar
  var c = document.createElement('canvas'), g = c.getContext('2d'), d = Math.min(2, devicePixelRatio || 1), W, H, cx, cy, P = [], v = +getComputedStyle(ab).getPropertyValue('--v') || 1, t0 = performance.now(), hr = ab.classList.contains('ab-hr'), cores = hr ? ['#8f9bff', '#6fe3bf', '#ffffff'] : ['#ffffff', '#ffe9c9', '#f6c9b2'];
  ab.insertBefore(c, m); W = c.width = innerWidth * d; H = c.height = innerHeight * d; cx = W / 2; cy = H * .44 - (hr ? 34 : 46) * d;
  for (var i = 0; i < 70; i++) P.push({ a: Math.random() * 6.283, r: (.5 + Math.random() * .6) * Math.max(W, H) * .6, f: (hr ? 100 : 94) * d * (1 + (Math.random() - .5) * .16), t: Math.random() * 260, s: (.7 + Math.random() * 1.9) * d, c: cores[i % 3], g: 1.4 + Math.random() * 1.6, k: Math.random() * 6.283 });
  (function q(n) {
    if (!ab.isConnected || ab.classList.contains('ab-2')) return; var e = (n - t0) / v; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    P.forEach(function (p) {
      var x = Math.max(0, Math.min(1, (e - p.t) / 850)), z = 1 - Math.pow(1 - x, 3), o = Math.max(0, e - p.t - 850), R = p.r + (p.f - p.r) * z + o * .012 * d, a = p.a + (1 - z) * -p.g + o * .00016, X = cx + Math.cos(a) * R, Y = cy + Math.sin(a) * R - o * .012 * d, al = x * Math.max(0, 1 - o / 2600) * (.55 + .45 * Math.sin(n / 190 + p.k));
      if (al < .02) return; g.globalAlpha = al * .22; g.fillStyle = p.c; g.beginPath(); g.arc(X, Y, p.s * 4, 0, 6.283); g.fill(); g.globalAlpha = al; g.beginPath(); g.arc(X, Y, p.s, 0, 6.283); g.fill();
    });
    requestAnimationFrame(q);
  })(t0);
})();
