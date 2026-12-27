// Cérebro HR · palco: o cérebro de pontos em 3D, os fios até cada sistema e os pulsos. Só desenho, sem dados.
const TAU = Math.PI * 2;
let semente = 7; const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
// Superfície de um hemisfério: largo em cima, chato embaixo, com o lobo da frente mais baixo
function casca(lado, u, v, dobra = 1) {   // u: volta de lado, v: de cima para baixo
  const st = Math.sin(v), x0 = Math.abs(Math.cos(u) * st), z0 = Math.sin(u) * st, y0 = Math.cos(v);
  const r = 1 + .045 * dobra * Math.sin(9 * u + 5 * Math.sin(3 * v)) * st + .03 * dobra * Math.sin(13 * v + 3 * Math.cos(4 * u));
  let x = x0 * .62 * r + .035, y = y0 * .66 * r, z = z0 * .92 * r;
  if (y < 0) y *= .62; if (z > .4) y -= (z - .4) * .18; if (z < -.5) y += (z + .5) * .12;
  return [lado * x, y, z];
}
function modelo() {
  semente = 7; const P = [], L = [], F = [];
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 215; i++) P.push(casca(lado, rnd() * Math.PI - Math.PI / 2, Math.acos(1 - 2 * rnd())));
    for (let i = 0; i < 17; i++) {   // dobras: linhas que serpenteiam pela casca
      let u = rnd() * 2.7 - 1.35, v = .3 + rnd() * 2, a = rnd() * TAU; const l = [];
      for (let k = 0; k < 26; k++) { l.push(casca(lado, u, v, 1.3)); a += Math.sin(k * .7 + i) * .55; u += Math.cos(a) * .062; v += Math.sin(a) * .062; u = Math.max(-1.5, Math.min(1.5, u)); v = Math.max(.15, Math.min(2.75, v)); }
      F.push(l);
    }
  }
  for (let i = 0; i < 46; i++) { const a = rnd() * TAU, b = Math.acos(1 - 2 * rnd()); P.push([Math.sin(b) * Math.cos(a) * .36, -.42 + Math.cos(b) * .17, -.6 + Math.sin(b) * Math.sin(a) * .24]); }   // cerebelo
  for (let i = 0; i < 18; i++) { const a = rnd() * TAU, h = rnd(); P.push([Math.cos(a) * .085, -.42 - h * .42, -.24 - h * .14 + Math.sin(a) * .085]); }   // tronco
  P.forEach((p, i) => P.map((q, j) => [j, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2]).filter(x => x[0] > i && x[1] < .034).sort((a, b) => a[1] - b[1]).slice(0, 3).forEach(x => L.push([i, x[0]])));
  const de = P.map(() => { const a = rnd() * TAU, b = Math.acos(1 - 2 * rnd()), r = 2 + rnd() * 1.6; return [Math.sin(b) * Math.cos(a) * r, Math.cos(b) * r, Math.sin(b) * Math.sin(a) * r]; });
  return { P, L, F, de };
}
let M = null;
const brilho = cor => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(.22, cor); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return c; };
const AZ = [108, 170, 255], sp = {};

