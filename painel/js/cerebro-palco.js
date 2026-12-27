// Cérebro HR · palco: o cérebro de pontos em 3D e, dentro dele, um neurônio por loja, cobrança, banco ou endereço. Dá para girar, aproximar e tocar. Só desenho, sem dados.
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
const AZ = [108, 170, 255], sp = {}, CORES = { az: '90,160,255', vd: '61,214,140', am: '245,180,80', vm: '255,96,96', cz: '150,165,190' };
// Lugar de cada neurônio na casca: espalhados por igual (espiral áurea), sempre no mesmo ponto para a mesma ordem
const lugar = (i, n) => { const y = n < 2 ? .35 : .92 - 1.35 * (i + .5) / n, a = i * 2.39996 + .6, lado = Math.cos(a) >= 0 ? 1 : -1, p = casca(lado, Math.asin(Math.max(-1, Math.min(1, Math.sin(a)))), Math.acos(Math.max(-1, Math.min(1, y))), .4); return p.map(x => x * 1.05); };
const volta = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;

// fios(): [{ x, y, f (pulsos por segundo), mal }] em pixels do canvas; centro(): { x, y, r }
// neuronios(lista): [{ id, nome, tam 0 a 1, cor, f (pulsos por segundo) }]; toque(id ou '') avisa o que foi tocado
export function palco(cv, { fios = () => [], centro, nasce = true, toque } = {}) {
  M = M || modelo(); sp.az = sp.az || brilho('rgba(90,160,255,.95)'); for (const k in CORES) if (!sp[k] || k !== 'az') sp[k] = sp[k] || brilho(`rgba(${CORES[k]},.95)`);
  const cx = cv.getContext('2d'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, raf = 0, ang = .75, inc = .16, incA = .16, foco = '', marca = null, dedos = new Map(), pinca = 0, inercia = 0, andou = 0, cx0 = null, NE = [], caixas = [], alvo = null, vel = .16, zoom = 1, zoomA = 1, ini = performance.now(), ult = 0, visto = true, morto = false, onda = -9, pulsos = [], puxa = null;
  const mede = () => { const b = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!b.width) return; w = b.width; h = b.height; cv.width = w * d; cv.height = h * d; cx.setTransform(d, 0, 0, d, 0, 0); if (calmo) quadro(performance.now()); };
  const onde = () => centro ? centro(w, h, !!foco) : { x: w / 2, y: h / 2, r: Math.min(w, h) * .36 };
  function quadro(t) {
    const dt = Math.min(.05, (t - ult) / 1000 || 0); ult = t; const s = (t - ini) / 1000, C1 = onde(), pas = calmo ? 1 : Math.min(1, dt * 3.2); cx0 = cx0 ? { x: cx0.x + (C1.x - cx0.x) * pas, y: cx0.y + (C1.y - cx0.y) * pas, r: cx0.r + (C1.r - cx0.r) * pas } : C1; const g = calmo || !nasce ? 1 : Math.min(1, s / 1.7), ent = 1 - (1 - g) ** 4, c = cx0;
    if (alvo != null && !puxa) { ang += volta(alvo - ang) * Math.min(1, dt * 3.4); inc += (incA - inc) * Math.min(1, dt * 3.4); } else if (!puxa && !calmo) { inercia *= .94; ang += dt * vel * (marca ? .35 : 1) + inercia; inc += (.16 - inc) * Math.min(1, dt * .25); } zoom += (zoomA - zoom) * Math.min(1, dt * 3.2);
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
    const som = NE.length ? .5 : 1;   // com neurônios, o tecido do cérebro fica ao fundo
    // dobras
    const luz = Math.max(0, 1 - (s - onda) / .9);
    M.F.forEach((l, i) => { const q = l.map(pj), z = q[13][2], a = Math.max(0, (.13 + .3 * (z + .9) / 1.8 + luz * .1)) * Math.max(0, (g - .55) / .45); if (a < .02) return; cx.strokeStyle = `rgba(${AZ},${a * (som + .15)})`; cx.lineWidth = z > 0 ? 1.5 : .8; cx.beginPath(); q.forEach((p, k) => k ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.stroke();
      if (calmo) return; const u = (s * .32 + i * .137) % 1.6; if (u < 1 && z > -.1) { const p = q[Math.floor(u * 25)]; cx.globalAlpha = g; cx.drawImage(sp.az, p[0] - 5, p[1] - 5, 10, 10); cx.globalAlpha = 1; } });
    // rede de pontos
    const Q = M.P.map((p, i) => pj(ent >= 1 ? p : p.map((x, k) => M.de[i][k] + (x - M.de[i][k]) * ent)));
    if (g > .6) { cx.lineWidth = .6; for (const [a, b] of M.L) { const z = (Q[a][2] + Q[b][2]) / 2; cx.strokeStyle = `rgba(${AZ},${Math.max(.03, .1 + .16 * z) * (g - .6) / .4})`; cx.beginPath(); cx.moveTo(Q[a][0], Q[a][1]); cx.lineTo(Q[b][0], Q[b][1]); cx.stroke(); } }
    Q.forEach((q, i) => { const p = (q[2] + 1) / 2, pis = calmo ? 0 : Math.max(0, Math.sin(s * 1.3 + i * 2.4)) ** 14, z = 1.5 + p * 2.6 + pis * 6; cx.globalAlpha = Math.max(.12, Math.min(1, .15 + p * .7 + pis)) * som; cx.drawImage(sp.az, q[0] - z, q[1] - z, z * 2, z * 2); });
    cx.globalAlpha = 1;
    if (NE.length) neuros(pj, s, dt, g, c, R); cx.globalCompositeOperation = 'source-over'; if (NE.length) nomes();
  }
  function neuros(pj, s, dt, g, c, R) {
    const nuc = pj([0, .02, 0]); if (g < .8) { NE.forEach(n => { n.q = null; }); return; }
    for (const n of NE) {
      n.v = calmo ? 1 : Math.min(1, n.v + dt * 1.6); const q = n.q = pj(n.p.map(x => x * (.3 + .7 * (1 - (1 - n.v) ** 3)))), fora = marca && !marca.has(n.id) || foco && foco !== n.id, luz = Math.max(.16, Math.min(1, .55 + q[2] * .7)) * (fora ? .28 : 1) * n.v;
      // o fio que liga o neurônio ao centro, com pulsos conforme o movimento de verdade
      cx.strokeStyle = `rgba(${CORES[n.cor]},${.55 * luz})`; cx.lineWidth = foco === n.id ? 2 : 1.1; const mx = (q[0] + nuc[0]) / 2 + (q[1] - nuc[1]) * .16, my = (q[1] + nuc[1]) / 2 - (q[0] - nuc[0]) * .16; cx.beginPath(); cx.moveTo(nuc[0], nuc[1]); cx.quadraticCurveTo(mx, my, q[0], q[1]); cx.stroke();
      if (!calmo && Math.random() < dt * n.f) n.pu.push(0); n.pu = n.pu.map(k => k + dt * .9).filter(k => k < 1);
      for (const k of n.pu) { const m = 1 - k, x = m * m * q[0] + 2 * m * k * mx + k * k * nuc[0], y = m * m * q[1] + 2 * m * k * my + k * k * nuc[1]; cx.globalAlpha = luz; cx.drawImage(sp[n.cor], x - 4.5, y - 4.5, 9, 9); }
      const bate = calmo ? 0 : Math.max(0, Math.sin(s * (1.2 + n.f) + n.fase)) ** 6, z = (15 + n.tam * 19) * (1 + bate * .16) * (.8 + zoom * .2) * (foco === n.id ? 1.35 : 1) + n.fa * 22; n.fa = Math.max(0, n.fa - dt * .7); n.z = z;
      cx.globalAlpha = luz; cx.drawImage(sp[n.cor], q[0] - z, q[1] - z, z * 2, z * 2); cx.fillStyle = `rgba(${CORES[n.cor]},1)`; cx.beginPath(); cx.arc(q[0], q[1], z * .26, 0, TAU); cx.fill();
      if (foco === n.id || n.fa > 0) { const k = calmo ? .5 : n.fa > 0 ? 1 - n.fa : s * .8 % 1; cx.globalAlpha = 1 - k; cx.strokeStyle = `rgba(${CORES[n.cor]},1)`; cx.lineWidth = 1.6; cx.beginPath(); cx.arc(q[0], q[1], z * (.7 + k * 1.5), 0, TAU); cx.stroke(); }
      cx.globalAlpha = 1;
    }
  }
  function nomes() {   // só os da frente, sem um cobrir o outro
    caixas = []; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    for (const n of NE.filter(n => n.q && (foco ? foco === n.id : n.q[2] > .12 && (!marca || marca.has(n.id)))).sort((a, b) => (b.tam + b.q[2] * .6 + (b.cor === 'vm' ? .5 : 0)) - (a.tam + a.q[2] * .6 + (a.cor === 'vm' ? .5 : 0)))) {
      if (caixas.length >= (w > 700 ? 9 : 6)) break; cx.font = `${foco ? 700 : 600} ${foco ? 14 : 12.5}px Archivo, system-ui, sans-serif`; const tx = n.nome.length > 20 ? n.nome.slice(0, 19) + '…' : n.nome, l = cx.measureText(tx).width + 14, x = Math.max(l / 2 + 4, Math.min(w - l / 2 - 4, n.q[0])), y = n.q[1] + n.z * .5 + 14, b = [x - l / 2, y - 11, x + l / 2, y + 11];
      if (y > h - 8 || caixas.some(k => b[0] < k[2] && b[2] > k[0] && b[1] < k[3] && b[3] > k[1])) continue; caixas.push(b); cx.fillStyle = 'rgba(7,10,17,.72)'; cx.beginPath(); cx.roundRect(b[0], b[1], l, 22, 8); cx.fill(); cx.fillStyle = '#fff'; cx.fillText(tx, x, y + .5);
    }
  }
  const anda = t => { raf = 0; if (morto) return; if (!cv.isConnected) return api.fim(); quadro(t); if (visto && !document.hidden && !calmo) raf = requestAnimationFrame(anda); };
  const liga = () => { if (!raf && !morto) { ult = performance.now(); raf = requestAnimationFrame(anda); } };
  const ro = new ResizeObserver(() => { mede(); liga(); }), io = new IntersectionObserver(e => { visto = e[0].isIntersecting; if (visto) liga(); });
  ro.observe(cv); io.observe(cv); document.addEventListener('visibilitychange', liga);
  const aqui = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }, vao = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  cv.addEventListener('pointerdown', e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); andou = 0; inercia = 0; if (dedos.size === 2) { pinca = vao() / zoomA; puxa = null; } else puxa = { x: e.clientX, y: e.clientY, a: ang, i: inc, u: e.clientX }; cv.setPointerCapture?.(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (!dedos.has(e.pointerId)) { if (toque && e.pointerType === 'mouse') cv.style.cursor = perto(...aqui(e)) ? 'pointer' : 'grab'; return; }
    dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2) { andou = 99; zoomA = Math.max(.8, Math.min(2.6, vao() / pinca)); if (calmo) { zoom = zoomA; quadro(performance.now()); } return; }
    if (!puxa) return; const dx = e.clientX - puxa.x, dy = e.clientY - puxa.y; andou = Math.max(andou, Math.hypot(dx, dy)); if (andou < 7) return; ang = puxa.a + dx * .009; inc = Math.max(-.9, Math.min(.9, puxa.i + dy * .006)); inercia = (e.clientX - puxa.u) * .0016; puxa.u = e.clientX; if (calmo) quadro(performance.now());
  });
  const solto = e => { dedos.delete(e.pointerId); if (e.type === 'pointerup' && andou < 7 && toque) { const n = perto(...aqui(e)); toque(n ? n.id : ''); } else if (andou >= 7 && andou < 99) alvo = null; puxa = null; };
  ['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, solto));
  cv.addEventListener('wheel', e => { if (!e.ctrlKey && !foco && !toque) return; if (!e.ctrlKey) return; e.preventDefault(); zoomA = Math.max(.8, Math.min(2.6, zoomA - e.deltaY * .006)); liga(); }, { passive: false });
  const perto = (x, y) => { let m = null, d0 = 1e9; for (const n of NE) { if (!n.q || (n.q[2] < -.25 && foco !== n.id)) continue; const d = Math.hypot(n.q[0] - x, n.q[1] - y) - n.q[2] * 10; if (d < Math.max(26, n.z * .9) && d < d0) { d0 = d; m = n; } } return m; };
  const pinta = () => { if (calmo) quadro(performance.now()); else liga(); };
  const api = {
    gira: (a, z = 1) => { alvo = a; incA = .16; zoomA = z; onda = (performance.now() - ini) / 1000; if (calmo) { ang = a; zoom = z; quadro(performance.now()); } }, solta: () => { alvo = null; zoomA = 1; },
    neuronios(l) { const v = new Map(NE.map(n => [n.id, n])); NE = l.map((n, i) => { const a = v.get(n.id); return { fase: i * 1.7, pu: [], fa: 0, v: 0, ...(a ? { pu: a.pu, fa: a.fa, v: a.v, fase: a.fase, q: a.q } : {}), ...n, p: lugar(i, l.length) }; }); pinta(); },
    foca(id) { const n = NE.find(x => x.id === id); foco = n ? id : ''; if (!n) { alvo = null; zoomA = 1; return pinta(); } const [x, y, z] = n.p; alvo = Math.atan2(-x, z); incA = Math.max(-.85, Math.min(.85, Math.atan2(y, Math.hypot(x, z)) * .8)); zoomA = 1.55; inercia = 0; if (calmo) { ang = alvo; inc = incA; zoom = zoomA; } pinta(); },
    destaca(ids) { marca = ids && ids.length ? new Set(ids) : null; pinta(); }, faisca(id) { const n = NE.find(x => x.id === id); if (n) { n.fa = 1; onda = (performance.now() - ini) / 1000; pinta(); } },
    onde: id => { const n = NE.find(x => x.id === id); return n?.q ? [n.q[0], n.q[1], n.q[2]] : null; },
    fim() { morto = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', liga); } };
  mede(); liga(); return api;
}
