// Capa animada do ramo sobrancelhas e cílios: olho fechado que abre. Desenhado em canvas nas cores da marca, sem vídeo.
// Só gasta bateria enquanto mexe: abre uma vez, pisca de vez em quando se estiver na tela e, com "reduzir movimento", já aparece aberto e parado.
const V = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mx = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p), C = (a, o = 1) => `rgba(${a.map(Math.round).join()},${o})`;
const lp = (a, b, t) => a + (b - a) * t, lc = (P, Q, t) => P.map((p, i) => [lp(p[0], Q[i][0], t), lp(p[1], Q[i][1], t)]);
const bz = (P, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]]; };
const acaso = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// curvas no espaço 1000 x 860 (canto de dentro à esquerda)
const FEC = [[172, 548], [318, 682], [640, 690], [836, 520]], SUP = [[172, 548], [292, 424], [612, 352], [836, 500]], INF = [[172, 548], [335, 650], [662, 660], [836, 500]];
const DOF = [[172, 548], [292, 486], [640, 474], [836, 520]], DOA = [[172, 548], [268, 356], [618, 276], [836, 500]];
const SOB = [[118, 300], [300, 168], [585, 118], [884, 262]];

export function capaOlho(tela, { cor = '#956b39', amb = '#aea092', aberto = false } = {}) {
  const x = tela.getContext('2d'), marca = V(cor), pele = mx(mx(V(amb), [226, 190, 160], .42), [255, 246, 236], .2), escuro = mx(marca, [22, 12, 8], .84), sombra = mx(mx(marca, [70, 38, 24], .45), pele, .12), brilho = mx(marca, [255, 238, 200], .66);
  let W = 0, H = 0, k = 1, ox = 0, oy = 0, fundo = null, iris = null, raf = 0, timer = 0, vivo = true, visto = true, agora = 0;
  const r = acaso(77), cilios = [];
  for (let camada = 0; camada < 2; camada++) for (let i = 0, n = camada ? 40 : 52; i < n; i++) { const u = .035 + .955 * (i + (camada ? .5 : 0)) / n; cilios.push({ u, l: (46 + 112 * Math.sin(Math.PI * Math.min(1, .04 + u * .76)) ** 1.35) * (camada ? .8 : 1) * (.93 + r() * .13), d: (r() - .5) * .07 + (i % 3 - 1) * -.045, w: (camada ? 5 : 6.4) * (.88 + r() * .24) }); }
  cilios.sort((a, b) => a.l - b.l);
  const baixo = Array.from({ length: 30 }, (_, i) => ({ u: .16 + .8 * i / 30, l: (17 + 25 * Math.sin(Math.PI * (.12 + .8 * i / 30))) * (.82 + r() * .34), d: (r() - .5) * .2 }));

  // fio que nasce mais grosso e some na ponta
  function fio(c, a, m, b, w) { c.beginPath(); const L = [], R = []; for (let i = 0; i <= 10; i++) { const t = i / 10, u = 1 - t, px = u * u * a[0] + 2 * u * t * m[0] + t * t * b[0], py = u * u * a[1] + 2 * u * t * m[1] + t * t * b[1], dx = 2 * u * (m[0] - a[0]) + 2 * t * (b[0] - m[0]), dy = 2 * u * (m[1] - a[1]) + 2 * t * (b[1] - m[1]), n = Math.hypot(dx, dy) || 1, q = w / 2 * (1 - t) ** .72 + .18; L.push([px - dy / n * q, py + dx / n * q]); R.push([px + dy / n * q, py - dx / n * q]); } [...L, ...R.reverse()].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); }
  const curva = (c, P, novo = true) => { if (novo) c.moveTo(...P[0]); else c.lineTo(...P[0]); c.bezierCurveTo(...P[1], ...P[2], ...P[3]); }, volta = (c, P) => { c.lineTo(...P[3]); c.bezierCurveTo(...P[2], ...P[1], ...P[0]); };
  const mancha = (c, px, py, rx, ry, cr, o, g = 0) => { c.save(); c.translate(px, py); c.rotate(g); c.scale(1, ry / rx); const d = c.createRadialGradient(0, 0, 0, 0, 0, rx); d.addColorStop(0, C(cr, o)); d.addColorStop(.45, C(cr, o * .62)); d.addColorStop(1, C(cr, 0)); c.fillStyle = d; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); };

  function preparaFundo() { // pele e sobrancelha não mudam: ficam prontas numa camada
    fundo = document.createElement('canvas'); fundo.width = W; fundo.height = H; const c = fundo.getContext('2d'); c.fillStyle = C(pele); c.fillRect(0, 0, W, H); c.translate(ox, oy); c.scale(k, k);
    mancha(c, 20, 560, 330, 520, mx(pele, sombra, .75), .42); mancha(c, 1010, 480, 330, 620, mx(pele, sombra, .7), .34); mancha(c, 520, 460, 480, 250, mx(pele, sombra, .8), .4, -.05); mancha(c, 640, 262, 330, 92, mx(pele, [255, 250, 240], .8), .62, .03); mancha(c, 540, 860, 520, 190, mx(pele, [255, 250, 240], .7), .5); mancha(c, 520, 20, 640, 120, mx(pele, [255, 250, 240], .6), .4);
    // sobrancelha: sombra leve por baixo e três camadas de fios
    c.lineCap = 'round'; for (let i = 0; i < 60; i++) { const t = i / 60, [px, py] = bz(SOB, t), g = 40 * (1 - Math.max(0, t - .4) / .6 * .82) * (.7 + .3 * Math.min(1, t / .15)); mancha(c, px, py, g * 1.25, g * .95, escuro, .13); }
    const q = acaso(9); for (let i = 0; i < 640; i++) {
      const t = q() ** .94, [px, py] = bz(SOB, t), [nx, ny] = bz(SOB, Math.min(1, t + .01)), an = Math.atan2(ny - py, nx - px), g = 66 * (1 - Math.max(0, t - .38) / .62 * .88) * (.66 + .34 * Math.min(1, t / .16)), o = (q() - .5) * g, bx = px - Math.sin(an) * o, by = py + Math.cos(an) * o;
      const inc = an - 1.22 * (1 - Math.min(1, t / .62)) + (o > 0 ? -.34 : .2) * Math.min(1, t * 2.2) + (q() - .5) * .16, l = (54 - 22 * t) * (.72 + q() * .42) * (t < .07 ? .72 : 1);
      c.fillStyle = C(mx(escuro, marca, q() * .3), .55 + q() * .4); fio(c, [bx, by], [bx + Math.cos(inc - .16) * l * .55, by + Math.sin(inc - .16) * l * .55], [bx + Math.cos(inc + .14) * l, by + Math.sin(inc + .14) * l], 2.5 + q() * 1.7);
    }
    // íris
    const R = 132, e = Math.max(1, k); iris = document.createElement('canvas'); iris.width = iris.height = Math.ceil(R * 2 * e); const z = iris.getContext('2d'); z.scale(e, e); z.translate(R, R);
    const cl = mx(marca, [214, 160, 92], .5), g = z.createRadialGradient(0, 0, 30, 0, 0, R); g.addColorStop(0, C(mx(cl, [40, 20, 8], .55))); g.addColorStop(.42, C(cl)); g.addColorStop(.78, C(mx(cl, [58, 30, 14], .5))); g.addColorStop(1, C([30, 17, 10])); z.fillStyle = g; z.beginPath(); z.arc(0, 0, R - 1, 0, 7); z.fill();
    const f = acaso(31); for (let i = 0; i < 210; i++) { const a = f() * 6.283, r0 = 48 + f() * 12, r1 = 78 + f() * 42, b = a + (f() - .5) * .1; z.beginPath(); z.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); z.quadraticCurveTo(Math.cos(b) * (r0 + r1) / 2, Math.sin(b) * (r0 + r1) / 2, Math.cos(a) * r1, Math.sin(a) * r1); z.lineWidth = .8 + f() * 1.5; z.strokeStyle = f() > .42 ? C(mx(cl, [255, 226, 170], .6), .34) : C([46, 24, 10], .34); z.stroke(); }
    const lim = z.createRadialGradient(0, 0, R * .8, 0, 0, R); lim.addColorStop(0, 'rgba(20,10,6,0)'); lim.addColorStop(1, 'rgba(20,10,6,.85)'); z.fillStyle = lim; z.beginPath(); z.arc(0, 0, R, 0, 7); z.fill(); const pu = z.createRadialGradient(0, 0, 40, 0, 0, 56); pu.addColorStop(0, '#0b0706'); pu.addColorStop(.8, '#0b0706'); pu.addColorStop(1, 'rgba(11,7,6,0)'); z.fillStyle = pu; z.beginPath(); z.arc(0, 0, 56, 0, 7); z.fill();
  }

  function desenha(a) { // a: 0 fechado, 1 aberto
    agora = a; if (!fundo) return; const sup = lc(FEC, SUP, a), inf = lc(FEC, INF, Math.min(1, a * 1.4)), dob = lc(DOF, DOA, a); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(fundo, 0, 0); x.setTransform(k, 0, 0, k, ox, oy);
    if (a > .01) { // globo, só no vão entre as pálpebras
      x.save(); x.beginPath(); curva(x, sup); volta(x, inf); x.closePath(); x.clip(); const s = x.createLinearGradient(170, 0, 840, 0); s.addColorStop(0, '#d9c3b8'); s.addColorStop(.25, '#f6f0ea'); s.addColorStop(.7, '#f8f3ee'); s.addColorStop(1, '#d8c5bb'); x.fillStyle = s; x.fillRect(120, 260, 780, 460);
      x.fillStyle = '#d79b8c'; x.beginPath(); x.ellipse(184, 552, 34, 19, .2, 0, 7); x.fill(); x.drawImage(iris, 508 - 132, 512 - 132 + (1 - a) * 26, 264, 264);
      const cima = bz(sup, .5)[1], v = x.createLinearGradient(0, cima - 8, 0, cima + 96); v.addColorStop(0, 'rgba(28,14,8,.72)'); v.addColorStop(.4, 'rgba(28,14,8,.26)'); v.addColorStop(1, 'rgba(28,14,8,0)'); x.fillStyle = v; x.fillRect(120, cima - 60, 780, 170);
      x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.ellipse(466, 470, 21, 25, -.35, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(560, 566, 9, 11, 0, 0, 7); x.fill(); x.restore();
      x.beginPath(); curva(x, inf); x.lineWidth = 7; x.strokeStyle = C(mx(pele, [214, 140, 124], .5), .9 * Math.min(1, a * 3)); x.stroke(); x.beginPath(); curva(x, inf.map(p => [p[0], p[1] + 5])); x.lineWidth = 3; x.strokeStyle = C(sombra, .5 * a); x.stroke();
      x.fillStyle = C(escuro, .8 * Math.min(1, a * 2)); for (const c of baixo) { const p = bz(inf, c.u), g = (c.u - .42) * 1.5 + c.d, l = c.l * Math.min(1, a * 1.3); fio(x, [p[0], p[1] + 3], [p[0] + Math.sin(g) * l * .3, p[1] + l * .62], [p[0] + Math.sin(g) * l, p[1] + Math.cos(g) * l], 2.7); }
    }
    // pálpebra com sombra esfumada e ponto de luz no meio
    x.save(); x.beginPath(); curva(x, dob); volta(x, sup); x.closePath(); x.clip(); const [, ty] = bz(dob, .5), [, by] = bz(sup, .5), p = x.createLinearGradient(0, ty, 0, by + 4); p.addColorStop(0, C(mx(pele, sombra, .5))); p.addColorStop(.45, C(mx(mx(pele, brilho, .55), sombra, .1))); p.addColorStop(1, C(mx(pele, sombra, .62))); x.fillStyle = p; x.fillRect(100, 200, 820, 540);
    const my = (ty + by) / 2; mancha(x, 470, my + 6, 210, Math.max(26, (by - ty) * .56), mx(brilho, [255, 250, 236], .35), .85, .02); mancha(x, 836, my + 30, 230, 150, sombra, .85); mancha(x, 180, my + 40, 120, 90, sombra, .38); x.restore();
    const some = (cr, o) => { const g = x.createLinearGradient(172, 0, 836, 0); g.addColorStop(.03, C(cr, 0)); g.addColorStop(.3, C(cr, o)); g.addColorStop(.75, C(cr, o)); g.addColorStop(.98, C(cr, 0)); return g; }; x.beginPath(); curva(x, dob.map(q => [q[0], q[1] - 7])); x.lineWidth = 15; x.lineCap = 'round'; x.strokeStyle = some(sombra, .16); x.stroke(); x.beginPath(); curva(x, dob); x.lineWidth = 5; x.strokeStyle = some(mx(sombra, escuro, .35), lp(.4, .75, a)); x.stroke();
    // delineado que engrossa para fora e termina em gatinho
    x.beginPath(); const n = 40, T = []; for (let i = 0; i <= n; i++) { const t = .02 + .98 * i / n, q = bz(sup, t); i ? x.lineTo(q[0], q[1] + 2.5) : x.moveTo(q[0], q[1] + 2.5); T.push([q[0], q[1] - (3 + 12 * Math.min(1, t * 1.15) ** 1.4)]); } x.lineTo(884, lp(500, 452, a)); T.reverse().forEach(q => x.lineTo(...q)); x.closePath(); x.fillStyle = C(mx(escuro, [10, 6, 5], .55)); x.fill();
    // cílios: descem com o olho fechado, encurtam de frente no meio do caminho e sobem curvados
    x.fillStyle = C(mx(escuro, [8, 5, 4], .6)); for (const c of cilios) { const p = bz(sup, c.u), f = (c.u - .4) * 1.95 + c.d, o = (c.u - .4) * 2.05 + c.d, l = c.l, lf = l * .84, dx = lp(Math.sin(f) * lf, Math.sin(o) * l * 1.04, a), dy = lp(Math.cos(f) * lf, -Math.cos(o) * l * .98, a), e = a < .5 ? [.02, .74] : [lp(.02, .6, (a - .5) * 2), lp(.74, .34, (a - .5) * 2)]; fio(x, p, [p[0] + dx * e[0], p[1] + dy * e[1] + (1 - Math.abs(a * 2 - 1)) * 14], [p[0] + dx, p[1] + dy], c.w); }
  }

  const suave = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  function anima(de, para, ms, fim) { cancelAnimationFrame(raf); let ini = 0; const q = t => { if (!vivo || !tela.isConnected) return para_(); ini = ini || t; const p = Math.min(1, (t - ini) / ms); desenha(lp(de, para, suave(p))); p < 1 ? raf = requestAnimationFrame(q) : fim?.(); }; raf = requestAnimationFrame(q); }
  const pisca = () => { timer = setTimeout(() => { if (!vivo || !tela.isConnected) return para_(); if (!visto || document.hidden) return pisca(); anima(1, 0, 170, () => anima(0, 1, 330, pisca)); }, 5200); };
  function mede() { const b = tela.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(b.width * d), h = Math.round(b.height * d); if (!w || !h || (w === W && h === H)) return; W = tela.width = w; H = tela.height = h; const largo = b.width > b.height * 1.25; k = largo ? Math.min(W / 960, H / 760) : W / 930; ox = (W - 1010 * k) / 2; oy = largo ? (H - 800 * k) / 2 : Math.max(-70 * k, H * +(tela.dataset.meio || .3) - 440 * k); preparaFundo(); desenha(agora); }
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches, ro = new ResizeObserver(mede), io = new IntersectionObserver(l => visto = l[0].isIntersecting); ro.observe(tela); io.observe(tela);
  function para_() { vivo = false; cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); io.disconnect(); }
  if (parado || aberto) agora = 1; mede(); if (!parado) aberto ? pisca() : timer = setTimeout(() => anima(0, 1, 1500, pisca), 750);
  tela.addEventListener('click', () => { if (!parado && agora === 1) { clearTimeout(timer); anima(1, 0, 170, () => anima(0, 1, 420, pisca)); } });
  return { quadro: a => { cancelAnimationFrame(raf); clearTimeout(timer); mede(); desenha(a); }, para: para_ };
}