// fios(): [{ x, y, f (pulsos por segundo), mal }] em pixels do canvas; centro(): { x, y, r }
export function palco(cv, { fios = () => [], centro, nasce = true } = {}) {
  M = M || modelo(); sp.az = sp.az || brilho('rgba(90,160,255,.95)'); sp.vm = sp.vm || brilho('rgba(255,96,96,.95)');
  const cx = cv.getContext('2d'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, raf = 0, ang = .75, inc = .16, alvo = null, vel = .16, zoom = 1, zoomA = 1, ini = performance.now(), ult = 0, visto = true, morto = false, onda = -9, pulsos = [], puxa = null;
  const mede = () => { const b = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!b.width) return; w = b.width; h = b.height; cv.width = w * d; cv.height = h * d; cx.setTransform(d, 0, 0, d, 0, 0); if (calmo) quadro(performance.now()); };
  const onde = () => centro ? centro(w, h) : { x: w / 2, y: h / 2, r: Math.min(w, h) * .36 };
  function quadro(t) {
    const dt = Math.min(.05, (t - ult) / 1000 || 0); ult = t; const s = (t - ini) / 1000, g = calmo || !nasce ? 1 : Math.min(1, s / 1.7), ent = 1 - (1 - g) ** 4, c = onde();
    if (alvo != null && !puxa) ang += (alvo - ang) * Math.min(1, dt * 1.6); else if (!puxa && !calmo) ang += dt * vel; zoom += (zoomA - zoom) * Math.min(1, dt * 1.8);
    const R = c.r * zoom * (calmo ? 1 : 1 + Math.sin(s * 1.5) * .008), ca = Math.cos(ang), sa = Math.sin(ang), ci = Math.cos(inc), si = Math.sin(inc);
    const pj = p => { const x = p[0] * ca + p[2] * sa, z = p[2] * ca - p[0] * sa, y = p[1] * ci - z * si, z2 = z * ci + p[1] * si, k = 3.4 / (3.4 - z2); return [c.x + x * R * k, c.y - y * R * k, z2]; };
    cx.clearRect(0, 0, w, h); cx.globalCompositeOperation = 'lighter';
    const h0 = cx.createRadialGradient(c.x, c.y, 0, c.x, c.y, R * 1.5); h0.addColorStop(0, `rgba(50,105,210,${.26 * ent})`); h0.addColorStop(1, 'rgba(20,50,120,0)'); cx.fillStyle = h0; cx.fillRect(0, 0, w, h);
    // fios até os sistemas
    const fs = fios(), cur = f => { const mx = (f.x + c.x) / 2, dy = f.y - c.y, dx = f.x - c.x, l = Math.hypot(dx, dy) || 1, ex = c.x + dx / l * R * .5, ey = c.y + dy / l * R * .42; return Math.abs(dy) > Math.abs(dx) * 1.1 ? [f.x, f.y, f.x, (f.y + ey) / 2, ex, (f.y + ey) / 2, ex, ey] : [f.x, f.y, mx, f.y, mx, ey, ex, ey]; };
    fs.forEach((f, i) => { const b = cur(f); cx.strokeStyle = f.mal ? 'rgba(255,110,110,.5)' : `rgba(110,165,255,${.3 * ent})`; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(b[0], b[1]); cx.bezierCurveTo(b[2], b[3], b[4], b[5], b[6], b[7]); cx.stroke();
      if (!calmo && !f.mal && g >= 1 && Math.random() < dt * f.f) pulsos.push({ i, t: 0, v: .55 + Math.random() * .3 }); });
    pulsos = pulsos.filter(p => (p.t += dt * p.v) < 1 && fs[p.i]); if (pulsos.length > 60) pulsos.length = 60;
    pulsos.forEach(p => { const b = cur(fs[p.i]); for (let k = 0; k < 5; k++) { const q = Math.max(0, p.t - k * .022), m = 1 - q, x = m ** 3 * b[0] + 3 * m * m * q * b[2] + 3 * m * q * q * b[4] + q ** 3 * b[6], y = m ** 3 * b[1] + 3 * m * m * q * b[3] + 3 * m * q * q * b[5] + q ** 3 * b[7], z = 11 - k * 1.8; cx.globalAlpha = .95 - k * .19; cx.drawImage(sp.az, x - z / 2, y - z / 2, z, z); } if (p.t > .97) onda = Math.max(onda, s - .25); }); cx.globalAlpha = 1;
    // dobras
    const luz = Math.max(0, 1 - (s - onda) / .9);
    M.F.forEach((l, i) => { const q = l.map(pj), z = q[13][2], a = Math.max(0, (.13 + .3 * (z + .9) / 1.8 + luz * .1)) * Math.max(0, (g - .55) / .45); if (a < .02) return; cx.strokeStyle = `rgba(${AZ},${a})`; cx.lineWidth = z > 0 ? 1.5 : .8; cx.beginPath(); q.forEach((p, k) => k ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.stroke();
      if (calmo) return; const u = (s * .32 + i * .137) % 1.6; if (u < 1 && z > -.1) { const p = q[Math.floor(u * 25)]; cx.globalAlpha = g; cx.drawImage(sp.az, p[0] - 5, p[1] - 5, 10, 10); cx.globalAlpha = 1; } });
    // rede de pontos
    const Q = M.P.map((p, i) => pj(ent >= 1 ? p : p.map((x, k) => M.de[i][k] + (x - M.de[i][k]) * ent)));
    if (g > .6) { cx.lineWidth = .6; for (const [a, b] of M.L) { const z = (Q[a][2] + Q[b][2]) / 2; cx.strokeStyle = `rgba(${AZ},${Math.max(.03, .1 + .16 * z) * (g - .6) / .4})`; cx.beginPath(); cx.moveTo(Q[a][0], Q[a][1]); cx.lineTo(Q[b][0], Q[b][1]); cx.stroke(); } }
    Q.forEach((q, i) => { const p = (q[2] + 1) / 2, pis = calmo ? 0 : Math.max(0, Math.sin(s * 1.3 + i * 2.4)) ** 14, z = 1.5 + p * 2.6 + pis * 6; cx.globalAlpha = Math.max(.12, Math.min(1, .15 + p * .7 + pis)); cx.drawImage(sp.az, q[0] - z, q[1] - z, z * 2, z * 2); });
    cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
  }
  const anda = t => { raf = 0; if (morto) return; if (!cv.isConnected) return api.fim(); quadro(t); if (visto && !document.hidden && !calmo) raf = requestAnimationFrame(anda); };
  const liga = () => { if (!raf && !morto) { ult = performance.now(); raf = requestAnimationFrame(anda); } };
  const ro = new ResizeObserver(() => { mede(); liga(); }), io = new IntersectionObserver(e => { visto = e[0].isIntersecting; if (visto) liga(); });
  ro.observe(cv); io.observe(cv); document.addEventListener('visibilitychange', liga);
  cv.addEventListener('pointerdown', e => { puxa = { x: e.clientX, a: ang }; cv.setPointerCapture?.(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (puxa) { ang = puxa.a + (e.clientX - puxa.x) * .009; if (calmo) quadro(performance.now()); } });
  ['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, () => { puxa = null; alvo = null; }));
  const api = { gira: (a, z = 1) => { alvo = a; zoomA = z; onda = (performance.now() - ini) / 1000; if (calmo) { ang = a; zoom = z; quadro(performance.now()); } }, solta: () => { alvo = null; zoomA = 1; }, fim() { morto = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', liga); } };
  mede(); liga(); return api;
}
