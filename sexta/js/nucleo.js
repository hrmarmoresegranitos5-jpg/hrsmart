// Núcleo do Sexta-feira: esfera de partículas, anéis e onda de voz, desenhados em canvas (sem biblioteca, funciona sem internet).
// Um só núcleo vive a página toda; a tela é refeita a cada render() e só o recebe de volta com montar().
const FORMAS = { // tamanho, ondulação, velocidade, brilho, giro dos anéis
  desligado: [.40, .05, .35, .5, .35],
  dorme: [1, .09, .6, .85, 1],
  ouve: [1.03, .12, 1.1, 1, 1.5],
  pensa: [.86, .2, 2.8, 1, 6],
  fala: [1, .13, 1.4, 1.1, 1.8],
};
const CORES = {
  escuro: { a: [139, 61, 255], b: [38, 150, 255], c: [22, 232, 190], ok: [61, 230, 150], erro: [255, 92, 102], luz: 'lighter' },
  claro: { a: [104, 38, 214], b: [16, 104, 214], c: [0, 132, 112], ok: [10, 130, 82], erro: [200, 40, 50], luz: 'source-over' },
};
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mix = (x, y, k) => x.map((v, i) => v + (y[i] - v) * k);
const FAIXAS = 14, TAU = Math.PI * 2;

