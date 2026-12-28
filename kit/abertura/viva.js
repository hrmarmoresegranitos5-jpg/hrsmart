/* Monta a abertura viva em cima da abertura.js: logo da HR em desenho, aro, letras do nome e poeira de luz. Ver viva.css. */
(function () {
  function liga(ab, conf, previa) { if (!ab || !ab.classList.contains('ab-viva')) return; conf = conf || {}; var T = window.HRTemas && Object.prototype.hasOwnProperty.call(HRTemas, conf.tema || '') && HRTemas[conf.tema], anim = conf.anim === 'forte' || conf.anim === 'delicada' ? conf.anim : T ? 'tema' : conf.anim ? 'delicada' : '';
  var m = ab.querySelector('.ab-marca'), b = m.querySelector('.ab-nome b'), logo = m.querySelector('.ab-logo'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  logo.insertAdjacentHTML('afterend', '<div class="av-hr"></div><span class="av-brilho"></span><svg class="av-aro" viewBox="0 0 204 204" aria-hidden="true"><circle cx="102" cy="102" r="88" pathLength="1"/><circle cx="102" cy="102" r="98" pathLength="1"/></svg>');
  var hr = ab.classList.contains('ab-hr') && window.HRLogo, v = +getComputedStyle(ab).getPropertyValue('--v') || 1, faisca = null;
  if (hr) HRLogo.monta(m.querySelector('.av-hr'), { v: v * 1.05, bateu: function (x, y) { if (faisca) faisca(x, y); } }); // a barrinha encaixa no R e solta as faíscas
  function letras() { var t = b.textContent; b.setAttribute('aria-label', t); b.innerHTML = ''; Array.prototype.forEach.call(t, function (c, i) { var s = document.createElement('span'); s.style.setProperty('--i', i); s.textContent = c; b.append(s); }); }
  // quebra de linha só entre palavras: cada palavra num bloco
  function porPalavra() { letras(); var p = document.createDocumentFragment(), w = document.createElement('i'); w.style.cssText = 'font-style:normal;display:inline-block;white-space:nowrap'; Array.prototype.slice.call(b.children).forEach(function (s) { if (s.textContent === ' ') { p.append(w, ' '); w = w.cloneNode(false); } else w.append(s); }); p.append(w); b.append(p); }
  porPalavra(); if (!previa) window.HRAbertura.nome = function (t) { b.textContent = t; porPalavra(); };
  if (!hr && anim) { ab.classList.add('av-' + anim); if (anim === 'tema') ab.classList.add('av-t-' + conf.tema); } var bate = 620 * v;
  // o cliente desligou a animação em Detalhes do aplicativo: a logo aparece parada e o som continua valendo a chave dele
  if (!hr && !calmo && !animado()) { ab.classList.add('av-parada'); if (ab.dataset.min) ab.dataset.min = 600; if (window.HRSom) HRSom[previa ? 'toca' : 'abre'](160, conf.som); return; }
  if (calmo) { if (previa && window.HRSom) HRSom.toca(300, conf.som); return; } if (window.HRSom) HRSom[previa ? 'toca' : 'abre'](hr ? HRLogo.BATE * v * 1.05 : bate, hr ? '' : conf.som);
  // poeira de luz: vem de fora em espiral, se junta no aro e depois sobe devagar
  var c = document.createElement('canvas'), g = c.getContext('2d'), d = Math.min(2, devicePixelRatio || 1), W, H, cx, cy, P = [], t0 = performance.now(), claro = getComputedStyle(ab).getPropertyValue('--ab-tx').trim() !== '#fff', cores = hr ? ['#8f9bff', '#6fe3bf', '#ffffff'] : [conf.luz || '#ffe9c9', '#ffffff', conf.luz || '#f6c9b2'];
  ab.insertBefore(c, m); W = c.width = innerWidth * d; H = c.height = innerHeight * d; cx = W / 2; cy = H * .44 - 46 * d;
  if (hr) { var F = [], tf = 0; faisca = function (x, y) { tf = performance.now(); for (var i = 0; i < 54; i++) { var a = Math.random() * 6.283, f = (90 + Math.random() * 330) * d; F.push({ x: x * d, y: y * d, a: a, f: f, s: (.8 + Math.random() * 1.8) * d, c: cores[i % 3], l: 520 + Math.random() * 900 }); } requestAnimationFrame(solta); };
    var solta = function (n) { if (!ab.isConnected) return; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; var e = n - tf, viva = false; F.forEach(function (p) { var u = e / p.l; if (u >= 1) return; viva = true; var r = p.f * (1 - Math.pow(1 - u, 3)), X = p.x + Math.cos(p.a) * r, Y = p.y + Math.sin(p.a) * r + 70 * d * u * u, al = 1 - u; g.globalAlpha = al * .22; g.fillStyle = p.c; g.beginPath(); g.arc(X, Y, p.s * 4, 0, 6.283); g.fill(); g.globalAlpha = al; g.beginPath(); g.arc(X, Y, p.s, 0, 6.283); g.fill(); }); if (viva) requestAnimationFrame(solta); }; return; }
  var PT = []; if (anim === 'tema') return tema(); if (anim === 'forte') return forte(); if (anim === 'delicada') petalas();
  // tema da loja (temas.js): desenhado por cima da logo, no lugar exato dela
  function tema() {
    c.className = 'av-cima'; var mr = m.getBoundingClientRect(), by = mr.bottom, p = { x: innerWidth / 2, y: mr.top + logo.offsetTop + logo.offsetHeight / 2, r: 78, W: innerWidth, H: innerHeight, d: d, luz: hex(conf.luz) ? conf.luz : claro ? '#8a6a3c' : '#e8d3a8', claro: claro, base: by }, quadro = T.monta(p);
    (function q(n) { if (!ab.isConnected || ab.classList.contains('ab-2')) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; quadro(g, Math.max(0, (n - t0) / v)); requestAnimationFrame(q); })(t0);
  }
  // forte: a logo cai com peso, a onda abre e as faíscas voam rente ao chão
  function forte() {
    var F = [], tf = t0 + bate; for (var i = 0; i < 64; i++) { var a = (i % 2 ? 0 : Math.PI) + (Math.random() - .5) * 1.9, f = (120 + Math.random() * 360) * d; F.push({ a: a, f: f, l: 420 + Math.random() * 760, s: (.8 + Math.random() * 1.5) * d, c: cores[i % 3] }); }
    (function q(n) {
      if (!ab.isConnected || ab.classList.contains('ab-2')) return; var e = n - tf, viva = e < 1300; g.clearRect(0, 0, W, H); g.globalCompositeOperation = claro ? 'source-over' : 'lighter';
      if (e >= 0) {
        var o = Math.min(1, e / 620); if (o < 1) { g.globalAlpha = (1 - o) * .8; g.strokeStyle = cores[0]; g.lineWidth = (1 - o) * 7 * d + .5; g.beginPath(); g.arc(cx, cy, (78 + 330 * (1 - Math.pow(1 - o, 3))) * d, 0, 6.283); g.stroke(); }
        F.forEach(function (p) { var u = e / p.l; if (u >= 1) return; var r = p.f * (1 - Math.pow(1 - u, 3)), r2 = p.f * (1 - Math.pow(1 - Math.max(0, u - .09), 3)), S = 76 * d, G = 150 * d * u * u; g.globalAlpha = (1 - u) * (1 - u * .4); g.strokeStyle = p.c; g.lineWidth = p.s; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + Math.cos(p.a) * (S + r2), cy + Math.sin(p.a) * (S + r2) + G * .8); g.lineTo(cx + Math.cos(p.a) * (S + r), cy + Math.sin(p.a) * (S + r) + G); g.stroke(); });
      }
      if (viva) requestAnimationFrame(q); else g.clearRect(0, 0, W, H);
    })(t0);
  }
  // delicada: pétalas de luz se soltam da logo e descem balançando
  function petalas() { for (var i = 0; i < 20; i++) { var a = Math.random() * 6.283; PT.push({ a: a, f: (70 + Math.random() * 150) * d, s: (6 + Math.random() * 9) * d, g: Math.random() * 6.283, w: (Math.random() - .5) * 2.4, t: Math.random() * 260, k: Math.random() * 6.283, c: cores[i % 3] }); } }
  function desenhaPetalas(e) { PT.forEach(function (p) { var x = e - bate / v - p.t; if (x < 0) return; var u = Math.min(1, x / 1300), z = 1 - Math.pow(1 - u, 3), X = cx + Math.cos(p.a) * (60 * d + p.f * z) + Math.sin(x / 520 + p.k) * 14 * d, Y = cy + Math.sin(p.a) * (60 * d + p.f * z) + x * .05 * d, al = Math.min(1, x / 220) * Math.max(0, 1 - x / 3000) * (claro ? .85 : .6); if (al < .02) return; g.save(); g.globalAlpha = al; g.translate(X, Y); g.rotate(p.g + x / 1000 * p.w); g.scale(1, .55 + .4 * Math.sin(x / 400 + p.k)); g.fillStyle = p.c; g.beginPath(); g.moveTo(0, -p.s); g.bezierCurveTo(p.s * .95, -p.s * .7, p.s * .7, p.s * .7, 0, p.s); g.bezierCurveTo(-p.s * .7, p.s * .7, -p.s * .95, -p.s * .7, 0, -p.s); g.fill(); g.restore(); }); }
  for (var i = 0; i < 70; i++) P.push({ a: Math.random() * 6.283, r: (.5 + Math.random() * .6) * Math.max(W, H) * .6, f: 94 * d * (1 + (Math.random() - .5) * .16), t: Math.random() * 260, s: (.7 + Math.random() * 1.9) * d, c: cores[i % 3], g: 1.4 + Math.random() * 1.6, k: Math.random() * 6.283 });
  (function q(n) {
    if (!ab.isConnected || ab.classList.contains('ab-2')) return; var e = (n - t0) / v; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    P.forEach(function (p) {
      var x = Math.max(0, Math.min(1, (e - p.t) / 850)), z = 1 - Math.pow(1 - x, 3), o = Math.max(0, e - p.t - 850), R = p.r + (p.f - p.r) * z + o * .012 * d, a = p.a + (1 - z) * -p.g + o * .00016, X = cx + Math.cos(a) * R, Y = cy + Math.sin(a) * R - o * .012 * d, al = x * Math.max(0, 1 - o / 2600) * (.55 + .45 * Math.sin(n / 190 + p.k));
      if (al < .02) return; g.globalAlpha = al * .22; g.fillStyle = p.c; g.beginPath(); g.arc(X, Y, p.s * 4, 0, 6.283); g.fill(); g.globalAlpha = al; g.beginPath(); g.arc(X, Y, p.s, 0, 6.283); g.fill();
    });
    if (PT.length) { g.globalCompositeOperation = 'source-over'; desenhaPetalas(e); }
    requestAnimationFrame(q);
  })(t0);
  }
  /* A mesma abertura em qualquer hora (prévia em Ajustes; barbearia). m = { nome, sub, logo, cor, amb, letra, som, anim }; o = { v, dura, previa, sai } */
  function animado() { try { return localStorage.getItem('hr_anim_abre') !== '0'; } catch (e) { return true; } }
  function hex(c) { return /^#[0-9a-f]{6}$/i.test(c || ''); }
  function clara(f) { var n = parseInt(f.slice(1), 16); return ((n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) / 255 > .52; }
  var casa = window.HRModelo || {}; // HRModelo = { estilo, tema, som, anim } de fábrica de cada sistema
  // já apareceu inteira hoje? então abre mais rápido
  function vez(ch) { try { var h = new Date().toLocaleDateString('sv'); if (localStorage.getItem(ch) === h && !/[?&]demo\b/.test(location.search)) return { v: .6, dura: 1500 }; localStorage.setItem(ch, h); } catch (e) { } return { v: .9, dura: 2400 }; }
  function mostra(m, o) {
    o = o || {}; var velha = document.querySelector('.ab-avulsa'); if (velha) velha.remove(); var a = document.createElement('div'), f = hex(m.amb) ? m.amb : hex(m.cor) ? m.cor : '#1b1b1c', nome = String(m.nome || 'Sua marca').slice(0, 40);
    a.className = 'ab ab-suave ab-viva ab-avulsa'; a.setAttribute('role', 'img'); a.setAttribute('aria-label', 'Abertura de ' + nome); a.innerHTML = '<span class="av-fundo"></span><div class="ab-marca"><img alt="" class="ab-logo" width="96" height="96"><span class="ab-nome"><b></b><small></small></span></div>';
    a.style.cssText = '--ab-cor:' + f + ';--ab-tx:' + (clara(f) ? '#1a1a1b' : '#fff') + ';--ab-luz:' + (hex(m.cor) ? m.cor : f) + ';--v:' + (o.v || .9); if (clara(f)) a.style.setProperty('--aro1', hex(m.cor) ? m.cor : '#fffaf0');
    var lg = a.querySelector('.ab-logo'), brasao = iniciais(nome, m.cor, f, m.tema || casa.tema); lg.onerror = function () { lg.onerror = null; lg.src = brasao; }; lg.src = m.logo || brasao; a.querySelector('b').textContent = nome; a.querySelector('small').textContent = m.sub || ''; if (m.letra === 'classica') a.querySelector('b').style.cssText = 'font-family:"Bodoni Moda",serif;font-weight:600;letter-spacing:0';
    document.body.append(a); void a.offsetWidth; liga(a, { som: m.som, anim: m.anim, tema: m.tema || casa.tema, luz: luz(m, f) }, !!o.previa); requestAnimationFrame(function () { a.classList.add('ab-1'); });
    var foi = false, sai = function () { if (foi) return; foi = true; a.classList.add('ab-sai'); setTimeout(function () { a.remove(); }, 640); if (o.sai) o.sai(); }; a.addEventListener('click', sai); setTimeout(sai, animado() ? o.dura || 2600 : o.previa ? 1600 : 900); return sai;
  }
  // loja sem logo: brasão com as iniciais, no material do tema e na cor da marca (sem o círculo branco)
  function iniciais(n, cor, amb, tema) {
    var mix = function (c, k) { var x = parseInt(c.slice(1), 16), f = function (v) { return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); }; return 'rgb(' + f(x >> 16) + ',' + f(x >> 8 & 255) + ',' + f(x & 255) + ')'; };
    var f = hex(amb) ? amb : hex(cor) ? cor : '#26272b', l = luz({ cor: cor }, f) || '#e2c792', claro = clara(f), letra = claro ? [mix(l, .12), mix(l, -.25), mix(l, -.5)] : [mix(l, .75), mix(l, .1), mix(l, -.3)], t = String(n).trim().split(/\s+/).slice(0, 2).map(function (p) { return p[0] || ''; }).join('').toUpperCase().replace(/[<&]/g, ''), i, x = '';
    var c1 = claro ? mix(f, .8) : mix(f, .16), c2 = claro ? mix(f, .2) : mix(f, -.45);
    if (tema === 'marmoraria') for (i = 0; i < 9; i++) { var s = i * 47 % 200; x += '<path d="M' + (s - 40) + ' -4C' + (s + 6) + ' ' + (40 + i * 9) + ' ' + (s - 14) + ' ' + (96 + i * 5) + ' ' + (s + 70) + ' 204" stroke="' + letra[1] + '" stroke-width="' + (i % 3 ? .7 : 1.6) + '" opacity="' + (i % 3 ? .3 : .42) + '" fill="none"/>'; }
    else if (tema === 'atelie') x = '<path d="' + Array.apply(0, Array(34)).map(function (_, k) { return 'M0 ' + k * 6 + 'H200M' + k * 6 + ' 0V200'; }).join('') + '" stroke="' + (claro ? '#000' : '#fff') + '" stroke-width="1.6" opacity=".07"/>';
    else if (tema === 'barbearia') x = '<path d="' + Array.apply(0, Array(30)).map(function (_, k) { return 'M' + (k * 14 - 200) + ' 200L' + k * 14 + ' 0'; }).join('') + '" stroke="' + letra[1] + '" stroke-width="1" opacity=".13"/>';
    return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 200 200"><defs><radialGradient id="f" cx=".38" cy=".28" r=".85"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></radialGradient><linearGradient id="l" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="' + letra[0] + '"/><stop offset=".5" stop-color="' + letra[1] + '"/><stop offset=".56" stop-color="' + letra[0] + '"/><stop offset="1" stop-color="' + letra[2] + '"/></linearGradient></defs><rect width="200" height="200" fill="url(#f)"/>' + x + '<circle cx="100" cy="100" r="86" fill="none" stroke="url(#l)" stroke-width="1.6"/><text x="100" y="' + (t.length > 1 ? 125 : 132) + '" font-family="Didot,\'Bodoni 72\',\'Playfair Display\',Georgia,\'Noto Serif\',\'Liberation Serif\',serif" font-weight="700" font-size="' + (t.length > 1 ? 70 : 92) + '" letter-spacing="-1" text-anchor="middle" fill="url(#l)">' + t + '</text></svg>');
  }
  // cor das faíscas e pétalas: a da logo, se aparecer em cima do fundo
  function luz(m, f) { if (!hex(m.cor)) return ''; var L = function (c) { var n = parseInt(c.slice(1), 16); return (n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114; }; return Math.abs(L(m.cor) - L(f)) > 45 ? m.cor : ''; }
  window.HRAbertura = { escura: function (c, k) { if (!hex(c)) return '#17181b'; var n = parseInt(c.slice(1), 16), f = function (v) { return ('0' + Math.round(v * (k || .2) + 7).toString(16)).slice(-2); }; return '#' + f(n >> 16) + f(n >> 8 & 255) + f(n & 255); }, mostra: mostra, vez: vez, animado: animado, nome: function () { } };
  var mi = window.MARCA_INI; var lm = document.querySelector('#abertura .ab-logo'); if (mi && !mi.logo && lm) lm.src = iniciais(mi.nome || '', mi.cor, mi.amb, casa.tema);
  liga(document.getElementById('abertura'), mi ? { som: mi.som || casa.som, anim: mi.anim || casa.anim, tema: mi.tema || casa.tema, luz: luz(mi, hex(mi.amb) ? mi.amb : hex(mi.cor) ? mi.cor : '#26272b') } : {});
})();
