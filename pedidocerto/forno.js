/* Forno a lenha — Pedido Certo (HR Smart).
   PCForno.assa({ dono, palco, veloz }) → Promise: a pizza que o cliente montou vai na pá, entra no forno, assa, a pá tira e o cortador fatia, o queijo estica e ela volta quente para o palco (depois embala.js põe na caixa).
   PCForno.html(pedido, etapa): cena do acompanhamento (no forno, saiu do forno, na moto). Tocar na tela pula. Sem biblioteca, sem internet. Som feito na hora (som()), baixinho, com botão. */
(function () {
  'use strict';
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches, foto = n => 'fotos/monte/' + n + '.webp', PI = Math.PI;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sorte = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const tela = (w, h, k) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const x = c.getContext('2d'); x.scale(k, k); return [c, x]; };

  /* ---------- desenho do forno: fundo (boca por dentro + bancada) e frente (parede com a boca vazada) ---------- */
  function medidas(W, H, faixa) {
    const mw = faixa ? Math.min(W * .5, H * 1.02) : Math.min(W * .74, H * .56, 520), mh = mw * .56, my = faixa ? H * .7 : H * .55;
    return { W, H, cx: W / 2, mw, mh, my, faixa };
  }
  const boca = (x, g, d = 0) => { const a = g.mw / 2 + d, h = g.mh + d, r = Math.min(a, h * .86); x.moveTo(g.cx - a, g.my + (d ? 1 : 0)); x.lineTo(g.cx - a, g.my - h + r); x.ellipse(g.cx, g.my - h + r, a, r, 0, PI, 2 * PI); x.lineTo(g.cx + a, g.my + (d ? 1 : 0)); };
  function tijolo(x, w, h, r, cor) { // origem no meio
    x.fillStyle = cor; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) * .13); x.fill();
    const l = x.createLinearGradient(0, -h / 2, 0, h / 2); l.addColorStop(0, 'rgba(255,220,180,.2)'); l.addColorStop(.25, 'rgba(255,220,180,0)'); l.addColorStop(.75, 'rgba(0,0,0,0)'); l.addColorStop(1, 'rgba(0,0,0,.34)'); x.fillStyle = l; x.fill();
    x.save(); x.clip(); for (let i = 0; i < 9; i++) { x.fillStyle = r() < .5 ? 'rgba(0,0,0,.13)' : 'rgba(255,200,160,.09)'; x.beginPath(); x.arc((r() - .5) * w, (r() - .5) * h, r() * h * .16, 0, 7); x.fill(); } x.restore();
  }
  const barro = r => { const t = r(); return `rgb(${128 + t * 46 | 0},${62 + t * 30 | 0},${42 + t * 18 | 0})`; };
  function fundo(g, k) {
    const [c, x] = tela(g.W, g.H, k), r = sorte(71), { cx, my, mw, mh } = g;
    x.fillStyle = '#120a07'; x.fillRect(0, 0, g.W, g.H);
    x.save(); x.beginPath(); boca(x, g, 1); x.clip();
    const f = x.createRadialGradient(cx, my - mh * .2, mw * .04, cx, my - mh * .3, mw * .62); f.addColorStop(0, '#b4501a'); f.addColorStop(.4, '#6d260c'); f.addColorStop(1, '#1b0905'); x.fillStyle = f; x.fillRect(cx - mw, my - mh * 2, mw * 2, mh * 2);
    x.strokeStyle = 'rgba(20,5,0,.5)'; x.lineWidth = Math.max(1, mw * .006); // abóbada
    for (let i = 1; i < 6; i++) { x.beginPath(); x.ellipse(cx, my - mh * .22, mw * .5 * (1 - i * .13), mh * .78 * (1 - i * .13), 0, PI, 2 * PI); x.stroke(); }
    for (let i = 0; i <= 12; i++) { const a = PI + PI * i / 12; x.beginPath(); x.moveTo(cx + Math.cos(a) * mw * .18, my - mh * .22 + Math.sin(a) * mh * .28); x.lineTo(cx + Math.cos(a) * mw * .5, my - mh * .22 + Math.sin(a) * mh * .8); x.stroke(); }
    const p = x.createLinearGradient(0, my - mh * .3, 0, my); p.addColorStop(0, '#7d3412'); p.addColorStop(1, '#c0713a'); x.fillStyle = p; x.beginPath(); x.moveTo(cx - mw * .3, my - mh * .3); x.lineTo(cx + mw * .3, my - mh * .3); x.lineTo(cx + mw * .56, my + 1); x.lineTo(cx - mw * .56, my + 1); x.fill();
    x.strokeStyle = 'rgba(50,16,4,.45)'; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(cx + i * mw * .085, my - mh * .3); x.lineTo(cx + i * mw * .16, my); x.stroke(); }
    for (const [lx, a, s] of [[-.33, .12, 1], [-.29, -.3, .9], [.33, -.12, 1], [.29, .3, .9]]) { // lenha
      x.save(); x.translate(cx + lx * mw, my - mh * .25); x.rotate(a); const w = mw * .2 * s, h = mw * .042; const m = x.createLinearGradient(0, -h, 0, h); m.addColorStop(0, '#6a3a1e'); m.addColorStop(.55, '#2a130a'); m.addColorStop(1, '#ff7a1f'); x.fillStyle = m; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, h / 2); x.fill(); x.restore(); }
    x.restore();
    /* bancada de pedra */
    const b = x.createLinearGradient(0, my, 0, g.H); b.addColorStop(0, '#8f7f73'); b.addColorStop(.14, '#75675d'); b.addColorStop(1, '#2a221e'); x.fillStyle = b; x.fillRect(0, my, g.W, g.H - my);
    for (let i = 0; i < g.W * (g.H - my) / 260; i++) { const y = my + r() * (g.H - my), t = (y - my) / (g.H - my); x.fillStyle = r() < .5 ? `rgba(0,0,0,${.05 + r() * .13})` : `rgba(255,240,225,${.03 + r() * .09})`; x.beginPath(); x.ellipse(r() * g.W, y, (.5 + t * 1.6) * (1 + r()), .5 + t, 0, 0, 7); x.fill(); }
    const q = x.createRadialGradient(cx, my, 0, cx, my, mw * .62); q.addColorStop(0, 'rgba(255,150,60,.55)'); q.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = q; x.fillRect(0, my, g.W, g.H - my);
    c.className = 'fo-c'; return c;
  }
  function frente(g, k) {
    const [c, x] = tela(g.W, g.my, k), r = sorte(23), { cx, my, mw, mh } = g, h = mw * .078, w = h * 2.25, j = h * .1;
    x.fillStyle = '#2c1d17'; x.fillRect(0, 0, g.W, my);
    for (let y = my - h / 2 - j, l = 0; y > -h; y -= h + j, l++) for (let X = cx % (w + j) - w - (l % 2) * w / 2; X < g.W + w; X += w + j) { x.save(); x.translate(X, y); tijolo(x, w, h, r, barro(r)); x.restore(); }
    /* arco de tijolos em pé */
    const e = mw * .115, A = mw / 2, R = Math.min(A, mh * .86), yc = my - mh + R; x.fillStyle = '#21140f'; x.beginPath(); boca(x, g, e + j); x.fill();
    const n = Math.round(PI * (A + R) / 2 / (h * 1.02)); for (let i = 0; i < n; i++) { const a = PI + PI * (i + .5) / n; x.save(); x.translate(cx + Math.cos(a) * (A + e / 2), yc + Math.sin(a) * (R + e / 2)); x.rotate(Math.atan2(Math.sin(a) * (A), Math.cos(a) * (R)) + PI / 2); tijolo(x, PI * (A + R + e) / 2 / n - j, e - j, r, barro(r)); x.restore(); }
    for (let y = my - h / 2 - j; y > yc + h * .2; y -= h + j) for (const s of [-1, 1]) { x.save(); x.translate(cx + s * (A + e / 2), y); tijolo(x, e - j, h, r, barro(r)); x.restore(); }
    /* luz do fogo na parede e canto escuro */
    const f = x.createRadialGradient(cx, my - mh * .3, mw * .4, cx, my - mh * .3, mw * .95); f.addColorStop(0, 'rgba(255,140,50,.42)'); f.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = f; x.fillRect(0, 0, g.W, my);
    const v = x.createRadialGradient(cx, my - mh * .4, mw * .6, cx, my - mh * .4, Math.max(g.W, g.H) * .72); v.addColorStop(0, 'rgba(12,5,2,0)'); v.addColorStop(1, 'rgba(12,5,2,.86)'); x.fillStyle = v; x.fillRect(0, 0, g.W, my);
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.beginPath(); boca(x, g); x.fill();
    c.className = 'fo-c'; c.style.height = my + 'px'; return c;
  }

  /* bancada vista de cima, onde a pizza é montada: a mesma pedra do forno, com farinha e a luz do fogo vindo de cima */
  function bancada(W, H) {
    const [c, x] = tela(W, H, Math.min(2, devicePixelRatio || 1)), r = sorte(47), b = x.createLinearGradient(0, 0, 0, H); b.addColorStop(0, '#75665b'); b.addColorStop(.5, '#574b43'); b.addColorStop(1, '#3a312c'); x.fillStyle = b; x.fillRect(0, 0, W, H);
    for (let i = 0; i < W * H / 150; i++) { x.fillStyle = r() < .55 ? `rgba(0,0,0,${.05 + r() * .15})` : `rgba(255,240,225,${.03 + r() * .1})`; x.beginPath(); x.ellipse(r() * W, r() * H, .6 + r() * 1.7, .6 + r() * 1.2, r() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 9; i++) { const X = r() * W, Y = H * (.15 + r() * .8), q = 26 + r() * 70, g = x.createRadialGradient(X, Y, 0, X, Y, q); g.addColorStop(0, 'rgba(255,250,240,.13)'); g.addColorStop(1, 'rgba(255,250,240,0)'); x.fillStyle = g; x.fillRect(X - q, Y - q, q * 2, q * 2); }
    for (let i = 0; i < W * H / 900; i++) { x.fillStyle = `rgba(255,252,244,${.15 + r() * .4})`; x.beginPath(); x.arc(r() * W, r() * H, .4 + r() * .9, 0, 7); x.fill(); }
    const l = x.createRadialGradient(W / 2, -H * .1, 0, W / 2, -H * .1, Math.max(W, H) * .8); l.addColorStop(0, 'rgba(255,150,60,.42)'); l.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = l; x.fillRect(0, 0, W, H); c.className = 'fo-banc'; c.setAttribute('aria-hidden', 'true'); return c;
  }

  /* ---------- fogo: brasas de luz somadas; poucas e pequenas, para rodar leve no celular ---------- */
  let bolas; const bola = () => bolas || (bolas = [['255,236,170', '255,150,40'], ['255,170,60', '255,80,10'], ['255,96,20', '190,30,0']].map(([a, b]) => { const [c, x] = tela(48, 48, 1), g = x.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, `rgba(${a},1)`); g.addColorStop(.38, `rgba(${b},.62)`); g.addColorStop(1, `rgba(${b},0)`); x.fillStyle = g; x.fillRect(0, 0, 48, 48); return c; }));
  function fogo(g, sobe = 1) {
    const L = g.mw * 1.1, A = g.mh * 1.1, k = Math.min(1.5, devicePixelRatio || 1) * .8, [c, x] = tela(L, A, k), b = bola(), ps = [], fs = []; let ant = 0, raf = 0, sobra = 0;
    c.className = 'fo-fogo'; c.style.cssText = `left:${g.cx - L / 2}px;top:${g.my - A - 3}px;width:${L}px;height:${A}px`;
    const o = { c, forca: 1, faisca(n) { for (let i = 0; i < n; i++) fs.push({ x: L * (.3 + Math.random() * .4), y: A * .86, vx: (Math.random() - .5) * L * .9, vy: -A * (.8 + Math.random() * 1.3), v: 1 }); }, para() { cancelAnimationFrame(raf); raf = -1; } };
    const passo = t => {
      if (raf === -1) return; if (!c.isConnected && ant) { raf = 0; o.parado = 1; return; }
      const dt = Math.min(.04, ant ? (t - ant) / 1000 : .016); ant = t; sobra += dt * 92 * (.6 + o.forca * .4);
      while (sobra > 1) { sobra--; const s = Math.random() < .5 ? -1 : 1, d = Math.random(); ps.push({ x: L / 2 + s * g.mw * (.23 + Math.random() * .19), y: A - g.mh * (.22 + Math.random() * .05), r: g.mw * (.045 + d * .055), v: 1, k: .95 + Math.random() * .8, h: g.mh * (.62 + d * .7) * sobe, f: Math.random() * 6 }); }
      x.clearRect(0, 0, L, A); x.globalCompositeOperation = 'lighter';
      for (let i = ps.length; i--;) { const p = ps[i]; p.v -= dt * p.k; if (p.v <= 0) { ps.splice(i, 1); continue; } p.y -= p.h * dt * (.7 + o.forca * .45); p.x += Math.sin(t / 110 + p.f) * dt * g.mw * .1 + (L / 2 - p.x) * dt * .35; const q = p.r * (.35 + p.v * .75) * (.85 + o.forca * .2); x.globalAlpha = Math.min(1, p.v * 1.5) * .5; x.drawImage(b[p.v > .68 ? 0 : p.v > .36 ? 1 : 2], p.x - q, p.y - q * 1.9, q * 2, q * 3.6); }
      for (let i = fs.length; i--;) { const p = fs[i]; p.v -= dt * 1.5; if (p.v <= 0) { fs.splice(i, 1); continue; } p.vy += A * 1.7 * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.globalAlpha = p.v; x.fillStyle = '#ffd27a'; x.beginPath(); x.arc(p.x, p.y, Math.max(1, g.mw * .005), 0, 7); x.fill(); }
      x.globalAlpha = 1; raf = requestAnimationFrame(passo);
    };
    o.liga = () => { ant = 0; o.parado = 0; raf = requestAnimationFrame(passo); }; o.liga(); return o;
  }

  /* ---------- pá e pizza no mesmo plano (deitados: achatados na vertical) ---------- */
  const PA = `<svg class="fo-pa" viewBox="0 0 200 2400" aria-hidden="true"><defs><linearGradient id="foPa" x1="0" x2="1"><stop offset="0" stop-color="#a5713e"/><stop offset=".3" stop-color="#d9aa6d"/><stop offset=".62" stop-color="#c8935a"/><stop offset="1" stop-color="#8b5a2f"/></linearGradient></defs><path d="M12 34Q100 -8 188 34L194 120Q194 196 122 214L146 2400H54L78 214Q6 196 6 120Z" fill="url(#foPa)" stroke="#70451f" stroke-width="2.500"/><path d="M40 22C36 90 46 160 74 200M72 12C70 90 78 170 90 214M104 8C104 100 100 180 100 2400M138 14C140 90 130 170 112 214M166 24C170 90 158 160 128 198" fill="none" stroke="#70451f" stroke-opacity=".28" stroke-width="1.600"/></svg>`;
  function tostado(sem = 7) { // o que o forno faz: borda dourada, manchas de tostado e gotinhas de óleo
    const [c, x] = tela(420, 420, 1), r = sorte(sem * 97 + 5), g = x.createRadialGradient(210, 210, 90, 210, 210, 207); g.addColorStop(0, 'rgba(214,120,20,.10)'); g.addColorStop(.72, 'rgba(190,92,14,.18)'); g.addColorStop(.86, 'rgba(150,66,8,.36)'); g.addColorStop(1, 'rgba(92,34,4,.52)'); x.fillStyle = g; x.beginPath(); x.arc(210, 210, 204, 0, 7); x.fill(); x.save(); x.clip();
    for (let i = 0; i < 30; i++) { const a = r() * 6.3, d = i < 19 ? 184 + r() * 18 : 50 + r() * 120, q = (i < 19 ? 9 : 5) + r() * 11, m = x.createRadialGradient(0, 0, 0, 0, 0, q); m.addColorStop(0, `rgba(48,18,4,${i < 19 ? .62 : .34})`); m.addColorStop(1, 'rgba(60,24,6,0)'); x.save(); x.translate(210 + Math.cos(a) * d, 210 + Math.sin(a) * d); x.rotate(a + 1.57); x.scale(1.5, .8); x.fillStyle = m; x.beginPath(); x.arc(0, 0, q, 0, 7); x.fill(); x.restore(); }
    x.fillStyle = 'rgba(255,238,190,.62)'; for (let i = 0; i < 46; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 160; x.beginPath(); x.ellipse(210 + Math.cos(a) * d, 210 + Math.sin(a) * d, 1 + r() * 2.6, .8 + r() * 1.5, a, 0, 7); x.fill(); } x.restore();
    c.className = 'fo-tost'; return c;
  }
  function copia(el) { const c = el.cloneNode(true); c.classList.add('mt-parado'); const a = el.querySelectorAll('canvas'); c.querySelectorAll('canvas').forEach((x, i) => { try { x.getContext('2d').drawImage(a[i], 0, 0); } catch (e) { } }); c.querySelectorAll('.mt-chuva,.mt-bis,.mt-bola').forEach(e => e.remove()); return c; }
  /* bloco que anda na cena: pá embaixo, sombra, lado da massa e a pizza. L = tamanho de desenho */
  function bandeja(L, pizza) {
    const d = document.createElement('div'); d.className = 'fo-ban'; d.style.setProperty('--L', L + 'px'); d.innerHTML = `<div class="fo-sob"></div>${PA}<div class="fo-piz"><div class="fo-lado"></div></div>`; pizza.classList.add('fo-img'); d.querySelector('.fo-piz').append(pizza); return d;
  }
  const T = (x, y, s, a) => `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)},${(s * a).toFixed(4)})`;

  /* ---------- corte: 4 passadas = 8 fatias ---------- */
  const ANG = [22.5, 157.5, 67.5, 112.5], corte = () => { const d = document.createElement('div'); d.className = 'fo-corte'; d.innerHTML = ANG.map(a => `<i style="rotate:${a}deg"></i>`).join(''); return d; };
  const CORTADOR = `<svg class="fo-cort" viewBox="0 0 120 170" aria-hidden="true"><defs><linearGradient id="foAco" x2="1" y2="1"><stop stop-color="#f7f9fb"/><stop offset=".5" stop-color="#a9b2bb"/><stop offset="1" stop-color="#e9eef2"/></linearGradient></defs><path d="M60 120L74 66" stroke="#8b949c" stroke-width="9" stroke-linecap="round"/><path d="M74 66L92 8" stroke="#2a1710" stroke-width="19" stroke-linecap="round"/><path d="M73 62L88 14" stroke="#6b4028" stroke-width="5" stroke-linecap="round"/><g class="fo-disco"><circle cx="60" cy="125" r="42" fill="url(#foAco)" stroke="#7b848c" stroke-width="2"/><path d="M60 88V96M60 154V162M23 125H31M89 125H97" stroke="#8a939b" stroke-width="3"/></g><circle cx="60" cy="125" r="9" fill="#59626a"/></svg>`;

  /* ---------- som: tudo gerado na hora, volume baixo ---------- */
  let ctx; const querSom = () => { try { return localStorage.getItem('pc_forno_som') !== '0'; } catch (e) { return true; } };
  function som(x, t0, v) { // desenha a trilha inteira a partir de t0; v = velocidade
    const g = x.createGain(), n = x.sampleRate * 2, b = x.createBuffer(1, n, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; g.gain.value = 1.5; g.connect(x.destination);
    const sopro = (t, dur, tipo, f0, f1, q, vol, pico = .4) => { const s = x.createBufferSource(), f = x.createBiquadFilter(), a = x.createGain(), i = t0 + t / 1000 / v, du = dur / 1000 / v; s.buffer = b; s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, i); f.frequency.linearRampToValueAtTime(f1, i + du); a.gain.setValueAtTime(.0001, i); a.gain.linearRampToValueAtTime(vol, i + du * pico); a.gain.linearRampToValueAtTime(.0001, i + du); s.connect(f).connect(a).connect(g); s.start(i, Math.random()); s.stop(i + du + .02); };
    sopro(0, FIM, 'lowpass', 210, 260, .5, .2, .35); sopro(1000, 1000, 'lowpass', 380, 620, .5, .2); // o fogo respira e cresce
    for (let t = 120; t < FIM - 500; t += 35 + Math.random() * (t > 1000 && t < 1950 ? 60 : 130)) sopro(t, 9 + Math.random() * 22, 'bandpass', 900 + Math.random() * 3200, 700, 2.5, .1 + Math.random() * .32, .08); // estalos da lenha
    sopro(560, 430, 'bandpass', 620, 1050, 1.1, .17); sopro(1040, 260, 'bandpass', 1050, 640, 1.1, .13); sopro(1800, 270, 'bandpass', 640, 1000, 1.1, .12); sopro(2040, 430, 'bandpass', 1000, 560, 1.1, .17); // pá na pedra
    ANG.forEach((_, i) => sopro(2560 + i * 165, 150, 'bandpass', 2600, 3900, 3, .11, .5)); // cortador
    return g;
  }
  const FIM = 4500;

  function assa(o) {
    const pr = o.palco.querySelector('.mt-prato'); if (!pr || calmo()) return Promise.resolve();
    const R = o.dono.getBoundingClientRect(), W = R.width, H = R.height, g = medidas(W, H), k = Math.min(2.5, (devicePixelRatio || 1) * 1.4), r = pr.getBoundingClientRect(), L = pr.offsetWidth, e0 = r.width / L;
    const c = document.createElement('div'); c.className = 'fo-camada'; c.setAttribute('aria-hidden', 'true');
    const cen = document.createElement('div'); cen.className = 'fo-cen'; const fg = fogo(g), fr = frente(g, k), luz = document.createElement('div'); luz.className = 'fo-luz'; luz.style.cssText = `left:${g.cx - g.mw}px;top:${g.my - g.mh * 1.5}px;width:${g.mw * 2}px;height:${g.mh * 2.6}px`;
    const pz = copia(pr); pz.style.cssText = `width:${L}px;height:${L}px;transform:none`; const tost = tostado(7), ban = bandeja(L, pz); pz.append(tost); const q = s => ban.querySelector(s);
    /* corte e a fatia da frente, que puxa o queijo */
    const lin = corte(); pz.append(lin); const buraco = document.createElement('div'); buraco.className = 'fo-buraco'; const fat = copia(pz); fat.classList.add('fo-img', 'fo-fatia'); const PX = L * .33;
    ban.querySelector('.fo-piz').append(buraco); [67.5, 112.5].forEach(a => [[.17, .02], [.3, .055], [.385, .012], [.52, .03], [.6, .075], [.76, .018], [.84, .04]].slice(a > 90 ? 1 : 0).forEach(([f0, l0], i) => { const f = f0 + (a > 90 ? -.05 : 0), e = document.createElement('i'), w = L * (a > 90 ? .075 - l0 * .8 : l0), an = a * PI / 180; e.className = 'fo-fio'; e.style.cssText = `left:${L / 2 + Math.cos(an) * L * .47 * f - w / 2}px;top:${L / 2 + Math.sin(an) * L * .47 * f - L * .012}px;width:${w}px;height:${PX + L * .024}px`; ban.querySelector('.fo-piz').append(e); })); ban.querySelector('.fo-piz').append(fat);
    const ct = document.createElement('div'); ct.className = 'fo-ct'; ct.innerHTML = CORTADOR;
    cen.append(fundo(g, k), fg.c, fr, luz); const mc = o.marca || {}; if (mc.logo || mc.nome) { const pl = document.createElement('div'), ha = g.my - g.mh * 1.13, q = Math.min(g.mw * .34, ha * .56); pl.className = 'fo-placa'; pl.style.cssText = `left:${g.cx}px;top:${ha * .52}px;--q:${q}px`; pl.innerHTML = mc.logo ? `<img src="${esc(mc.logo)}" alt="">` : `<b>${esc(mc.nome)}</b>`; cen.append(pl); } const mundo = document.createElement('div'); mundo.className = 'fo-mundo'; mundo.style.transformOrigin = `${g.cx}px ${g.my - g.mh * .22}px`; mundo.append(cen, ban, ct); c.append(mundo); const bs = document.createElement('button'); bs.type = 'button'; bs.className = 'fo-som'; let trilha = null; o.dono.append(c); fr.style.zIndex = 3; luz.style.zIndex = 4; pr.style.visibility = 'hidden';
    /* pontos do caminho */
    const A = [r.left - R.left + r.width / 2, r.top - R.top + r.height / 2, e0, 1], sb = Math.min(g.mw * 1.02, W * .74) / L, sd = g.mw * .56 / L;
    const B = [g.cx, Math.min(H * .8, g.my + (H - g.my) * .55), sb, .46], D = [g.cx, g.my - g.mh * .17, sd, .3], M = [g.cx, g.my + g.mh * .08, (sb + sd) / 2, .37];
    const an = [], vai = (el, qs, t0, dur, easing = 'linear') => { const a = el.animate(qs, { delay: t0, duration: dur, easing, fill: 'both' }); if (o.veloz) a.playbackRate = o.veloz; an.push(a); return a; };
    const F = 'cubic-bezier(.45,0,.25,1)', K = (p, ex) => ({ transform: T(...p), ...ex });
    vai(cen, [{ opacity: 0 }, { opacity: 1 }], 0, 300, 'ease-out'); vai(cen, [{ transform: 'scale(1.08)' }, { transform: 'none' }], 0, 1100, 'cubic-bezier(.2,.7,.2,1)');
    /* 1 deita na pá · 2 entra · 3 a pá sai · 4 assa · 5 a pá volta e puxa · 6 vem para perto, quente */
    const fim = FIM; const n = t => t / fim;
    vai(ban, [K(A, { offset: 0, easing: F }), K(B, { offset: n(430), easing: 'cubic-bezier(.3,0,.6,.6)' }), K([B[0], B[1] + 10, B[2], B[3]], { offset: n(560), easing: 'cubic-bezier(.5,0,.5,1)' }), K(D, { offset: n(1010) }), K(D, { offset: n(2050), easing: 'cubic-bezier(.45,0,.5,1)' }), K(B, { offset: n(2520) }), K(B, { offset: n(3880), easing: 'cubic-bezier(.3,0,.2,1)' }), K(A, { offset: 1 })], 0, fim);
    vai(ban, [{ zIndex: 5 }, { zIndex: 2 }], 560, 1, 'steps(1,start)');
    vai(ban, [{ zIndex: 2 }, { zIndex: 5 }], 2470, 1, 'steps(1,start)').effect.updateTiming({ fill: 'forwards' });
    const pa = q('.fo-pa'); vai(pa, [{ transform: 'none', offset: 0 }, { transform: 'none', offset: n(1010), easing: 'cubic-bezier(.5,0,.6,1)' }, { transform: 'translateY(130%)', offset: n(1330) }, { transform: 'translateY(130%)', offset: n(1760), easing: 'cubic-bezier(.3,0,.3,1)' }, { transform: 'none', offset: n(2040) }, { transform: 'none', offset: 1 }], 0, fim);
    vai(pa, [{ opacity: 0, offset: 0 }, { opacity: 1, offset: n(260) }, { opacity: 1, offset: n(4120) }, { opacity: 0, offset: n(4380) }, { opacity: 0, offset: 1 }], 0, fim);
    vai(q('.fo-piz'), [{ translate: '0 0' }, { translate: `0 ${-L * .022}px`, offset: .5 }, { translate: '0 0' }], 1010, 170, 'ease-out'); // escorrega e assenta na pedra
    for (const s of ['.fo-lado', '.fo-sob']) vai(q(s), [{ opacity: 0, offset: 0 }, { opacity: 1, offset: n(380) }, { opacity: 1, offset: n(3920) }, { opacity: 0, offset: 1 }], 0, fim);
    vai(tost, [{ opacity: 0 }, { opacity: 1 }], 1050, 1050, 'ease-in');
    vai(pz, [{ scale: '1' }, { scale: '1.035', offset: .7 }, { scale: '1.02' }], 1050, 1000, 'ease-in-out');
    /* a câmera chega perto da boca do forno, o queijo borbulha e ela volta junto com a pá */
    const pt0 = Math.min(1.62, W / g.mw * 1.12); vai(mundo, [{ transform: 'none', offset: 0 }, { transform: 'none', offset: n(820), easing: 'cubic-bezier(.4,0,.2,1)' }, { transform: `scale(${pt0})`, offset: n(1420), easing: 'linear' }, { transform: `scale(${pt0 * 1.04})`, offset: n(1900), easing: 'cubic-bezier(.5,0,.3,1)' }, { transform: 'none', offset: n(2500) }, { transform: 'none', offset: 1 }], 0, fim);
    const rb = sorte(31); for (let i = 0; i < 22; i++) { const e = document.createElement('i'), a = rb() * 6.3, d = Math.sqrt(rb()) * 36, t = 3.6 + rb() * 4.6; e.className = 'fo-bolha'; e.style.cssText = `left:${50 + Math.cos(a) * d - t / 2}%;top:${50 + Math.sin(a) * d - t / 2}%;width:${t}%;height:${t}%`; pz.append(e); vai(e, [{ transform: 'scale(.1)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .6 }, { transform: 'scale(1.25)', opacity: .7, offset: .85 }, { transform: 'scale(.5)', opacity: 0 }], 1180 + i % 11 * 72, 300, 'ease-out'); }
    /* fumaça ao sair */
    for (let i = 0; i < 6; i++) { const e = document.createElement('i'), q0 = L * sb * .34; e.className = 'fo-fuma'; e.style.cssText = `width:${q0}px;height:${q0 * 1.7}px;left:${B[0] - q0 / 2 + (i % 3 - 1) * L * sb * .22}px;top:${B[1] - q0 * 1.5}px`; mundo.append(e); vai(e, [{ transform: 'translateY(26px) scale(.55)', opacity: 0 }, { opacity: .85, offset: .3 }, { transform: `translate(${i % 2 ? 16 : -14}px,${-g.mh * .75}px) scale(1.7)`, opacity: 0 }], 2420 + i * 170, 1250, 'ease-out'); }
    vai(luz, [{ opacity: .35 }, { opacity: 1, offset: .5 }, { opacity: .55 }], 1000, 1200, 'ease-in-out');
    /* o cortador vai e volta sem levantar; cada linha abre junto com a roda */
    const pt = (a, l) => { const t = a * PI / 180, k2 = .47 * L * sb * l; return `translate3d(${(B[0] + Math.cos(t) * k2).toFixed(1)}px,${(B[1] + Math.sin(t) * k2 * B[3]).toFixed(1)}px,0)`; }, tc = 2560, td = 165, qc = [];
    ct.style.setProperty('--q', L * sb * .3 + 'px'); ANG.forEach((a, i) => { const s = i % 2 ? 1 : 1, ida = [-1, -1, -1, -1][i] * s; qc.push([tc + i * td, pt(a, ida)], [tc + i * td + td * .78, pt(a, -ida)]); vai(lin.children[i], [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], tc + i * td, td * .78, 'linear'); });
    const t0c = tc - 130, dc = qc[7][0] + 170 - t0c; vai(ct, [{ transform: qc[0][1] + ' translateY(-90px)', offset: 0 }, ...qc.map(([t, m]) => ({ transform: m, offset: (t - t0c) / dc })), { transform: qc[7][1] + ' translate(120px,-120px)', offset: 1 }], t0c, dc); vai(ct, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .84 }, { opacity: 0 }], t0c, dc); vai(ct.querySelector('.fo-disco'), [{ rotate: '0deg' }, { rotate: '1500deg' }], tc, td * 4, 'linear');
    /* a fatia puxa, o queijo estica e volta */
    vai(fat, [{ opacity: 0 }, { opacity: 1 }], 3215, 1, 'steps(1,start)'); const tp = 3230, dp = 640, qp = (z, u) => [{ ...z, easing: 'cubic-bezier(.2,.7,.3,1)' }, { ...u, offset: .48, easing: 'ease-in-out' }, { ...u, offset: .6, easing: 'cubic-bezier(.5,0,.4,1)' }, z];
    vai(fat, qp({ translate: '0 0' }, { translate: `0 ${PX}px` }), tp, dp); vai(buraco, [{ opacity: 0 }, { opacity: 1, offset: .04 }, { opacity: 1, offset: .96 }, { opacity: 0 }], tp, dp); ban.querySelectorAll('.fo-fio').forEach(e => { vai(e, qp({ transform: 'scale(1.5,.02)' }, { transform: 'scale(.62,1)' }), tp, dp); vai(e, [{ opacity: 0 }, { opacity: 1, offset: .03 }, { opacity: 1, offset: .97 }, { opacity: 0 }], tp, dp); });
    vai(cen, [{ opacity: 1 }, { opacity: 0 }], 4100, 400, 'ease-in').effect.updateTiming({ fill: 'forwards' });
    const f = vai(c, [{ opacity: 1 }, { opacity: 1 }], 0, fim), v = o.veloz || 1, ts = [setTimeout(() => { fg.forca = 2.1; fg.faisca(16); }, 1000 / v), setTimeout(() => { fg.forca = 1.1; }, 1950 / v), setTimeout(() => { fg.faisca(12); try { navigator.vibrate && navigator.vibrate(12); } catch (e) { } }, 2150 / v)];
    const cala = () => { if (!trilha) return; const g2 = trilha; trilha = null; try { g2.gain.setTargetAtTime(0, ctx.currentTime, .05); setTimeout(() => g2.disconnect(), 400); } catch (e) { } };
    const icone = () => { const s = querSom(); bs.setAttribute('aria-label', s ? 'Desligar o som' : 'Ligar o som'); bs.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z"/>${s ? '<path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`; };
    if (o.som) { c.append(bs); icone(); if (querSom()) try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); trilha = som(ctx, ctx.currentTime + .03, v); } catch (e) { } bs.addEventListener('pointerdown', e => e.stopPropagation()); bs.addEventListener('click', e => { e.stopPropagation(); const s = !querSom(); try { localStorage.setItem('pc_forno_som', s ? '1' : '0'); } catch (x) { } if (!s) cala(); icone(); }); }
    const pula = () => an.forEach(a => { try { a.finish(); } catch (e) { } }); c.addEventListener('pointerdown', pula, { once: true });
    return f.finished.catch(() => { }).then(() => { ts.forEach(clearTimeout); fg.para(); cala(); pr.querySelectorAll('.fo-tost,.fo-corte').forEach(e => e.remove()); pr.append(tostado(7), corte()); pr.style.visibility = ''; c.remove(); });
  }

  /* ---------- acompanhamento do pedido: a mesma cena, em faixa ---------- */
  const vistos = new Map(), temPizza = p => p.itens.some(i => { const q = S.produtos.find(x => x.id === i.pid); return q && q.monte === 'pizza'; }) && (typeof modOn !== 'function' || modOn('forno'));
  const FRASE = { recebido: ['Recebemos o seu pedido', 'Assim que a loja aceitar, a pizza vai para o forno'], producao: ['Sua pizza está sendo feita', 'Na mão do pizzaiolo e no calor do forno'], pronto: ['Saiu do forno', 'Agora é só colocar na caixa'], saiu: ['Sua pizza está a caminho', 'Na caixa, quentinha'], entregue: ['Bom apetite!', 'Obrigado por pedir com a gente'] };
  const html = (p, e) => FRASE[e] && temPizza(p) ? `<div class="fo-ac" data-forno="${e}" data-id="${p.id}"><div class="fo-tela" aria-hidden="true"></div><small>Imagem ilustrativa</small><p><b>${FRASE[e][0]}</b><span>${e === 'pronto' && p.modo !== 'entrega' ? 'Pode vir buscar enquanto está quente' : FRASE[e][1]}</span></p></div>` : '';
  const MOTO = marca => `<div class="fo-rua"><div class="fo-ceu"></div><div class="fo-chao"></div><svg class="fo-moto" viewBox="0 0 220 150" aria-hidden="true"><g class="fo-corpo"><path d="M66 112L84 82H132L156 60L168 112" fill="none" stroke="#20242b" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><path d="M78 88Q84 70 104 70H126Q136 72 140 92L150 104H96Q84 104 78 88Z" fill="var(--fc)"/><path d="M144 60L152 46L166 48" fill="none" stroke="#20242b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M150 62L162 58L172 92L160 96Z" fill="var(--fc)"/><circle cx="164" cy="64" r="6" fill="#ffe9a8"/><path d="M80 72H122" stroke="#20242b" stroke-width="8" stroke-linecap="round"/>
    <path d="M100 68L118 72L134 98L146 100" fill="none" stroke="#2b3a55" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M98 66Q96 40 112 34Q124 34 124 46L122 68Z" fill="#e9edf2"/><path d="M116 42L134 56L152 50" fill="none" stroke="#e9edf2" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="120" cy="20" r="14" fill="var(--fc)"/><path d="M122 14H134Q135 24 128 28H120Z" fill="#20242b"/>
    <rect x="40" y="26" width="50" height="46" rx="5" fill="var(--fc)"/><rect x="40" y="26" width="50" height="10" rx="5" fill="rgba(0,0,0,.25)"/>${marca.logo ? `<image href="${esc(marca.logo)}" x="51" y="38" width="28" height="30" preserveAspectRatio="xMidYMid meet"/>` : `<text x="65" y="62" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">${esc((marca.nome || 'P').charAt(0))}</text>`}</g>
    ${[66, 168].map(x => `<g transform="translate(${x} 116)"><g class="fo-roda"><circle r="20" fill="#15181d"/><circle r="12" fill="#c9ced6"/><path d="M-12 0H12M0-12V12" stroke="#15181d" stroke-width="3"/></g></g>`).join('')}</svg></div>`;
  function monta(el) {
    const id = el.dataset.id, e = el.dataset.forno, tl = el.querySelector('.fo-tela'), W = tl.clientWidth, H = tl.clientHeight; if (!W) return;
    const ja = vistos.get(id); if (ja && ja.e === e && ja.W === W) { tl.replaceChildren(...ja.nos); if (ja.fg && ja.fg.parado) ja.fg.liga(); return; }
    if (ja && ja.fg) ja.fg.para(); const reg = { e, W, nos: [], fg: null };
    if (e === 'saiu') { tl.innerHTML = MOTO({ nome: S.loja.nome, logo: typeof im === 'function' ? im('logo') : '' }); tl.style.setProperty('--fc', S.loja.cor || window.PC_MARCA_COR || '#b3261e'); reg.nos = [...tl.childNodes]; vistos.set(id, reg); return; }
    const pedido = () => { const ped = S.pedidos.find(x => String(x.id) === id), it = ped && ped.itens.find(i => PCMonte.prato && PCMonte.prato(i)); return it && PCMonte.prato(it, 300); };
    if (e === 'entregue') { /* a caixa abre na mesa de casa */
      const w = Math.min(W * .52, H * .86), logo = typeof im === 'function' ? im('logo') : '', pz = pedido(), cor = (window.PCEmbala && PCEmbala.cores[S.loja.embCor || 'kraft']) || ['#c99a63', '#b98a54', '#a3763f', '#8c6231', '#2b1a0e']; tl.innerHTML = `<div class="fo-mesa"><div class="fo-cx" style="--w:${w}px;--k1:${cor[0]};--k2:${cor[1]};--k3:${cor[2]};--k4:${cor[3]};--kt:${cor[4]}"><div class="fo-som2"></div><div class="fo-base"><div class="fo-poe"></div></div><div class="fo-tam"><div class="fo-in">${logo ? `<img src="${esc(logo)}" alt="">` : ''}</div><div class="fo-out">${logo ? `<img src="${esc(logo)}" alt="">` : `<b>${esc(S.loja.nome)}</b>`}</div></div></div></div><div class="fo-fumo"><i></i><i></i><i></i></div>`;
      const po = tl.querySelector('.fo-poe'); if (pz) { pz.style.cssText = `width:300px;height:300px;transform:scale(${w * .93 / 300});transform-origin:0 0`; pz.append(tostado(3), corte()); po.append(pz); } else po.innerHTML = `<img src="${foto('capa-pizza')}" alt="" style="width:100%">`;
      if (!calmo()) tl.querySelector('.fo-tam').animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(0deg)', offset: .3, easing: 'cubic-bezier(.5,0,.2,1)' }, { transform: 'rotateX(63deg)', offset: .88 }, { transform: 'rotateX(57deg)' }], { duration: 1700, fill: 'backwards' }), tl.querySelector('.fo-out').animate([{ opacity: 1 }, { opacity: 1, offset: .53 }, { opacity: 0, offset: .54 }, { opacity: 0 }], { duration: 1700 });
      reg.nos = [...tl.childNodes]; vistos.set(id, reg); return;
    }
    const g = medidas(W, H, 1), k = Math.min(2, devicePixelRatio || 1), parado = calmo(), fr = frente(g, k), L = 300; let caixa = pedido(); if (caixa) caixa.style.cssText = `width:${L}px;height:${L}px;transform:none`; else { caixa = document.createElement('div'); caixa.className = 'fo-foto'; caixa.innerHTML = `<img src="${foto('capa-pizza')}" alt="">`; } const ban = bandeja(L, caixa), cru = e === 'recebido', tost = tostado(3); caixa.append(tost); tost.style.opacity = cru ? 0 : 1; if (e === 'pronto') caixa.append(corte()); fr.style.zIndex = 3;
    const sd = g.mw * .6 / L, D = [g.cx, g.my - g.mh * .15, sd, .32], B = [g.cx, g.my + (H - g.my) * .42, sd * 1.3, .4]; tl.replaceChildren(fundo(g, k)); reg.fg = fogo(g); if (parado) setTimeout(() => reg.fg.para(), 400); reg.fg.forca = e === 'producao' ? 1.5 : .8; tl.append(reg.fg.c, fr, ban);
    const pa = ban.querySelector('.fo-pa'), op = d => ({ duration: d, fill: 'both', easing: 'cubic-bezier(.45,0,.35,1)' }), entra = ja && ja.e === 'recebido' && e === 'producao', tira = ja && ja.e === 'producao' && e === 'pronto';
    ban.style.transform = T(...(e === 'producao' ? D : B)); ban.style.zIndex = e === 'producao' ? 2 : 5; if (e === 'producao') pa.style.transform = 'translateY(160%)';
    if (!parado && entra) { ban.animate([{ transform: T(...B), zIndex: 5 }, { transform: T(...D), zIndex: 2 }], op(900)); pa.animate([{ transform: 'none' }, { transform: 'none', offset: .55 }, { transform: 'translateY(160%)' }], op(1600)); tost.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 6000, fill: 'both' }); }
    if (!parado && tira) { ban.animate([{ transform: T(...D), zIndex: 2 }, { transform: T(...D), zIndex: 2, offset: .4 }, { transform: T(...B), zIndex: 5 }], op(1500)); pa.animate([{ transform: 'translateY(160%)' }, { transform: 'none', offset: .4 }, { transform: 'none' }], op(1500)); setTimeout(() => reg.fg.faisca(14), 620); }
    if (e === 'producao' && !parado) { const kp = [], kr = [], sv = () => ({ transform: 'translateY(160%)' }); for (let i = 0; i < 4; i++) { const b = i / 4, f = x => b + x / 4; kp.push({ ...sv(), offset: b }, { ...sv(), offset: f(.5), easing: 'cubic-bezier(.2,.7,.2,1)' }, { transform: 'none', offset: f(.62) }, { transform: 'none', offset: f(.8), easing: 'cubic-bezier(.5,0,.8,.5)' }, { ...sv(), offset: f(.93) }); kr.push({ rotate: i * 90 + 'deg', offset: b }, { rotate: i * 90 + 'deg', offset: f(.63), easing: 'ease-in-out' }, { rotate: (i + 1) * 90 + 'deg', offset: f(.79) }); } kp.push({ ...sv(), offset: 1 }); kr.push({ rotate: '360deg', offset: 1 }); const op2 = { duration: 26000, iterations: Infinity, delay: entra ? 1700 : 0 }; pa.animate(kp, op2); caixa.animate(kr, op2); }
    if (!parado && ja) tl.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' });
    if (e === 'pronto' && !parado) tl.insertAdjacentHTML('beforeend', '<div class="fo-fumo"><i></i><i></i><i></i></div>');
    reg.nos = [...tl.childNodes]; vistos.set(id, reg);
  }
  const olha = () => document.querySelectorAll('.fo-ac').forEach(el => { if (!el._ok) { el._ok = 1; monta(el); } });
  const comeca = () => { const a = document.getElementById('app'); if (a) new MutationObserver(olha).observe(a, { childList: true, subtree: true }); olha(); };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', comeca) : comeca();

  const css = document.createElement('style'); css.textContent = `
.fo-camada{position:fixed;inset:0;z-index:69;overflow:hidden}.fo-cen{position:absolute;inset:0;background:#120a07;transform-origin:50% 55%}
.fo-mundo{position:absolute;inset:0;will-change:transform}.fo-bolha{position:absolute;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fffbe6,#ffe39a 45%,rgba(226,150,40,.75) 80%,rgba(180,90,10,.15));opacity:0}
.fo-fuma{position:absolute;z-index:7;opacity:0;pointer-events:none;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.36),transparent)}
.fo-mesa{position:absolute;inset:0;display:grid;place-items:center;perspective:760px;background:radial-gradient(ellipse at 50% 58%,rgba(255,214,150,.34),transparent 62%),repeating-linear-gradient(90deg,rgba(0,0,0,.26) 0 2px,transparent 2px 74px),repeating-linear-gradient(90deg,rgba(255,220,170,.05) 0 7px,transparent 7px 19px),linear-gradient(#5b3620,#7a4a2b)}
.fo-cx{position:relative;width:var(--w);height:var(--w);transform:translateY(22%) rotateX(52deg);transform-style:preserve-3d}.fo-cx>div{position:absolute;inset:0}.fo-cx .fo-som2{inset:-6%;top:4%;background:rgba(0,0,0,.5);filter:blur(9px)}.fo-base{background:linear-gradient(var(--k4),var(--k3));box-shadow:inset 0 0 0 calc(var(--w)*.022) var(--k2),0 calc(var(--w)*.07) 0 var(--k3)}.fo-poe{position:absolute;left:3.5%;top:3.5%;width:93%;height:93%}
.fo-cx .fo-tam{transform-origin:50% 0;transform:rotateX(57deg)}.fo-tam>div{position:absolute;inset:0}.fo-out{display:grid;place-items:center;background:linear-gradient(165deg,var(--k1),var(--k2))}.fo-out img{width:46%;border-radius:8%}.fo-out b{color:var(--kt);font:800 calc(var(--w)*.12)/1.05 Archivo,system-ui,sans-serif;text-align:center;padding:0 8%}.fo-out{opacity:0}.fo-in img{width:40%;border-radius:8%;transform:scaleY(-1)}.fo-in{display:grid;place-items:center;background:linear-gradient(var(--k2),var(--k3));box-shadow:inset 0 0 0 calc(var(--w)*.018) var(--k3)}
.fo-c{position:absolute;left:0;top:0;width:100%;height:100%}.fo-fogo{position:absolute;z-index:1;pointer-events:none}
.fo-luz{position:absolute;pointer-events:none;background:radial-gradient(closest-side,rgba(255,150,50,.34),transparent);opacity:.35}
.fo-ban{position:absolute;left:0;top:0;width:0;height:0;z-index:5;will-change:transform}.fo-piz,.fo-img,.fo-lado,.fo-sob{position:absolute;width:var(--L);height:var(--L);left:calc(var(--L)/-2);top:calc(var(--L)/-2)}.fo-piz>*{left:0;top:0}
.fo-img{position:absolute!important}.fo-img img{max-width:none}.fo-foto img{display:block;width:100%;height:100%;object-fit:contain}
.fo-lado{border-radius:50%;background:#9a5a22;box-shadow:inset 0 calc(var(--L)*-.03) calc(var(--L)*.03) #5a2d0c;transform:translateY(5.5%) scale(.955)}
.fo-sob{border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.62) 70%,transparent);transform:translateY(11%) scale(1.12)}
.fo-pa{position:absolute;width:calc(var(--L)*1.14);height:auto;left:calc(var(--L)*-.57);top:calc(var(--L)*-.6)}
.fo-placa{position:absolute;z-index:4;translate:-50% -50%}.fo-placa img{display:block;height:var(--q);max-width:70vw;border-radius:calc(var(--q)*.2);box-shadow:0 0 0 calc(var(--q)*.035) #2a1710,0 calc(var(--q)*.09) calc(var(--q)*.16) rgba(0,0,0,.6)}.fo-placa b{display:block;max-width:72vw;padding:.4em .8em;border-radius:12px;background:#2a1710;color:#ffe9cf;font:800 calc(var(--q)*.26)/1.1 Archivo,system-ui,sans-serif;text-align:center;box-shadow:0 8px 14px rgba(0,0,0,.5)}
.fo-corte{position:absolute;inset:0;pointer-events:none}.fo-corte i{position:absolute;left:3%;width:94%;top:calc(50% - .5%);height:1%;background:linear-gradient(rgba(58,20,4,.8) 60%,rgba(255,226,160,.75))}
.fo-buraco{position:absolute;inset:0;width:var(--L);height:var(--L);clip-path:polygon(50% 50%,69.5% 97.200%,60% 99.500%,50% 100%,40% 99.500%,30.500% 97.200%);background:linear-gradient(#8a5a30 50%,#b98650);opacity:0}.fo-fatia{clip-path:polygon(50% 50%,70.200% 98.800%,60% 102%,50% 103%,40% 102%,29.800% 98.800%);opacity:0}
.fo-fio{position:absolute;opacity:0;transform-origin:50% 0;background:linear-gradient(90deg,#f0c25a,#ffe9ac 45%,#e9b14a);clip-path:polygon(-60% 0,160% 0,100% 5%,74% 15%,62% 38%,59% 62%,70% 84%,96% 95%,160% 100%,-60% 100%,8% 95%,30% 82%,42% 60%,40% 36%,24% 14%,0 5%)}
.fo-ct{position:absolute;left:0;top:0;width:0;height:0;z-index:6;opacity:0;pointer-events:none}.fo-cort{position:absolute;width:var(--q);left:calc(var(--q)*-.5);bottom:0;height:auto;overflow:visible;filter:drop-shadow(0 5px 4px rgba(0,0,0,.4))}.fo-disco{transform-origin:60px 125px}
.mt .fo-som{color:#fff}.fo-som{position:absolute;right:12px;top:calc(12px + env(safe-area-inset-top,0px));z-index:9;width:48px;height:48px;border-radius:50%;border:0;padding:0;display:grid;place-items:center;background:rgba(18,10,7,.72);color:#fff}.fo-som svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.fo-tost{position:absolute;inset:0;width:100%!important;height:100%!important;border-radius:50%;pointer-events:none}
.fo-ac{position:relative;margin:10px 0 12px;border-radius:16px;overflow:hidden;background:#160c08;color:#fff}.fo-tela{position:relative;height:190px;overflow:hidden}.fo-ac p{margin:0;padding:10px 14px 12px;display:grid;gap:1px;line-height:1.3}.fo-ac p span{font-size:14px;color:#dccfc7}
.fo-ac>small{position:absolute;right:10px;top:8px;z-index:7;font-size:11.5px;padding:2px 7px;border-radius:7px;background:rgba(18,10,7,.78);color:#fff}
@media (min-width:900px){.fo-tela{height:230px}}
.fo-fumo{position:absolute;inset:0;z-index:6;pointer-events:none}.fo-fumo i{position:absolute;left:44%;bottom:22%;width:46px;height:80px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.3),transparent);opacity:0;animation:foFumo 3s 1.3s ease-out infinite}.fo-fumo i:nth-child(2){left:52%;animation-delay:2.1s}.fo-fumo i:nth-child(3){left:36%;animation-delay:2.9s}@keyframes foFumo{0%{opacity:0;transform:translateY(16px) scale(.6)}30%{opacity:.9}100%{opacity:0;transform:translate(10px,-86px) scale(1.5)}}
.fo-rua{position:absolute;inset:0;overflow:hidden;background:linear-gradient(#16223b,#3d3a56 62%,#2b2a33 62%)}.fo-ceu{position:absolute;left:0;bottom:38%;width:200%;height:46%;background:repeating-linear-gradient(90deg,#0f182b 0 46px,transparent 46px 58px,#131d33 58px 92px,transparent 92px 100px);-webkit-mask-image:linear-gradient(#0000 0,#000 24%);mask-image:linear-gradient(#0000 0,#000 24%);animation:foRua 9s linear infinite}
.fo-chao{position:absolute;left:0;bottom:12%;width:200%;height:4px;background:repeating-linear-gradient(90deg,#e8d9a0 0 34px,transparent 34px 60px);animation:foRua2 .5s linear infinite}@keyframes foRua{to{transform:translateX(-200px)}}@keyframes foRua2{to{transform:translateX(-60px)}}
.fo-moto{position:absolute;left:50%;bottom:14%;height:76%;translate:-50% 0;filter:drop-shadow(0 6px 5px rgba(0,0,0,.45))}.fo-corpo{animation:foBalanca .34s ease-in-out infinite alternate}@keyframes foBalanca{to{transform:translateY(-1.800px)}}.fo-roda{animation:foRoda .5s linear infinite}@keyframes foRoda{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.fo-ac *{animation:none!important}}
`; document.head.append(css);
  window.PCForno = { bancada, pa: PA, assa, html, som, fim: FIM };
})();