export function criarNucleo() {
  const tela = document.createElement('canvas'), onda = document.createElement('canvas');
  tela.className = 'nucleo-tela'; onda.className = 'nucleo-onda'; tela.ariaHidden = onda.ariaHidden = 'true';
  const c = tela.getContext('2d'), o = onda.getContext('2d');
  const parado = matchMedia('(prefers-reduced-motion: reduce)'), escuro = matchMedia('(prefers-color-scheme: dark)');
  let L = 0, LO = 0, AO = 0, dpr = 1, nome = 'desligado', p = [.1, 0, .35, 0, .35], vForma = 0, t = 0, giro = 0, nivel = 0, medido = null, impulso = 0, pulsos = [], laco = 0, antes = 0, lento = 0, pontos = [];

  // pontos soltos pela esfera (espiral uniforme) + fitas, que são as linhas de luz
  function semear(n) {
    pontos = [];
    for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; pontos.push([r * Math.cos(a), y, r * Math.sin(a), 0]); }
    const f = 9, m = Math.round(n / 9);
    for (let j = 0; j < f; j++) { const inc = -.95 + 1.9 * j / (f - 1), fase = j * 1.7;
      for (let i = 0; i < m; i++) { const a = TAU * i / m, y = Math.max(-.97, Math.min(.97, inc * .82 + .2 * Math.sin(a * 2 + fase))), r = Math.sqrt(1 - y * y); pontos.push([r * Math.cos(a), y, r * Math.sin(a), 1]); } }
  }
  const pal = () => { const r = document.documentElement.dataset.theme; return CORES[(r ? r === 'dark' : escuro.matches) ? 'escuro' : 'claro']; };
  const corEm = (q, k) => k < .5 ? mix(q.a, q.b, k * 2) : mix(q.b, q.c, k * 2 - 1);

  function medir() {
    dpr = Math.min(2, devicePixelRatio || 1);
    L = tela.clientWidth; LO = onda.clientWidth; AO = onda.clientHeight;
    tela.width = tela.height = Math.round(L * dpr); onda.width = Math.round(LO * dpr); onda.height = Math.round(AO * dpr);
    if (!pontos.length && L) semear(L > 380 ? 1300 : 900);
    if (!laco) desenhar();
  }

  function avancar(dt) {
    const alvo = FORMAS[nome];
    vForma += ((alvo[0] - p[0]) * 38 - vForma * 8.5) * dt; p[0] += vForma * dt; // mola: as partículas se juntam e abrem
    for (let i = 1; i < 5; i++) p[i] += (alvo[i] - p[i]) * Math.min(1, dt * 4);
    t += dt * p[2]; giro += dt * p[4] * .12; impulso *= Math.exp(-dt * 5);
    const s = performance.now() / 1000;
    const quer = medido != null ? medido : nome === 'fala' ? .25 + .6 * Math.abs(Math.sin(s * 8.3) * Math.sin(s * 3.1 + 1)) : nome === 'ouve' ? .3 + .14 * Math.sin(s * 3) : 0;
    nivel += (Math.min(1, quer + impulso) - nivel) * Math.min(1, dt * 14);
    pulsos = pulsos.filter(x => (x.k += dt * 1.1) < 1);
  }

  function desenhar() {
    if (!L) return;
    const q = pal(), m = L / 2, R = L * .30, [forma, amp, , brilho] = p, add = q.luz === 'lighter';
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, L, L);
    c.globalCompositeOperation = q.luz;
    const tom = pulsos.length ? pulsos[pulsos.length - 1] : null, tinta = tom ? 1 - tom.k : 0;
    const cor = k => tom ? mix(corEm(q, k), q[tom.tipo], tinta * .8) : corEm(q, k);

    // luz de fundo e miolo
    let g = c.createRadialGradient(m, m, 0, m, m, R * 1.25);
    g.addColorStop(0, rgb(cor(.5), (add ? .20 : .12) * brilho)); g.addColorStop(1, rgb(cor(.5), 0)); c.fillStyle = g; c.fillRect(0, 0, L, L);
    const rm = R * (.34 + nivel * .28 + .03 * Math.sin(t * 2)) * (1.25 - .25 * Math.min(1, forma));
    g = c.createRadialGradient(m, m, 0, m, m, rm);
    g.addColorStop(0, add ? rgb([225, 250, 255], brilho) : rgb(cor(.6), .9 * brilho)); g.addColorStop(.18, rgb(cor(.62), .8 * brilho)); g.addColorStop(.5, rgb(cor(.5), .22 * brilho)); g.addColorStop(1, rgb(cor(.5), 0));
    c.fillStyle = g; c.fillRect(m - rm, m - rm, rm * 2, rm * 2);

    // esfera: agrupa por cor e profundidade para trocar de tinta poucas vezes
    const grupos = Array.from({ length: FAIXAS * 4 }, () => []), sy = Math.sin(t * .32), cy = Math.cos(t * .32), sx = Math.sin(.32 + .12 * Math.sin(t * .4)), cx = Math.cos(.32 + .12 * Math.sin(t * .4));
    for (const [x, y, z, fita] of pontos) {
      const r = forma * (1 + amp * (Math.sin(3 * x + t * 1.3) + Math.sin(4 * y - t * 1.1 + 2 * z) * .8) + nivel * .11 * Math.sin(7 * y + 5 * x + t * 6));
      const X = x * cy + z * sy, Z = z * cy - x * sy, Y = y * cx - Z * sx, W = Z * cx + y * sx, e = 1 + W * .16;
      const px = m + X * r * R * e, py = m + Y * r * R * e, k = Math.max(0, Math.min(FAIXAS - 1, ((px - m) / (R * 2.2) + .5) * FAIXAS | 0));
      grupos[k * 4 + (fita ? 2 : 0) + (W > 0 ? 1 : 0)].push(px, py);
    }
    const base = Math.max(.9, L / 330);
    for (let k = 0; k < FAIXAS; k++) for (let j = 0; j < 4; j++) {
      const l = grupos[k * 4 + j]; if (!l.length) continue;
      const s = base * [.85, 1.15, 1.25, 1.75][j]; c.fillStyle = rgb(cor((k + .5) / FAIXAS), Math.min(1, [.28, .6, .5, 1][j] * brilho));
      for (let i = 0; i < l.length; i += 2) c.fillRect(l[i] - s / 2, l[i + 1] - s / 2, s, s);
    }

    // anéis
    const lin = c.createLinearGradient(L * .04, 0, L * .96, 0); lin.addColorStop(0, rgb(cor(0))); lin.addColorStop(.5, rgb(cor(.5))); lin.addColorStop(1, rgb(cor(1)));
    c.strokeStyle = c.fillStyle = lin; const ab = Math.min(1, p[4]) * (add ? .75 : .85);
    const arco = (r, a, b, w, al) => { c.globalAlpha = al * ab; c.lineWidth = w; c.beginPath(); c.arc(m, m, r, a, b); c.stroke(); };
    const r1 = L * .405, r2 = L * .44, r3 = L * .478, inc = nivel * L * .008;
    arco(r1 + inc, 0, TAU, .8, .35);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) { const a = giro + j * TAU / 6 + i * .028; arco(r1 + inc, a, a + .009, L * .018, .8); }
    for (let j = 0; j < 3; j++) { const a = -giro * 1.7 + j * TAU / 3; arco(r2, a, a + 1.35, 1.4, .9); arco(r2, a + 1.5, a + 1.62, 2.4, .8); }
    c.setLineDash([L * .012, L * .009]); c.lineDashOffset = -giro * L * .3; arco(r3, 0, TAU, 1, .55); c.setLineDash([]);
    [[r3, .55, .8], [r3, 3.7, .8], [r3, 5.5, .8], [r2, 1.1, -1.7], [r2, 4.2, -1.7]].forEach(([r, a, v]) => { const x = m + r * Math.cos(a + giro * v), y = m + r * Math.sin(a + giro * v); c.globalAlpha = ab; c.beginPath(); c.arc(x, y, L * .0085, 0, TAU); c.fill(); c.globalAlpha = ab * .22; c.beginPath(); c.arc(x, y, L * .02, 0, TAU); c.fill(); });
    c.globalAlpha = 1;
    for (const x of pulsos) { c.strokeStyle = rgb(q[x.tipo], 1 - x.k); c.lineWidth = 3 * (1 - x.k) + .5; c.beginPath(); c.arc(m, m, R * .5 + (L * .49 - R * .5) * (1 - (1 - x.k) ** 3), 0, TAU); c.stroke(); }

    // onda de voz
    if (!LO) return;
    o.setTransform(dpr, 0, 0, dpr, 0, 0); o.clearRect(0, 0, LO, AO);
    const n = Math.floor(LO / 6), s = parado.matches ? 1 : performance.now() / 1000;
    for (let i = 0; i < n; i++) {
      const k = (i + .5) / n, env = Math.sin(Math.PI * k) ** 1.4, v = Math.abs(Math.sin(i * .9 + s * 7) * .6 + Math.sin(i * .37 - s * 5) * .4), h = 2 + (AO - 4) * env * v * Math.min(1, nivel * 1.35);
      o.fillStyle = rgb(cor(k), .25 + .75 * env); o.beginPath(); o.roundRect ? o.roundRect(k * LO - 1.25, (AO - h) / 2, 2.5, h, 1.25) : o.rect(k * LO - 1.25, (AO - h) / 2, 2.5, h); o.fill();
    }
  }

  function quadro(agora) {
    laco = 0; if (!tela.isConnected || document.hidden || parado.matches) return;
    laco = requestAnimationFrame(quadro);
    const calmo = nome === 'desligado' || nome === 'dorme'; // parada: metade dos quadros, para poupar bateria
    if (calmo && !pulsos.length && Math.abs(vForma) < .02 && agora - antes < 30) return;
    const dt = Math.min(.05, (agora - antes) / 1000 || .016); antes = agora;
    const i = performance.now(); avancar(dt); desenhar();
    lento = lento * .95 + (performance.now() - i) * .05; if (lento > 11 && pontos.length > 700) { semear(Math.round(pontos.length / 2 * .7)); lento = 4; } // aparelho fraco: menos pontos
  }
  function andar() {
    if (parado.matches) { p = [...FORMAS[nome]]; nivel = nome === 'fala' ? .6 : nome === 'ouve' ? .3 : 0; pulsos = []; desenhar(); return; }
    if (!laco && tela.isConnected && !document.hidden) { antes = performance.now(); laco = requestAnimationFrame(quadro); }
  }
  const ro = new ResizeObserver(medir); ro.observe(tela); ro.observe(onda);
  document.addEventListener('visibilitychange', andar); parado.addEventListener('change', andar); escuro.addEventListener('change', () => { if (!laco) desenhar(); });

  return {
    montar(a, b) { a.prepend(tela); b.append(onda); andar(); },
    estado(e, ligado) { nome = e === 'dorme' && !ligado ? 'desligado' : e; andar(); },
    som(v) { medido = v; },                                              // volume de verdade (js/voz.js); null volta ao movimento imitado
    voz(f = .5) { impulso = Math.min(.8, impulso + f); },               // chamou uma palavra (ouvida ou falada)
    pulso(tipo) { pulsos.push({ tipo, k: 0 }); andar(); },               // 'ok' ou 'erro'
  };
}
