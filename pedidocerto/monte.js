/* Monte o seu — Pedido Certo (Biblioteca 301 e 306; função liga/desliga 'monte').
   O cliente toca no ingrediente, ele cai no prato e o preço muda no botão.
   Produto que usa esta tela: { monte:'pilha' | 'pizza' | 'tigela', grupos:[Tamanho (1 de 1), Ingredientes (várias)] }.
   Cada opção de Ingredientes tem `ing` (chave do desenho em ING), preço e `esg` (em falta).
   No carrinho vira item normal com `adics`: cozinha, caixa, estoque e relatórios não mudam.
   Fotos reais recortadas em fotos/monte (Unsplash); molho e leite condensado são calculados na hora. Expõe window.PCMonte. */
(function () {
  'use strict';
  const MAX_IGUAL = 2;                       // a mesma coisa até 2 vezes
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svg = (w, h, miolo, extra = '') => `<svg viewBox="0 0 ${w} ${h}" ${extra} aria-hidden="true">${miolo}</svg>`;

  /* ---------- fotos reais recortadas (Unsplash, uso comercial livre; autores em fotos/monte/creditos.txt) ---------- */
  const F = 'fotos/monte/', foto = n => F + n + '.webp';
  /* camadas do lanche, vistas de lado: [foto, largura, altura, quanto pende por cima da de baixo, quanto sobe a pilha] */
  const L = {
    paobaixo: ['paobaixo', 600, 184, 0, 114], paocima: ['paocima', 622, 280, 0, 0], carne: ['carne', 652, 214, 20, 88],
    queijo: ['queijo', 664, 279, 92, 18], bacon: ['bacon', 690, 195, 44, 40], ovo: ['ovo', 676, 239, 62, 30], alface: ['alface', 736, 274, 84, 74],
    tomate: ['tomate', 660, 216, 44, 62], cebola: ['cebola', 650, 97, 16, 46], picles: ['picles', 610, 77, 10, 38], molho: [null, 640, 640, 262, 8]
  };
  /* ingrediente que cobre o prato inteiro (cai como chuva) e o que cai em pedaços: [fotos, quantos, tamanho %] */
  const COBRE = { mussarela: ['#f7e6a4', '#fdf3c8', '#ecd388'], leiteempo: ['#fffdf6', '#f6f1e2'], pacoca: ['#d4aa70', '#be915a'], chocolate: ['#4a2a16', '#6b3f22'], granulado: ['#3a2114', '#5c3824'], confete: ['#e13c3c', '#2878be', '#f0be3c', '#3caa5a', '#eb6eb4', '#f5f0f0'] };
  const PEDACOS = {
    calabresa: [['calabresa0', 'calabresa2', 'calabresa4', 'calabresa5'], 10, 17], carnedesol: [['carnedesol0', 'carnedesol1'], 11, 14], catupiry: [['catupiry0', 'catupiry1', 'catupiry2'], 9, 13],
    frango: [['frango0', 'frango1'], 12, 14], baconbit: [['baconbit0', 'baconbit1'], 13, 10], milho: [['milho0', 'milho1'], 14, 9], ovopizza: [['ovoicone'], 5, 19],
    cebola: [['anel0', 'anel1', 'anel2'], 9, 17], tomate: [['tomatec'], 7, 19], azeitona: [['azeitona0', 'azeitona1', 'azeitona2'], 12, 8], manjericao: [['manjericao0', 'manjericao3', 'manjericao4', 'manjericao0'], 7, 15],
    banana: [['banana0'], 9, 18], morango: [['morango0', 'morango1', 'morango0'], 9, 16], uva: [['uva0'], 9, 13], granola: [['granola1', 'granola2', 'granola3', 'granola4', 'granola6', 'granola7'], 26, 9]
  };
  const ICONE = { queijo: 'queijo', bacon: 'bacon', alface: 'alface', picles: 'picles', mussarela: 'mussarela', pacoca: 'pacoca', leiteempo: 'leiteempo', confete: 'confete', ovo: '=ovoicone', tomate: '=tomatec', cebola: '=anel2', calabresa: '=calabresa2', carnedesol: '=carnedesol0', catupiry: '=catupiry1', azeitona: '=azeitona1', manjericao: '=manjericao3', banana: '=banana0', morango: '=morango0', uva: '=uva0', granola: '=granola3', frango: '=frango0', baconbit: '=baconbit0', milho: '=milho0', ovopizza: '=ovoicone', chocolate: 'chocolate', granulado: 'granulado' };
  const CREMES = { molho: [240, 160, 104], condensado: [255, 240, 206], docedeleite: [196, 122, 58], fiochoc: [98, 54, 30], catupirycreme: [255, 246, 222], cheddar: [250, 170, 42] };

  /* ---------- molho de verdade: superfície com relevo, luz e brilho calculados ponto a ponto ---------- */
  function sombreia(ctx, h, w, a, cor, brilho) {
    const im = ctx.createImageData(w, a), d = im.data, lx = -.42, ly = -.6, lz = .68, hl = Math.hypot(lx, ly, lz + 1), hx = lx / hl, hy = ly / hl, hz = (lz + 1) / hl;
    for (let y = 1; y < a - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, v = h[i]; if (v <= .15) continue;
      const gx = (h[i + 1] - h[i - 1]) * .5, gy = (h[i + w] - h[i - w]) * .5, n = 1 / Math.sqrt(gx * gx + gy * gy + 1), nx = -gx * n, ny = -gy * n;
      const dif = Math.max(0, nx * lx + ny * ly + n * lz), s = Math.max(0, nx * hx + ny * hy + n * hz), s2 = s * s, s4 = s2 * s2, s16 = s4 * s4 * s4 * s4, sp = s16 * s16 * s16 * brilho, k = .66 + .5 * dif, j = i * 4;
      d[j] = Math.min(255, cor[0] * k + 255 * sp); d[j + 1] = Math.min(255, cor[1] * k * (.9 + .1 * dif) + 250 * sp); d[j + 2] = Math.min(255, cor[2] * k * (.8 + .2 * dif) + 240 * sp); d[j + 3] = Math.min(1, v / 2.2) * 255;
    }
    ctx.putImageData(im, 0, 0);
  }
  const bola = (h, w, a, cx, cy, r, alt = 1) => { const x0 = Math.max(0, cx - r | 0), x1 = Math.min(w - 1, cx + r + 1 | 0), y0 = Math.max(0, cy - r | 0), y1 = Math.min(a - 1, cy + r + 1 | 0); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const q = 1 - ((x - cx) ** 2 + (y - cy) ** 2) / (r * r); if (q > 0) { const v = Math.sqrt(q) * r * alt, i = y * w + x; if (v > h[i]) h[i] = v; } } };
  const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* amacia o encontro entre fios e poça, como um líquido */
  function amacia(h, w, a) { const t = amacia.t && amacia.t.length === h.length ? amacia.t : (amacia.t = new Float32Array(h.length)); for (let k = 0; k < 2; k++) { for (let i = 1; i < h.length - 1; i++) t[i] = (h[i - 1] + 2 * h[i] + h[i + 1]) / 4; for (let i = w; i < h.length - w; i++) h[i] = (t[i - w] + 2 * t[i] + t[i + w]) / 4; } }
  /* molho derramado em cima do lanche: cai um fio, a poça abre e escorre pelas beiradas */
  const GOTAS = [[-262, 34, 8, .9], [-232, 96, 12, .5], [-206, 58, 8, .8], [-160, 150, 13, .3], [-128, 44, 9, .7], [-84, 88, 10, .55], [-46, 196, 15, .2], [-12, 62, 8, .8], [44, 118, 12, .45], [78, 40, 8, .95], [118, 210, 14, .25], [158, 70, 9, .7], [196, 128, 12, .4], [238, 52, 9, .85], [262, 84, 9, .6]];
  function derrama(cv, t, semente) {
    const w = cv.width, a = cv.height, E = w / 640, h = cv._h || (cv._h = new Float32Array(w * a)), cx = 320 * E, y0 = 350 * E, vira = semente % 2 ? -1 : 1; h.fill(0); if (t <= 0) return cv.getContext('2d').clearRect(0, 0, w, a);
    const ab = suave(.12, 1.3, t), rx = (30 + 262 * ab) * E, ry = (6 + 34 * ab) * E, borda = g => 1 + .05 * Math.sin(g * 5 + semente) + .035 * Math.sin(g * 11 + 1);
    if (t > .1) for (let y = Math.max(0, y0 - ry * 1.1 - 2 | 0); y < y0 + ry * 1.1 + 2 && y < a; y++) for (let x = Math.max(0, cx - rx * 1.1 | 0); x < cx + rx * 1.1 && x < w; x++) { const X = (x - cx) / rx, Y = (y - y0) / ry, d = Math.hypot(X, Y) / borda(Math.atan2(Y, X)); if (d < 1) { const q = 1 - Math.min(1, (1 - d) * 3.2); h[y * w + x] = 8 * E * Math.sqrt(1 - q * q) + (Math.sin(x * .05 / E + y * .11 / E) + Math.sin(x * .023 / E - y * .2 / E)) * .55; } }
    for (const [gx0, comp, r0, at] of GOTAS) {
      const tt = t - .5 - at; if (tt <= 0 || Math.abs(gx0 * E) > rx) continue; const nasce = suave(0, .55, tt), gx = cx + gx0 * vira * E, by = y0 + ry * Math.sqrt(Math.max(0, 1 - (gx0 * E / rx) ** 2)) - 9 * E, len = comp * E * (1 - Math.exp(-tt * tt * .9)) + 4 * E, r = r0 * E * nasce, n = Math.max(3, len | 0);
      for (let k = 0; k <= n; k++) { const u = k / n, px = (n - k) * len / n / E, rr = r * (1.5 * Math.exp(-u * len / (15 * E)) + .58 + .42 * Math.exp(-((px - r0 * .7) ** 2) / (r0 * r0 * 2.2))); bola(h, w, a, gx + (Math.sin(u * 2.4 + gx0) * 5 - Math.sin(gx0) * 5) * E, by + len * u, Math.max(.5, rr), .52); }
    }
    if (t < 1.1) { const fx = cx + Math.sin(t * 7.5) * 175 * E * suave(0, .3, t), ate = y0 * Math.min(1, t / .16), de = t > .94 ? y0 * suave(.94, 1.1, t) : 0; for (let y = de; y < ate; y += 1.5) bola(h, w, a, fx + Math.sin(y * .03 / E + t * 9) * 2.5 * E - (y0 - y) * Math.cos(t * 7.5) * .12, y, (6.5 + 1.6 * Math.sin(y * .05 / E - t * 20)) * E, .8); if (t > .12) bola(h, w, a, fx, y0, 24 * E, .42); }
    amacia(h, w, a); sombreia(cv.getContext('2d'), h, w, a, CREMES.molho, .55);
  }
  /* leite condensado em fio, desenhado por cima do açaí */
  function fio(cv, u, vira, cor) {
    const w = cv.width, h = cv._h || (cv._h = new Float32Array(w * w)), N = 1500, de = cv._n || 0, ate = Math.floor(N * u), ang = vira ? 1.25 : -.35, R = w * .37, c = Math.cos(ang), s = Math.sin(ang);
    for (let k = de; k <= ate; k++) { const p = k / N, yy = (p * 2 - 1) * .92 + .05 * Math.sin(p * 23), larg = Math.sqrt(Math.max(0, 1 - yy * yy)), xx = (Math.sin(p * Math.PI * 9.5) + .12 * Math.sin(p * 41)) * larg * .97, r = w * (.0165 + .005 * Math.sin(k * .031) + .006 * Math.abs(xx)) * suave(0, .015, p) * (1 - .5 * suave(.985, 1, p)); bola(h, w, w, w / 2 + (xx * c - yy * s) * R, w / 2 + (xx * s + yy * c) * R, Math.max(2, r), .6); }
    cv._n = ate; const g = Float32Array.from(h); amacia(g, w, w); sombreia(cv.getContext('2d'), g, w, w, CREMES[cor] || CREMES.condensado, .55);
  }
  /* borda recheada: cordão de creme em volta da pizza */
  function cordao(cv, cor) { const w = cv.width, h = new Float32Array(w * w); for (let k = 0; k < 900; k++) { const a = k / 900 * 6.2832; bola(h, w, w, w / 2 + Math.cos(a) * w * .437, w / 2 + Math.sin(a) * w * .437, w * (.021 + .004 * Math.sin(a * 36) + .003 * Math.sin(a * 11)), .8); } amacia(h, w, w); sombreia(cv.getContext('2d'), h, w, w, cor, .45); }
  const icCreme = {};
  function creme(k) { if (icCreme[k]) return icCreme[k]; const c = document.createElement('canvas'), w = c.width = c.height = 120, h = new Float32Array(w * w); for (let i = 0; i < 260; i++) { const a = i * .062, r = 5 + i * .145; bola(h, w, w, 60 + Math.cos(a) * r, 60 + Math.sin(a) * r, 11 - i * .012, .8); } amacia(h, w, w); sombreia(c.getContext('2d'), h, w, w, CREMES[k], .7); return icCreme[k] = c.toDataURL(); }
  const ic = k => { const i = ICONE[k]; return CREMES[k] ? `<img src="${creme(k)}" alt="">` : i ? `<img src="${foto(i.replace('=', ''))}" alt="" class="${i[0] === '=' ? '' : 'cheio'}">` : svg(40, 40, '<circle cx="20" cy="20" r="14" fill="#b9b9b5"/><path d="M20 13v14M13 20h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'); };

  /* ---------- estado da tela ---------- */
  let m = null, caixa = null, volta = null, tDemo = [];
  const gTam = p => p.grupos.findIndex(g => g.max === 1 && !g.opcoes.some(o => o.ing));
  const gIng = p => p.grupos.findIndex(g => g.opcoes.some(o => o.ing));
  const conta = i => m.seq.filter(x => x === i).length;
  /* pizza por sabores: cada tamanho aceita `sab` sabores; a loja escolhe cobrar pela média ou pelo sabor mais caro */
  const maxSab = () => m.p.grupos[gTam(m.p)] ? m.p.grupos[gTam(m.p)].opcoes[m.tam].sab || 2 : 2;
  const regra = l => !l.length ? 0 : S.loja.regraSabor === 'maior' ? Math.max(...l) : Math.round(l.reduce((a, b) => a + b, 0) / l.length * 100) / 100;
  const outros = p => p.grupos.map((g, i) => [g, i]).filter(([, i]) => i !== gTam(p) && i !== gIng(p));
  const precoExtra = () => outros(m.p).reduce((a, [g, i]) => a + (m.extra[i] || []).reduce((b, o) => b + g.opcoes[o].preco, 0), 0);
  const preco = () => { const p = m.p, t = gTam(p), l = m.seq.map(i => p.grupos[gIng(p)].opcoes[i].preco); return p.preco + (t >= 0 ? p.grupos[t].opcoes[m.tam].preco : 0) + (p.sabores ? regra(l) : l.reduce((a, b) => a + b, 0)) + precoExtra(); };
  /* menor preço que dá para pagar de verdade (base + o obrigatório mais barato de cada grupo) */
  function aPartir(p) { const min = l => Math.min(...l.map(o => o.preco)); return p.preco + p.grupos.reduce((a, g) => a + (g.min ? min(g.opcoes) * (p.sabores ? 1 : g.min) : 0), 0); }

  const seta = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>', vv = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';

  function abrir(p, ctx = 'cli') {
    fechar(true);
    if (!p || gIng(p) < 0) return false;
    m = { p, ctx, extra: {}, tam: 0, seq: [], abertas: false, estado: 'montando', ultimo: 0 };
    outros(p).forEach(([g, i]) => { m.extra[i] = g.min && g.max === 1 ? [Math.max(0, g.opcoes.findIndex(o => !o.esg))] : []; });
    volta = document.activeElement;
    caixa = document.createElement('div'); caixa.className = 'mt'; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-modal', 'true'); caixa.setAttribute('aria-label', p.nome);
    const t = gTam(p), g = p.grupos[gIng(p)];
    caixa.innerHTML = `<header class="mt-cab"><button class="mt-v" data-mt="voltar" aria-label="Voltar ao cardápio">${seta}</button><h2 tabindex="-1">${esc(p.nome)}</h2><button class="mt-v mt-sac" data-mt="ver"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 12H4zM9 10V7a3 3 0 0 1 6 0v3"/></svg><b></b></button></header>
      <div class="mt-meio"><section class="mt-palco-c">${t >= 0 ? `<div class="mt-tam" role="group" aria-label="${esc(p.grupos[t].nome)}">${p.grupos[t].opcoes.map((o, i) => `<button data-tam="${i}" aria-pressed="${!i}">${esc(o.nome)}</button>`).join('')}</div>` : ''}
        <div class="mt-palco ${p.monte}" aria-hidden="true"></div>
        <div class="mt-dica"><span role="status" aria-live="polite">${p.sabores ? 'Escolha o sabor. Dá para misturar' : 'Toque num ingrediente para colocar'}</span>${p.monte === 'pilha' ? '<button data-mt="camadas" aria-pressed="false">Ver camadas</button>' : ''}</div></section>
      <section class="mt-ings" aria-label="${esc(g.nome)}"><div class="mt-gt"><b>${esc(g.nome)}</b><span class="mt-cont"></span></div><div class="mt-grade">${g.opcoes.map((o, i) => `<div class="mt-i ${o.esg ? 'esg' : ''}" data-i="${i}"><button class="mt-p" data-mais="${i}" ${o.esg ? 'disabled' : ''}><span class="mt-d">${o.foto ? `<img src="${esc(o.foto)}" alt="" class="cheio">` : ic(o.ing)}</span><span class="mt-n">${esc(o.nome)}</span><span class="mt-r">${o.esg ? 'em falta' : o.preco ? '+ ' + brl(o.preco) : 'incluso'}</span></button><span class="mt-q" aria-hidden="true"></span><button class="mt-t" data-menos="${i}" aria-label="Tirar ${esc(o.nome)}" hidden>−</button></div>`).join('')}</div>
        ${outros(p).map(([x, k]) => `<div class="mt-ex" role="group" aria-label="${esc(x.nome)}"><b>${esc(x.nome)}</b><div>${x.opcoes.map((o, q) => `<button data-ex="${k},${q}" aria-pressed="false" ${o.esg ? 'disabled' : ''}>${esc(o.nome)}${o.esg ? '<small>em falta</small>' : o.preco ? `<small>+ ${brl(o.preco)}</small>` : ''}</button>`).join('')}</div></div>`).join('')}
        <p class="mt-ilu">Imagem ilustrativa.</p></section></div>
      <footer class="mt-pe"></footer>`;
    document.body.append(caixa); document.body.classList.add('com-mt');
    ['app', 'demo'].forEach(i => { const e = document.getElementById(i); if (e) e.inert = true; });
    caixa.addEventListener('click', clique); addEventListener('keydown', tecla); addEventListener('popstate', saiuVoltando); addEventListener('resize', arruma);
    try { history.pushState({ mt: 1 }, ''); } catch (e) { }
    (p.sabores ? [...new Set(g.opcoes.flatMap(o => o.rec))].map(ing => ({ ing })) : g.opcoes).forEach(o => (PEDACOS[o.ing] ? PEDACOS[o.ing][0] : COBRE[o.ing] ? [o.ing] : L[o.ing] && L[o.ing][0] ? [L[o.ing][0]] : []).forEach(n => { new Image().src = foto(n); }));
    base(); pinta();
    if (!calmo()) caixa.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' });
    caixa.querySelector('h2').focus({ preventScroll: true });
    return true;
  }
  function fechar(direto) {
    tDemo.forEach(clearTimeout); tDemo = [];
    if (!caixa) return;
    caixa.remove(); caixa = null; m = null; document.body.classList.remove('com-mt');
    ['app', 'demo'].forEach(i => { const e = document.getElementById(i); if (e) e.inert = false; });
    removeEventListener('keydown', tecla); removeEventListener('popstate', saiuVoltando); removeEventListener('resize', arruma);
    if (history.state && history.state.mt) { if (direto === true) { try { history.replaceState(null, ''); } catch (e) { } } else history.back(); }
    try { volta && volta.isConnected && volta.focus({ preventScroll: true }); } catch (e) { }
  }
  function saiuVoltando() { fechar(true); }
  function tecla(e) {
    if (e.key === 'Escape') { e.preventDefault(); fechar(); }
    if (e.key === 'Tab') { const f = [...caixa.querySelectorAll('button:not([disabled]):not([hidden])')], a = document.activeElement; if (!f.length) return; if (e.shiftKey && (a === f[0] || !f.includes(a))) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
  }
  function clique(e) {
    const b = e.target.closest('button'); if (!b || !m) return; const d = b.dataset;
    if (d.mt === 'voltar') return fechar();
    if (d.mt === 'ver') { const cx = m.ctx; fechar(true); return verCart(cx); }
    if (d.mt === 'outro') { const p = produto(); return p ? abrir(p, m.ctx) : fechar(); }
    if (d.mt === 'camadas') { m.abertas = !m.abertas; return pinta(); }
    if (m.estado !== 'montando') return;
    if (d.ex) { const [k, q] = d.ex.split(',').map(Number), x = m.p.grupos[k], l = m.extra[k], tem = l.includes(q); if (x.max === 1) m.extra[k] = tem && !x.min ? [] : [q]; else if (tem) m.extra[k] = l.filter(v => v !== q); else if (l.length >= x.max) return diz(`${x.nome}: até ${x.max}`); else l.push(q); m.ultimo = 0; borda(); return pinta(x.nome + ': ' + (m.extra[k].map(v => x.opcoes[v].nome).join(', ') || 'sem')); }
    if (d.tam != null) { m.tam = +d.tam; if (m.p.sabores && m.seq.length > maxSab()) { m.seq.length = maxSab(); fatias(-1); } m.ultimo = 0; base(); return pinta(m.p.grupos[gTam(m.p)].nome + ': ' + b.textContent); }
    if (d.mais != null) return mais(+d.mais);
    if (d.menos != null) return menos(+d.menos);
    if (d.mt === 'por') return por();
  }
  const produto = () => S.produtos.find(x => x.id === m.p.id && !x.esgotado);

  function mais(i) {
    const g = m.p.grupos[gIng(m.p)], o = g.opcoes[i], n = conta(i);
    if (o.esg) return; prontaMassa();
    if (m.p.sabores) {
      if (n) return menos(i); const mx = maxSab(); let t;
      if (mx === 1 && m.seq.length) { m.seq = [i]; t = o.nome; } else if (m.seq.length >= mx) { treme(i); return diz(`Neste tamanho cabem ${mx} sabores. Tire um para trocar`); } else { m.seq.push(i); const q = m.seq.length; t = q < 2 ? o.nome + (mx > 1 ? '. Quer outro sabor? Toque nele' : '') : q === 2 ? 'Meio a meio: ' + m.seq.map(x => g.opcoes[x].nome).join(' e ') : q + ' sabores'; }
      m.ultimo = 0; fatias(m.seq.length - 1); vibra(); return pinta(t);
    }
    if (n >= MAX_IGUAL) { treme(i); return diz(`${o.nome}: no máximo ${MAX_IGUAL} porções`); }
    if (m.seq.length >= g.max) { treme(i); return diz(`Cabem até ${g.max} porções`); }
    m.seq.push(i); m.ultimo = o.preco; poe(i, n); pinta(n ? o.nome + ' em dobro' : o.nome + ' no ponto');
    try { navigator.vibrate && navigator.vibrate(12); } catch (e) { }
  }
  function menos(i) {
    const ix = m.seq.lastIndexOf(i); if (ix < 0) return;
    const o = m.p.grupos[gIng(m.p)].opcoes[i], n = conta(i) - 1; m.seq.splice(ix, 1); m.ultimo = 0;
    if (m.p.sabores) { fatias(-1); return pinta(o.nome + ' saiu'); }
    const els = [...caixa.querySelectorAll(`.mt-palco [data-ing="${i}"][data-n="${n}"]`)];
    els.forEach((el, k) => { el.removeAttribute('data-ing'); if (el._c) return tira(el); el.classList.add('saiu'); if (calmo()) return el.remove(); el.style.opacity = 0; setTimeout(() => el.remove(), 260); });
    pinta(o.nome + (n ? ': uma porção' : ' saiu'));
    if (!n) { const b = caixa.querySelector(`[data-mais="${i}"]`); b && b.focus({ preventScroll: true }); }
  }
  function treme(i) { const el = caixa.querySelector(`[data-i="${i}"]`); if (!calmo()) el.animate([{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 220 }); }
  function diz(t) { caixa.querySelector('.mt-dica span').textContent = t; }

  /* ---------- palco ---------- */
  function camada(k, nome, i, n) {
    const [f, w, a, pende, sobe] = L[k] || L.picles, el = document.createElement('div'); el.className = 'mt-l'; if (i != null) { el.dataset.ing = i; el.dataset.n = n; } else el.dataset.fixo = k;
    el.style.cssText = `width:${w}px;height:${a}px;margin-left:${-w / 2}px`; el.innerHTML = `${f ? `<img src="${foto(f)}" alt="" width="${w}" height="${a}">` : '<canvas width="448" height="448"></canvas>'}<i>${esc(nome)}</i>`;
    el._c = { k, pende, sobe, y: 0, v: 0, r: 0, vr: 0, modo: 'mola', w }; el.style.setProperty('--m', a - pende - Math.min(sobe, 60) / 2 + 'px'); return el;
  }
  const vivas = () => [...caixa.querySelectorAll('.mt-palco .mt-pilha>.mt-l:not(.saiu)')];
  function base() {
    const pal = caixa.querySelector('.mt-palco'), p = m.p;
    if (p.monte === 'pilha') {
      if (!pal.firstChild) { pal.innerHTML = '<div class="mt-pilha"><div class="mt-chao"></div></div>'; m.fis = { sq: 0, vsq: 0, e: 0 }; const pi = pal.firstChild; pi.append(camada('paobaixo', 'Pão'), camada('carne', 'Carne'), camada('paocima', 'Pão')); return arruma(true); }
      const pi = pal.firstChild, carnes = pi.querySelectorAll('[data-fixo=carne]');
      if (m.tam && carnes.length < 2) { const el = camada('carne', 'Carne'); carnes[0].after(el); solta(el); } else if (!m.tam && carnes.length > 1) tira(carnes[1]);
      arruma();
    } else {
      if (!pal.firstChild) { const z = p.monte === 'pizza'; pal.innerHTML = `<div class="mt-prato"><img class="mt-b" src="${foto(z ? 'massa' : p.monte === 'pastel' ? 'massapastel' : 'acai')}" alt="">${z ? `<img class="mt-b mt-molho" src="${foto('molhotomate')}" alt="">` : ''}<div class="mt-cobre"></div><div class="mt-ped"></div></div>`; }
      if (p.monte === 'pizza' && !m.aberta) { m.aberta = 1; if (window.PCForno) { const cc = caixa.querySelector('.mt-palco-c'); cc.classList.add('banc'); cc.prepend(PCForno.bancada(cc.clientWidth, cc.clientHeight)); pal.insertAdjacentHTML('afterbegin', `<div class="mt-pa">${PCForno.pa}</div>`); if (!calmo()) pal.firstChild.animate([{ transform: 'translateY(520px)' }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.2,.8,.2,1)' }); } if (!calmo()) abreMassa(pal); }
      const n = p.grupos[gTam(p)] ? p.grupos[gTam(p)].opcoes.length : 1; pal.style.setProperty('--tam', n > 1 ? .84 + .16 * m.tam / (n - 1) : 1);
    }
  }
  /* a bolinha de massa cai na farinha, gira e abre; tocar num sabor antes da hora termina na hora */
  function abreMassa(pal) {
    const pr = pal.querySelector('.mt-prato'), lado = pr.offsetWidth || 260, b = document.createElement('div'); b.className = 'mt-bola'; pr.append(b); m.massa = [];
    const vai = (el, q, delay, duration, easing) => { const a = el.animate(q, { delay, duration, easing, fill: 'both' }); m.massa.push(a); return a; };
    vai(b, [{ transform: 'translate(-50%,-190%) scale(.9)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }], 420, 330, 'cubic-bezier(.5,0,.9,.6)'); vai(b, [{ scale: '1' }, { scale: '1.25', opacity: 1, offset: .5 }, { scale: '1.6', opacity: 0 }], 750, 300, 'ease-out').finished.then(() => b.remove(), () => b.remove());
    const ms = pr.querySelector('.mt-b'); vai(ms, [{ scale: '.3', rotate: '-260deg', opacity: 0 }, { scale: '.42', rotate: '-210deg', opacity: 1, offset: .16 }, { scale: '.8', rotate: '-60deg', offset: .55 }, { scale: '1.05', rotate: '-8deg', offset: .82 }, { scale: '1', rotate: '0deg' }], 810, 1050, 'linear');
    const f = document.createElement('div'); f.className = 'mt-farinha'; pal.append(f); for (let k = 0; k < 26; k++) { const e = document.createElement('i'), a = k * 2.4, d = lado * (.24 + (k * 7 % 10) * .032), t = 5 + k * 5 % 9; e.style.cssText = `width:${t}px;height:${t}px`; f.append(e); vai(e, [{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { opacity: .95, offset: .15 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d * .8}px) scale(1.5)`, opacity: 0 }], 745 + k % 4 * 26, 900, 'cubic-bezier(.1,.7,.3,1)'); } /* a concha espalha o molho em espiral */
    const co = document.createElement('div'); co.className = 'mt-concha'; co.innerHTML = '<svg viewBox="0 0 120 300" aria-hidden="true"><path d="M60 62L104 288" stroke="#59626a" stroke-width="13" stroke-linecap="round"/><path d="M60 62L103 284" stroke="#c9d0d6" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="52" r="46" fill="#8d969e"/><circle cx="60" cy="50" r="42" fill="#d6dce1"/><circle cx="60" cy="52" r="34" fill="#b32012"/><path d="M40 40Q52 28 70 32" stroke="#ff8a70" stroke-width="6" stroke-linecap="round" fill="none"/></svg>'; pal.append(co);
    const qs = [{ transform: `translate(${lado * .2}px,${-lado * .9}px)`, opacity: 0 }, { transform: 'translate(0,0)', opacity: 1, offset: .12 }]; for (let k = 1; k <= 40; k++) { const u = k / 40, a = u * 6.2832 * 2.6, d = lado * .37 * u; qs.push({ transform: `translate(${(Math.cos(a) * d).toFixed(1)}px,${(Math.sin(a) * d).toFixed(1)}px)`, opacity: 1, offset: .12 + u * .74 }); } qs.push({ transform: `translate(${lado * .8}px,${-lado * .7}px)`, opacity: 0 });
    vai(co, qs, 1650, 2150, 'linear').finished.then(() => co.remove(), () => co.remove());
    const tira = () => f.remove(); m.massa[m.massa.length - 2].finished.then(tira, tira);
  }
  const prontaMassa = () => { if (m && m.massa) { m.massa.forEach(a => { try { a.finish(); } catch (e) { } }); m.massa = null; const ml = caixa && caixa.querySelector('.mt-molho'); if (ml) ml.getAnimations().forEach(a => { try { a.finish(); } catch (e) { } }); } };
  /* física da pilha: gravidade na queda, mola para assentar, amassada no impacto */
  function solta(el, espera = 0) { const c = el._c; if (calmo()) return; c.modo = 'cai'; c.y = null; c.v = 0; c.r = (Math.random() < .5 ? -1 : 1) * (4 + Math.random() * 4); c.espera = espera; }
  function arruma(ja) {
    if (!caixa || m.p.monte !== 'pilha') return;
    caixa.classList.toggle('vendo', m.abertas); const pal = caixa.querySelector('.mt-palco'), pi = pal.firstChild, ls = vivas(); let y = 0;
    ls.forEach((el, z) => { const c = el._c; el.style.zIndex = z + 1; c.alvo = y; y += m.abertas ? Math.max(104, c.sobe + 66) : c.sobe; });
    const alt = y + 300, leg = m.abertas ? 122 : 0; m.fis.ea = Math.min(.62, (pal.clientHeight - 14) / alt, (pal.clientWidth - 8 - leg) / 720); m.fis.dx = -leg / 2; pi.classList.toggle('abertas', m.abertas);
    if (ja === true || calmo() || !m.fis.e) { m.fis.e = m.fis.ea; m.fis.x = m.fis.dx; ls.forEach(el => { const c = el._c; if (c.modo !== 'cai') { c.y = c.alvo; c.v = 0; c.r = 0; } }); }
    anda();
  }
  function anda() { if (m.raf) return; let ant = 0; const eu = m; const passo = t => { if (m !== eu || !caixa) return; const dt = Math.min(.032, ant ? (t - ant) / 1000 : .016); ant = t; const vivo = quadro(dt / 2) | quadro(dt / 2); desenha(); if (vivo) m.raf = requestAnimationFrame(passo); else m.raf = 0; }; m.raf = requestAnimationFrame(passo); }
  function quadro(dt) {
    const f = m.fis, ls = vivas(), noAr = ls.some(e => e._c.modo === 'cai' && e._c.k !== 'paocima') || ls.some(e => e._c.derr != null && e._c.derr < 1.15); let vivo = false;
    const topo = ls[ls.length - 1];
    ls.forEach(el => {
      const c = el._c;
      if (c.derr != null && c.derr < 5) { c.derr += dt; vivo = true; }
      if (c.modo === 'cai') {
        vivo = true; if (c.y == null) c.y = c.alvo + 430; if (c.espera > 0) { c.espera -= dt; return; }
        c.v -= 3300 * dt; c.y += c.v * dt; c.r *= 1 - 3.2 * dt;
        if (c.y <= c.alvo) { c.y = c.alvo; f.vsq += Math.min(1.5, -c.v / 1000) * (c.k === 'carne' || c.k === 'paocima' ? 1 : .6); c.v *= -.12; c.modo = 'mola'; vibra(); }
        return;
      }
      /* o pão de cima levanta enquanto algo entra por baixo e depois assenta */
      const alvo = el === topo && noAr && !calmo() ? c.alvo + 165 : c.alvo, k = el === topo && noAr ? 90 : 210, am = el === topo && noAr ? 17 : 22;
      const antes = c.y - alvo; c.v += ((alvo - c.y) * k - c.v * am) * dt; c.y += c.v * dt; c.r += -c.r * 9 * dt;
      if (el === topo && !noAr && antes > 6 && c.y - alvo <= 0) f.vsq += .55;
      if (Math.abs(alvo - c.y) > .3 || Math.abs(c.v) > 3) vivo = true;
    });
    f.vsq += (-f.sq * 330 - f.vsq * 15) * dt; f.sq += f.vsq * dt; f.e += (f.ea - f.e) * Math.min(1, dt * 9); f.x += (f.dx - f.x) * Math.min(1, dt * 9);
    if (Math.abs(f.sq) > .0006 || Math.abs(f.vsq) > .01 || Math.abs(f.ea - f.e) > .0005 || Math.abs(f.dx - f.x) > .2) vivo = true;
    return vivo;
  }
  function desenha() {
    const pi = caixa.querySelector('.mt-pilha'), f = m.fis, sq = f.sq; pi.style.setProperty('--e', f.e); pi.style.transform = `translate3d(${f.x}px,0,0) scale(${f.e})`;
    vivas().forEach(el => { const c = el._c; if (c.y == null) { el.style.opacity = 0; return; } el.style.opacity = c.modo === 'cai' ? Math.min(1, (c.alvo + 440 - c.y) / 60) : 1; el.style.transform = `translate3d(0,${-(c.y * (1 - sq) - c.pende)}px,0) rotate(${c.r}deg) scale(${1 + sq * .35},${1 - sq * .7})`; if (c.derr != null && c.derr < 5.05) derrama(el.firstElementChild, c.derr, +el.dataset.n || 0); });
  }
  const vibra = () => { try { navigator.vibrate && navigator.vibrate(8); } catch (e) { } };
  function tira(el) { el.classList.add('saiu'); if (calmo()) return el.remove(); const t = el.style.transform; el.animate([{ transform: t, opacity: 1 }, { transform: t + ' translate(150px,-60px) rotate(9deg)', opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.4,0,.8,.5)', fill: 'forwards' }).onfinish = () => el.remove(); }

  function poe(i, n) {
    const p = m.p, o = p.grupos[gIng(p)].opcoes[i], pal = caixa.querySelector('.mt-palco'), quieto = calmo();
    if (p.monte === 'pilha') {
      const el = camada(o.ing, o.nome, i, n); pal.querySelector('[data-fixo=paocima]').before(el);
      if (o.ing === 'molho') { el._c.derr = quieto ? 5 : -.32; el._c.r = 0; } else solta(el, .12);
      arruma(); if (o.ing === 'molho') { el._c.y = el._c.alvo; if (quieto) derrama(el.firstElementChild, 5, n); } return;
    }
    const lado = pal.querySelector('.mt-prato').offsetWidth || 260, onde = pal.querySelector('.mt-ped');
    if (['condensado', 'docedeleite', 'fiochoc'].includes(o.ing)) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 420; cv.className = 'mt-c'; cv.dataset.ing = i; cv.dataset.n = n; onde.append(cv); if (quieto) return fio(cv, 1, n, o.ing);
      const t0 = performance.now(), vai = t => { if (!cv.isConnected) return; const u = Math.min(1, Math.max(0, (t - t0) / 1900)); fio(cv, u, n, o.ing); if (u < 1) requestAnimationFrame(vai); }; return requestAnimationFrame(vai);
    }
    if (COBRE[o.ing]) return cobre(o.ing, i, n, !quieto, 0, 6.2832, p.monte === 'pizza' && o.ing === 'mussarela' ? pal.querySelector('.mt-cobre') : onde);
    pedacos(o.ing, i, n, !quieto, 0, 6.2832, onde, lado);
  }
  const setor = (a0, a1) => { if (a1 - a0 > 6.2) return ''; const l = ['50% 50%']; for (let k = 0; k <= 24; k++) { const a = a0 + (a1 - a0) * k / 24; l.push(`${(50 + Math.cos(a) * 75).toFixed(2)}% ${(50 + Math.sin(a) * 75).toFixed(2)}%`); } return `polygon(${l.join(',')})`; };
  function cobre(ing, i, n, anima, a0, a1, onde) {
    const el = document.createElement('img'), prato = caixa && caixa.querySelector('.mt-prato'), lado = prato && prato.offsetWidth || 260; el.src = foto(ing); el.alt = ''; el.className = 'mt-c'; el.dataset.ing = i; el.dataset.n = n;
    const cl = setor(a0, a1); if (cl) { const cx = document.createElement('div'); cx.className = 'mt-c'; cx.style.cssText = `filter:none;clip-path:${cl}`; cx.append(el); onde.append(cx); } else { if (n) el.style.rotate = '74deg'; onde.append(el); } if (!anima) return;
    el.animate([{ opacity: 0 }, { opacity: 0, offset: .12 }, { opacity: 1 }], { duration: 1600, easing: 'ease-in-out' });
    const ch = document.createElement('div'); ch.className = 'mt-chuva'; prato.append(ch); const cor = COBRE[ing], fino = ing === 'leiteempo', q = (fino ? 70 : 54) * Math.max(.4, (a1 - a0) / 6.2832) | 0;
    for (let k = 0; k < q; k++) { const s = document.createElement('b'), a = a0 + Math.random() * (a1 - a0), d = 38 * Math.sqrt(Math.random()), t = lado / 300, w = (fino ? 2.5 : ing === 'mussarela' ? 13 : 6) * t, h = (fino ? 2.5 : ing === 'pacoca' ? 5 : 3) * t, g = Math.random() * 360; s.style.cssText = `left:${50 + Math.cos(a) * d}%;top:${50 + Math.sin(a) * d}%;width:${w}px;height:${h}px;background:${cor[k % cor.length]}`; ch.append(s);
      s.animate([{ transform: `translate(${(Math.random() - .5) * 50}px,${-lado * .75}px) scale(1.9) rotate(${g}deg)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: `translate(0,0) scale(1) rotate(${g + 200}deg)`, opacity: 1, offset: .92 }, { transform: `scale(1) rotate(${g + 200}deg)`, opacity: 0 }], { duration: 620 + Math.random() * 240, delay: Math.random() * 950, easing: 'cubic-bezier(.5,.05,.9,.65)', fill: 'both' }); }
    setTimeout(() => ch.remove(), 2100);
  }
  function pedacos(ing, i, n, anima, a0, a1, onde, lado, atraso = 0) {
    const [fs, q0, tam] = PEDACOS[ing] || [['catupiry0'], 7, 13], parte = (a1 - a0) / 6.2832, q = parte > .99 ? q0 : Math.max(2, Math.round(q0 * parte * 1.1));
    for (let k = 0; k < q; k++) {
      const dd = parte > .99 ? 35.5 * Math.sqrt((k + .5) / q) : 9 + 27 * Math.sqrt((k + .4) / q), folga = parte > .99 ? 0 : Math.min((a1 - a0) * .42, tam * .42 / dd), a = parte > .99 ? k * 2.39996 + i * 1.13 + n * 1.9 : a0 + folga + (a1 - a0 - 2 * folga) * ((k * .618 + i * .37) % 1), gira = (k * 67 + i * 41 + n * 30) % 360, el = document.createElement('img'), t = tam * (.92 + (k * 7 % 5) * .04); el.src = foto(fs[k % fs.length]); el.alt = '';
      el.className = 'mt-s'; el.dataset.ing = i; el.dataset.n = n; el.style.cssText = `left:${50 + Math.cos(a) * dd}%;top:${50 + Math.sin(a) * dd}%;width:${t}%;transform:translate(-50%,-50%) rotate(${gira}deg)`; onde.append(el);
      if (anima) { const T = 'translate(-50%,-50%) ', r = `rotate(${gira}deg)`, dx = (Math.random() - .5) * 40;
        el.animate([{ transform: `${T}translate(${dx}px,${-lado * .8}px) scale(1.75) rotate(${gira - 130 + Math.random() * 80}deg)`, opacity: 0, easing: 'cubic-bezier(.45,.05,.85,.6)' }, { opacity: 1, offset: .16 }, { transform: `${T}scale(1) ${r}`, opacity: 1, offset: .66, easing: 'ease-out' }, { transform: `${T}scale(1.05,.95) ${r}`, offset: .74, easing: 'ease-in-out' }, { transform: `${T}translate(0,-3px) scale(1.02) ${r}`, offset: .84, easing: 'ease-in-out' }, { transform: T + r }], { duration: 920, delay: atraso + k * (q > 15 ? 36 : 88) + Math.random() * 60, fill: 'backwards' }); }
    }
  }
  /* pizza dividida: redesenha as fatias; só a nova cai */
  function fatias(nova) {
    prontaMassa();
    const pal = caixa.querySelector('.mt-palco'), cb = pal.querySelector('.mt-cobre'), pd = pal.querySelector('.mt-ped'), lado = pal.querySelector('.mt-prato').offsetWidth || 260, n = m.seq.length, ops = m.p.grupos[gIng(m.p)].opcoes; cb.innerHTML = pd.innerHTML = ''; pal.querySelectorAll('.mt-chuva').forEach(e => e.remove());
    m.seq.forEach((i, k) => { const a0 = -1.5708 + 6.2832 * k / n, a1 = a0 + 6.2832 / n, an = k === nova && !calmo(); let at = 0; ops[i].rec.forEach((ing, z) => { if (COBRE[ing]) cobre(ing, i + z, 0, an, a0, a1, cb); else pedacos(ing, i + z * 3, 0, an, a0, a1, pd, lado, at); at += 620; }); });
    if (n > 1) { const l = document.createElement('div'); l.className = 'mt-corte'; l.innerHTML = m.seq.map((_, k) => `<b style="rotate:${360 * k / n}deg"></b>`).join(''); pd.append(l); }
  }
  function borda() { const pr = caixa.querySelector('.mt-prato'); if (!pr) return; pr.querySelector('.mt-borda')?.remove(); for (const [g, i] of outros(m.p)) { const o = g.opcoes[(m.extra[i] || [])[0]]; if (o && o.cor && CREMES[o.cor]) { const cv = document.createElement('canvas'); cv.width = cv.height = 420; cv.className = 'mt-c mt-borda'; cordao(cv, CREMES[o.cor]); pr.append(cv); if (!calmo()) { cv.classList.add('mt-passa'); pr.querySelector('.mt-bis')?.remove(); const bi = document.createElement('div'); bi.className = 'mt-bis'; bi.innerHTML = `<svg viewBox="0 0 100 190" aria-hidden="true"><path d="M44 188L56 188L63 158H37Z" fill="#c3cad0"/><path d="M36 160Q10 90 14 40Q50 14 86 40Q90 90 64 160Z" fill="#f6f3ec"/><path d="M36 160Q22 110 24 62M50 160V56M64 160Q78 110 76 62" stroke="#d8d1c3" stroke-width="4" fill="none"/><path d="M14 42Q50 62 86 42Q74 6 50 8Q26 6 14 42Z" fill="rgb(${CREMES[o.cor].join(',')})"/></svg>`; pr.append(bi); const tb = () => bi.remove(); bi.animate([{ rotate: '0deg', opacity: 0 }, { rotate: '12deg', opacity: 1, offset: .04 }, { rotate: '350deg', opacity: 1, offset: .96 }, { rotate: '360deg', opacity: 0 }], { duration: 1900, easing: 'linear' }).finished.then(tb, tb); } } } }
  /* pastel: a massa dobra, sela e vira pastel frito */
  function dobra(pal) {
    const pr = pal.querySelector('.mt-prato'), frito = document.createElement('img'); frito.src = foto('pastel'); frito.alt = ''; frito.className = 'mt-frito'; pal.append(frito); if (calmo()) { pr.style.opacity = 0; return; }
    const tampa = document.createElement('img'); tampa.src = foto('massapastel'); tampa.alt = ''; tampa.className = 'mt-tampa'; const cima = pr.cloneNode(true); cima.className = 'mt-dobra'; pr.append(cima, tampa); [...pr.children].forEach(e => { if (e !== cima && e !== tampa) e.style.clipPath = 'inset(49.5% 0 0 0)'; });
    cima.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(-90deg)' }], { duration: 380, easing: 'ease-in', fill: 'forwards' }); tampa.animate([{ transform: 'rotateX(90deg)', opacity: 1 }, { transform: 'rotateX(0)', opacity: 1 }], { duration: 380, delay: 380, easing: 'ease-out', fill: 'both' });
    pr.animate([{ opacity: 1, filter: 'none' }, { opacity: 1, filter: 'sepia(.7) saturate(2.2) brightness(.86)', offset: .7 }, { opacity: 0, filter: 'sepia(1) saturate(2.6) brightness(.8)' }], { duration: 900, delay: 820, fill: 'forwards' }); frito.animate([{ opacity: 0, transform: 'translate(-50%,-18%) scale(.93)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.04)', offset: .7 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: 760, delay: 1250, easing: 'cubic-bezier(.3,.8,.3,1)', fill: 'backwards' });
  }
  function vapor(pal) { if (calmo()) return; const v = document.createElement('div'); v.className = 'mt-vapor'; v.innerHTML = '<b></b><b></b><b></b><b></b>'; pal.append(v); setTimeout(() => v.remove(), 4200); }

  function pinta(txt) {
    const p = m.p, g = p.grupos[gIng(p)], ok = m.seq.length >= (g.min || 0);
    if (txt) diz(txt.replace(/ no ponto$/, ' colocado').replace(/^(.*) colocado$/, 'Colocou: $1'));
    caixa.querySelectorAll('[data-tam]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.tam === m.tam));
    caixa.querySelectorAll('.mt-i').forEach(el => { const i = +el.dataset.i, n = conta(i), o = g.opcoes[i]; el.classList.toggle('on', n > 0); el.querySelector('.mt-q').innerHTML = n > 1 ? '×' + n : n ? vv : ''; el.querySelector('.mt-t').hidden = !n || m.estado !== 'montando'; el.querySelector('.mt-p').setAttribute('aria-label', `${o.nome}, ${o.esg ? 'em falta' : o.preco ? 'mais ' + brl(o.preco) : 'incluso'}${n ? `, ${n} no pedido` : ''}`); });
    caixa.querySelector('.mt-cont').textContent = p.sabores ? (maxSab() > 1 ? `até ${maxSab()} sabores` : '1 sabor') : `${m.seq.length} de ${g.max}`;
    if (p.sabores) { const base_ = p.preco + p.grupos[gTam(p)].opcoes[m.tam].preco; caixa.querySelectorAll('.mt-i').forEach(el => { const o = g.opcoes[+el.dataset.i]; if (!o.esg) el.querySelector('.mt-r').textContent = brl(base_ + o.preco); const k = m.seq.indexOf(+el.dataset.i); if (k >= 0 && m.seq.length > 1) el.querySelector('.mt-q').textContent = '1/' + m.seq.length; }); }
    caixa.querySelectorAll('[data-ex]').forEach(b => { const [k, q] = b.dataset.ex.split(',').map(Number); b.setAttribute('aria-pressed', (m.extra[k] || []).includes(q)); });
    const bc = caixa.querySelector('[data-mt=camadas]'); if (bc) { bc.setAttribute('aria-pressed', m.abertas); bc.textContent = m.abertas ? 'Fechar o lanche' : 'Ver camadas'; }
    caixa.classList.toggle('feito', m.estado !== 'montando');
    const sc = caixa.querySelector('.mt-sac'), qs = ui[m.ctx].cart.reduce((a, i) => a + i.qtd, 0) - (m.estado === 'pondo' && m.emb ? 1 : 0); sc.lastElementChild.textContent = qs || ''; sc.setAttribute('aria-label', qs ? `Ver pedido, ${qs} ${qs > 1 ? 'itens' : 'item'}` : 'Ver pedido, vazio');
    const pe = caixa.querySelector('.mt-pe');
    if (m.estado === 'montando') pe.innerHTML = `<button class="mt-bt ${ok ? '' : 'vazio'}" data-mt="por"><span>${ok ? 'Adicionar' : p.sabores ? 'Escolha o sabor' : 'Escolha os ingredientes'}</span><span class="mt-val">${m.ultimo ? `<small>+ ${brl(m.ultimo)}</small>` : ''}<b>${brl(preco())}</b></span></button>`;
    else if (m.estado === 'pondo') pe.innerHTML = `<button class="mt-bt ok" disabled><span class="mt-ok">${vv} Adicionado</span><b>${brl(m.valor)}</b></button>`;
    else { const c = ui[m.ctx].cart, t = c.reduce((a, i) => a + itemTotal(i), 0); pe.innerHTML = `<button class="mt-bt mt-sec" data-mt="outro">Montar outro</button><button class="mt-bt" data-mt="ver"><span class="mt-nq">Ver pedido</span><b>${brl(t)}</b></button>`; pe.lastElementChild.focus({ preventScroll: true }); }
    arruma();
  }

  function por() {
    const p0 = m.p, g0 = p0.grupos[gIng(p0)];
    if (m.seq.length < (g0.min || 0)) { diz('Escolha pelo menos ' + (g0.min > 1 ? g0.min + ' ingredientes' : p0.sabores ? '1 sabor' : '1 ingrediente')); if (!calmo()) caixa.querySelector('.mt-grade').animate([{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 240 }); return; }
    /* confere de novo com o cardápio de agora: a loja pode ter mudado preço ou marcado em falta com a tela aberta */
    const p = produto(); if (!p || gIng(p) < 0) { fechar(true); return toast('Este item acabou de sair do cardápio'); }
    const gi = gIng(p), ti = gTam(p), antes = preco(), adics = [];
    if (ti >= 0) { const o = p.grupos[ti].opcoes[m.tam]; if (o) adics.push({ grupo: p.grupos[ti].nome, nome: o.nome, preco: o.preco }); }
    let falta = '';
    m.seq.forEach(i => { const nome = m.p.grupos[gIng(m.p)].opcoes[i].nome, o = p.grupos[gi].opcoes.find(x => x.nome === nome); if (!o || o.esg) falta = nome; else adics.push(p.sabores ? { grupo: p.grupos[gi].nome, nome: (m.seq.length > 1 ? `1/${m.seq.length} ` : '') + o.nome, preco: 0, op: o.nome, v: o.preco } : { grupo: p.grupos[gi].nome, nome: o.nome, preco: o.preco }); });
    outros(p).forEach(([g, k]) => (m.extra[k] || []).forEach(q => { const nome = m.p.grupos[k].opcoes[q].nome, o = g.opcoes.find(x => x.nome === nome); if (!o || o.esg) falta = nome; else if (o.preco || !/^(tradicional|sem )/i.test(o.nome)) adics.push({ grupo: g.nome, nome: g.nome === 'Borda' ? 'Borda ' + o.nome.toLowerCase() : o.nome, op: o.nome, preco: o.preco }); }));
    const item = { pid: p.id, nome: p.nomePed || p.nome, preco: p.preco + (p.sabores ? regra(adics.filter(a => a.v != null).map(a => a.v)) : 0), setor: p.setor, qtd: 1, adics, tirar: [], obs: '' };
    if (falta || Math.abs(itemTotal(item) - antes) > .009) { abrir(p, m.ctx); return diz(falta ? falta + ' acabou agora. Monte de novo, por favor.' : 'A loja mudou o preço agora. Confira antes de adicionar.'); }
    const fe = faltaEstoque([...ui[m.ctx].cart, item]); if (fe) return diz(fe);
    m.emb = !!window.PCEmbala && m.ctx === 'cli' && modOn('embala') && !calmo() && p.monte !== 'pastel';
    m.estado = 'pondo'; m.abertas = false; m.valor = itemTotal(item); ui[m.ctx].cart.push(item); render(); pinta('Pronto, foi para o seu pedido');
    /* embalagem com a marca da loja (embala.js, função 'embala'): só no celular do cliente. Garçom, pastel e "reduzir movimento" seguem no jeito rápido */
    if (m.emb) return naCaixa(p, item);
    const pal = caixa.querySelector('.mt-palco'); pal.classList.add('pronto');
    if (!calmo()) { if (p.monte === 'pilha') { m.fis.vsq += 1.5; arruma(); } else if (p.monte === 'pastel') dobra(pal); else pal.querySelector('.mt-prato').animate([{ scale: 1 }, { scale: 1.03, offset: .4 }, { scale: 1 }], { duration: 700, easing: 'ease-in-out' }); if (p.monte !== 'tigela') setTimeout(() => caixa && vapor(pal), p.monte === 'pastel' ? 1700 : 0); } else if (p.monte === 'pastel') dobra(pal);
    try { navigator.vibrate && navigator.vibrate([14, 40, 14]); } catch (e) { }
    const eu = m; tDemo.push(setTimeout(() => { if (m === eu) { m.estado = 'feito'; pinta('Foi para o seu pedido'); } }, calmo() ? 350 : p.monte === 'pastel' ? 2100 : 950));
  }

  /* espera a última camada assentar, embala, voa até a sacola e mostra o que entrou */
  function naCaixa(p, item) {
    const eu = m, t0 = performance.now(), nomes = item.adics.map(a => a.nome), ings = nomes.slice(gTam(p) >= 0 ? 1 : 0);
    const vai = () => {
      if (m !== eu || !caixa) return;
      if (m.raf && performance.now() - t0 < 650) return requestAnimationFrame(vai);
      caixa.classList.add('embalando');
      /* pizza: antes da caixa, vai na pá para o forno a lenha (forno.js, função 'forno'). Da segunda em diante, mais rápido */
      if (p.monte === 'pizza' && window.PCForno && modOn('forno') && !eu.assou) { eu.assou = 1; return PCForno.assa({ som: modOn('fornosom'), dono: caixa, palco: caixa.querySelector('.mt-palco'), marca: { nome: S.loja.nome, logo: im('logo') }, veloz: document.documentElement.classList.contains('mo-on') ? .8 : ui[eu.ctx].cart.filter(i => i.pid === p.id).length > 1 ? .95 : .6 }).then(vai); }
      const pal = caixa.querySelector('.mt-palco'), lista = ings.map(n => n.toLowerCase()).join(', '), resumo = lista.charAt(0).toUpperCase() + lista.slice(1);
      const paz = pal.querySelector('.mt-pa'); if (paz) paz.animate([{ transform: 'none' }, { transform: 'translateY(520px)' }], { duration: 650, delay: 420, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards' });
      PCEmbala.embala({ ritmo: p.monte === 'pizza' ? .62 : 1, dono: caixa, palco: pal, tipo: p.monte, marca: { nome: S.loja.nome, logo: im('logo'), cor: S.loja.embCor || 'kraft' }, comanda: [item.nome, resumo], alvo: caixa.querySelector('.mt-sac'), chegou: () => {
        if (m !== eu || !caixa) return; m.estado = 'feito'; caixa.classList.remove('embalando');
        const r = document.createElement('div'); r.className = 'mt-resumo'; r.innerHTML = `${p.monte === 'pizza' ? '<i class="mt-prox"></i>' : ''}<b>${esc(item.nome)}</b><span>${esc([gTam(p) >= 0 ? nomes[0] : '', resumo].filter(Boolean).join('. '))}</span>`; pal.append(r); r.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
        pinta('Foi para o seu pedido'); PCEmbala.aviso(caixa, 'Foi para o seu pedido', item.nome + ', ' + brl(m.valor));
      } });
    };
    vai();
  }

  /* apresentação: monta sozinho, sem colocar no pedido */
  function mostrar(p, nomes, tam) {
    if (!abrir(p)) return; if (tam) { m.tam = tam; base(); pinta(); } const ops = p.grupos[gIng(p)].opcoes;
    nomes.forEach((n, k) => tDemo.push(setTimeout(() => { const i = ops.findIndex(o => o.ing === n || o.nome === n); if (m && i >= 0) mais(i); }, 500 + k * 850)));
    if (p.monte === 'pilha') tDemo.push(setTimeout(() => { if (m) { m.abertas = true; pinta('Cada camada com o nome'); } }, 1500 + nomes.length * 850));
  }
  /* foto do cartão no cardápio */
  const capa = p => `<img class="mt-capa${p.monte === 'pizza' ? ' mt-gira' : ''}" src="${foto(p.monte === 'pastel' ? 'pastel' : 'capa-' + (p.monte === 'pilha' || p.monte === 'pizza' ? p.monte : 'tigela'))}" alt="${esc(p.nome)}" loading="lazy" decoding="async">`;

  /* a pizza de um pedido, parada, com os sabores e a borda que o cliente escolheu (acompanhamento, forno.js); null se o cardápio mudou */
  function prato(it, lado = 300) {
    const p = S.produtos.find(x => x.id === it.pid), g = p && p.monte === 'pizza' && p.grupos[gIng(p)]; if (!g) return null;
    const ops = it.adics.filter(a => a.grupo === g.nome).map(a => g.opcoes.find(o => o.nome === (a.op || a.nome))).filter(Boolean), d = document.createElement('div'); if (!ops.length) return null;
    d.className = 'mt-prato'; d.innerHTML = `<img class="mt-b" src="${foto('massa')}" alt=""><img class="mt-b mt-molho" style="animation:none" src="${foto('molhotomate')}" alt=""><div class="mt-cobre"></div><div class="mt-ped"></div>`; const cb = d.querySelector('.mt-cobre'), pd = d.querySelector('.mt-ped'), n = p.sabores ? ops.length : 1;
    const poeI = (ing, i, a0, a1) => COBRE[ing] ? cobre(ing, i, 0, false, a0, a1, cb) : pedacos(ing, i, 0, false, a0, a1, pd, lado);
    if (p.sabores) ops.forEach((o, k) => { const a0 = -1.5708 + 6.2832 * k / n; o.rec.forEach((ing, z) => poeI(ing, g.opcoes.indexOf(o) + z * 3, a0, a0 + 6.2832 / n)); }); else ops.forEach((o, k) => poeI(o.ing, k, 0, 6.2832));
    const b = it.adics.find(a => a.grupo === 'Borda'), gb = p.grupos.find(x => x.nome === 'Borda'), ob = b && gb && gb.opcoes.find(o => o.nome === (b.op || b.nome)); if (ob && CREMES[ob.cor]) { const cv = document.createElement('canvas'); cv.width = cv.height = 420; cv.className = 'mt-c mt-borda'; cordao(cv, CREMES[ob.cor]); d.append(cv); }
    return d;
  }
  /* pedir de novo: pizza por sabores com o preço de hoje; null se algum sabor saiu */
  function refaz(p, i) { const g = p.grupos[gIng(p)], t = p.grupos[gTam(p)], vs = [], ad = []; for (const a of i.adics) { const gr = p.grupos.find(x => x.nome === a.grupo), o = gr && gr.opcoes.find(x => x.nome === (a.op || a.nome)); if (!o || o.esg) return null; if (gr === g) { vs.push(o.preco); ad.push({ ...a, preco: 0, v: o.preco }); } else ad.push({ ...a, preco: o.preco }); } return vs.length && t ? { pid: p.id, nome: p.nomePed || p.nome, preco: p.preco + regra(vs), setor: p.setor, qtd: i.qtd, adics: ad, tirar: [], obs: i.obs || '' } : null; }

  /* ---------- painel do dono: preço e "em falta" de cada ingrediente ---------- */
  function painel() {
    const l = S.produtos.map((p, i) => [p, i]).filter(([p]) => p.monte && gIng(p) >= 0); if (!l.length) return '';
    return `<div class="card mt-dono"><h3>${l.every(([p]) => p.sabores) ? 'Pizza: sabores, bordas e preços' : 'Monte o seu: ingredientes'}</h3><p class="mut small">Mude o preço ou desligue o que acabou. O cliente vê na hora. O preço base e o esgotado do produto ficam na tabela acima.</p>${l.map(([p, i]) => { const gi = gIng(p), ti = gTam(p); return `<details><summary><b>${esc(p.nome)}</b><span class="mut small">a partir de ${brl(aPartir(p))}</span></summary>
      ${p.sabores ? `<div class="mt-regra"><span>Pizza com mais de um sabor cobra</span><div class="mt-seg"><button aria-pressed="${S.loja.regraSabor !== 'maior'}" onclick="PCMonte.regraSabor('media')">pela média</button><button aria-pressed="${S.loja.regraSabor === 'maior'}" onclick="PCMonte.regraSabor('maior')">pelo mais caro</button></div></div>` : ''}${p.grupos.map((g, x) => [g, x]).filter(([, x]) => x !== gi).map(([g, x]) => `<div class="mt-ln cab"><span>${esc(g.nome)}</span><span>${p.sabores && x === ti ? 'Soma ao sabor' : 'Acréscimo'}</span><span>${x === ti ? '' : 'Tem hoje'}</span></div>${g.opcoes.map((o, k) => `<div class="mt-ln"><span>${esc(o.nome)}${o.sab ? ` <small class="mut">até ${o.sab} sabor${o.sab > 1 ? 'es' : ''}</small>` : ''}</span><input type="number" inputmode="decimal" min="0" step="0.5" value="${o.preco}" aria-label="Preço de ${esc(o.nome)}" onchange="PCMonte.preco(${i},${x},${k},this.value)">${x === ti ? '' : `<input type="checkbox" class="hr-chave3d" ${o.esg ? '' : 'checked'} aria-label="${esc(o.nome)} tem hoje" onchange="PCMonte.tem(${i},${x},${k},this.checked)">`}</div>`).join('')}`).join('')}
      <div class="mt-ln cab"><span>${p.sabores ? 'Sabor' : 'Ingrediente'}</span><span>Preço</span><span>Tem hoje</span></div>${p.grupos[gi].opcoes.map((o, k) => `<div class="mt-ln"><span>${esc(o.nome)}</span><input type="number" inputmode="decimal" min="0" step="0.5" value="${o.preco}" aria-label="Preço de ${esc(o.nome)}" onchange="PCMonte.preco(${i},${gi},${k},this.value)"><input type="checkbox" class="hr-chave3d" ${o.esg ? '' : 'checked'} aria-label="${esc(o.nome)} tem hoje" onchange="PCMonte.tem(${i},${gi},${k},this.checked)"></div>`).join('')}</details>`; }).join('')}</div>`;
  }
  function salvaDono(f) { const y = scrollY, ab = [...document.querySelectorAll('.mt-dono details')].map(d => d.open); f(); save(); document.querySelectorAll('.mt-dono details').forEach((d, i) => { d.open = !!ab[i]; }); scrollTo(0, y); }
  const mudaPreco = (i, g, k, v) => salvaDono(() => { const o = S.produtos[i].grupos[g].opcoes[k]; o.preco = Math.max(0, Math.min(500, Math.round((+String(v).replace(',', '.') || 0) * 100) / 100)); log(`Monte o seu: ${o.nome} ${brl(o.preco)}`); });
  const mudaTem = (i, g, k, on) => salvaDono(() => { const o = S.produtos[i].grupos[g].opcoes[k]; o.esg = !on; log(`Monte o seu: ${o.nome} ${on ? 'tem hoje' : 'em falta'}`); });

  const mudaRegra = r => salvaDono(() => { S.loja.regraSabor = r; log('Pizza com mais de um sabor: ' + (r === 'maior' ? 'cobra o mais caro' : 'cobra a média')); });

  /* ---------- produtos de exemplo (só na demonstração) ---------- */
  function exemplos() {
    const g = (nome, min, max, ops) => ({ nome, min, max, opcoes: ops.map(([n, v, k]) => k ? { nome: n, preco: v, ing: k } : { nome: n, preco: v }) });
    const p = (id, nome, nomePed, preco, setor, monte, desc, grupos) => ({ id, nome, nomePed, cat: 'Monte o seu', preco, setor, monte, desc, removiveis: [], grupos, esgotado: false, naoRemove: false, foto: '', precoDe: 0, selo: '', destaque: false, curto: '', acomp: [] });
    return [
      p('m1', 'Monte seu hambúrguer', 'Hambúrguer montado', 14, 'chapa', 'pilha', 'Pão e carne 150 g. O resto é com você', [g('Tamanho', 1, 1, [['Simples', 0], ['Duplo', 8]]), g('Ingredientes', 1, 10, [['Queijo', 3, 'queijo'], ['Bacon', 4, 'bacon'], ['Ovo', 2, 'ovo'], ['Alface', 0, 'alface'], ['Tomate', 0, 'tomate'], ['Cebola', 0, 'cebola'], ['Picles', 2, 'picles'], ['Molho da casa', 1.5, 'molho']])]),
      p('m2', 'Monte sua pizza', 'Pizza montada', 24, 'cozinha', 'pizza', 'Massa e molho de tomate. Escolha a cobertura', [g('Tamanho', 1, 1, [['P', 0], ['M', 10], ['G', 18]]), g('Ingredientes', 1, 8, [['Mussarela', 5, 'mussarela'], ['Calabresa', 5, 'calabresa'], ['Carne de sol', 8, 'carnedesol'], ['Catupiry', 5, 'catupiry'], ['Cebola', 0, 'cebola'], ['Tomate', 2, 'tomate'], ['Azeitona', 3, 'azeitona'], ['Manjericão', 0, 'manjericao']])]),
      p('m3', 'Monte seu açaí', 'Açaí montado', 12, 'bar', 'tigela', 'Açaí batido na hora. Escolha o que vai em cima', [g('Tamanho', 1, 1, [['300 ml', 0], ['500 ml', 5], ['700 ml', 9]]), g('Ingredientes', 1, 8, [['Banana', 0, 'banana'], ['Morango', 3, 'morango'], ['Uva', 3, 'uva'], ['Granola', 0, 'granola'], ['Leite em pó', 2, 'leiteempo'], ['Leite condensado', 2, 'condensado'], ['Paçoca', 1.5, 'pacoca'], ['Confete', 1.5, 'confete']])])
    ];
  }

  const css = document.createElement('style'); css.textContent = `
.com-mt{overflow:hidden}
.mt{position:fixed;inset:0;z-index:62;display:flex;flex-direction:column;background:var(--mtb,#f3f3f2);color:var(--mtt,#111);--l:rgba(0,0,0,.14);--c:#fff;--s:#5d5d5d;--bt:#111;--btt:#fff}
@media (prefers-color-scheme:dark){.mt{--mtb:#121212;--mtt:#f2f2f2;--l:rgba(255,255,255,.16);--c:#1d1d1d;--s:#a8a8a8;--bt:#f2f2f2;--btt:#111}}
.mt button{font:inherit;color:inherit;cursor:pointer}.mt button:focus-visible{outline:3px solid #1d6fe0;outline-offset:2px}
.mt h2:focus{outline:0}.mt .mt-dica,.mt .mt-tam{transition:opacity .15s}.mt.embalando .mt-dica,.mt.embalando .mt-tam{opacity:0!important}.mt.feito .mt-dica button{display:none}.mt-cab h2{flex:1}.mt-sac{position:relative}.mt-sac b{position:absolute;right:2px;top:4px;min-width:20px;height:20px;padding:0 5px;box-sizing:border-box;border-radius:999px;background:var(--bt);color:var(--btt);font-size:13px;line-height:20px;text-align:center}.mt-sac b:empty{display:none}
.mt-resumo{position:absolute;inset:0;display:grid;align-content:center;justify-items:center;gap:8px;text-align:center;padding:0 12px}.mt-resumo b{font-size:24px;line-height:1.15}.mt-resumo span{font-size:16px;line-height:1.4;color:var(--s);max-width:34ch}
.mt svg{display:block}.mt-cab svg,.mt-q svg,.mt-ok svg{fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.mt-cab{display:flex;align-items:center;gap:6px;padding:calc(6px + env(safe-area-inset-top,0px)) 14px 0 6px}.mt-cab h2{margin:0;font-size:20px;line-height:1.2}
.mt-v{width:48px;height:48px;border:0;background:none;display:grid;place-items:center;flex:none}.mt-v svg{width:26px;height:26px}
.mt-meio{flex:1;min-height:0;display:flex;flex-direction:column;overflow:auto}
.mt-palco-c{overflow-x:clip;flex:1 1 auto;display:flex;flex-direction:column;min-height:230px;padding:4px 16px 0}
.mt-tam{align-self:center;display:flex;border:1px solid var(--l);border-radius:999px;background:var(--c);padding:3px}
.mt-tam button{min-width:64px;min-height:44px;border:0;background:none;border-radius:999px;padding:0 16px;font-weight:600;font-size:15px;transition:background .2s,color .2s}.mt-tam button[aria-pressed=true]{background:var(--bt);color:var(--btt)}
.mt-palco{position:relative;flex:1;min-height:150px;margin-top:8px;display:grid;place-items:center;container-type:size}
.mt-pilha{position:absolute;left:50%;bottom:8px;width:0;height:0;transform-origin:0 100%;will-change:transform}
.mt-chao{position:absolute;left:-330px;bottom:-26px;width:660px;height:60px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.5),transparent)}
.mt-l{position:absolute;left:0;bottom:0;transform-origin:50% 100%;will-change:transform}.mt-l img,.mt-l canvas{display:block;width:100%;height:100%;filter:drop-shadow(0 7px 6px rgba(28,10,0,.42))}.mt-l[data-fixo=paobaixo] img{filter:none}
.mt-l i{position:absolute;left:calc(50% + 366px);top:var(--m,50%);translate:0 -50%;line-height:1;font-size:calc(13.5px / var(--e,1));font-style:normal;white-space:nowrap;opacity:0;transition:opacity .2s}.mt-l i::before{content:"";display:inline-block;width:1em;height:.08em;background:currentColor;vertical-align:middle;margin-right:.4em;opacity:.6}
.abertas .mt-l i{opacity:1}
.mt-prato{position:relative;width:min(100cqw,100cqh);aspect-ratio:1;transform:scale(var(--tam,1));transition:transform .32s cubic-bezier(.3,1.35,.5,1)}
.mt-b,.mt-cobre,.mt-ped,.mt-c,.mt-chuva{position:absolute;inset:0;width:100%;height:100%}.mt-b{filter:drop-shadow(0 10px 12px rgba(0,0,0,.35))}
.mt-molho{filter:none;-webkit-mask-image:radial-gradient(circle,#000 calc(var(--r) - 7%),transparent var(--r));mask-image:radial-gradient(circle,#000 calc(var(--r) - 7%),transparent var(--r));--r:80%;animation:mtEspalha 1.9s 1.9s cubic-bezier(.3,.1,.3,1) backwards}
@property --r{syntax:'<percentage>';inherits:false;initial-value:80%}
@keyframes mtEspalha{0%{--r:0%;rotate:-150deg}100%{--r:80%;rotate:0deg}}
.mt-parado *,.mt-parado{animation:none!important}
.mt-palco-c.banc{position:relative;overflow:hidden;color:#fff;isolation:isolate}.banc>.fo-banc{position:absolute;inset:0;width:100%;height:100%;z-index:-1}.banc .mt-dica{color:#fff;align-self:center;min-height:36px;margin:4px 0 8px;padding:0 14px;border-radius:999px;background:rgba(18,12,9,.74);z-index:3}.banc .mt-tam{z-index:3;color:var(--mtt,#111)}.banc .mt-resumo span{color:#f0e6dd}.banc .mt-resumo{text-shadow:0 1px 3px rgba(0,0,0,.6)}
.banc .mt-prato{width:min(88cqw,88cqh);transition:transform .7s cubic-bezier(.3,1.45,.5,1)}.mt-pa{position:absolute;left:50%;top:50%;width:0;height:0}.mt-pa svg{--L:calc(min(88cqw,88cqh)*var(--tam,1));transition:width .7s cubic-bezier(.3,1.45,.5,1),left .7s,top .7s}
.mt-concha{position:absolute;left:50%;top:50%;width:0;height:0;z-index:5;pointer-events:none}.mt-concha svg{position:absolute;width:calc(min(88cqw,88cqh)*.26);left:calc(min(88cqw,88cqh)*-.13);top:calc(min(88cqw,88cqh)*-.113);filter:drop-shadow(0 7px 5px rgba(0,0,0,.4))}
.mt-bis{position:absolute;inset:0;z-index:5;pointer-events:none}.mt-bis svg{position:absolute;width:19%;left:40.5%;bottom:93.500%;filter:drop-shadow(0 5px 4px rgba(0,0,0,.4))}
@media (min-width:900px){.mt-palco-c.banc{border-radius:22px}}
@property --ang{syntax:'<angle>';inherits:false;initial-value:360deg}.mt-passa{-webkit-mask-image:conic-gradient(#000 var(--ang),transparent 0);mask-image:conic-gradient(#000 var(--ang),transparent 0);animation:mtPassa 1.9s linear}@keyframes mtPassa{from{--ang:0deg}to{--ang:360deg}}
.mt-prox{width:58px;height:58px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#fff6e2,#f0d9ae 48%,#cda673 88%);box-shadow:0 7px 10px rgba(0,0,0,.45);animation:mtRespira 2.4s ease-in-out infinite alternate}@keyframes mtRespira{to{transform:scale(1.09)}}
.mt-gira{animation:mtGira 38s linear infinite}@keyframes mtGira{to{rotate:360deg}}@media (prefers-reduced-motion:reduce){.mt-gira,.mt-prox{animation:none}}
.mt-bola{position:absolute;left:50%;top:50%;width:34%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 38% 32%,#fff6e2,#f0d9ae 48%,#cda673 88%);box-shadow:0 10px 16px rgba(40,18,0,.4);transform:translate(-50%,-50%)}
.mt-farinha{position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none}.mt-farinha i{position:absolute;border-radius:50%;background:radial-gradient(closest-side,#fff,rgba(255,250,240,0));margin:-5px 0 0 -5px}
.mt-s{position:absolute;height:auto;filter:drop-shadow(0 2px 2px rgba(20,6,0,.55));transition:opacity .25s;will-change:transform}.mt-c{transition:opacity .25s;filter:drop-shadow(0 1px 1.500px rgba(20,6,0,.5))}
.mt-chuva b{position:absolute;border-radius:2px;box-shadow:0 1px 1px rgba(0,0,0,.35)}
.mt-prato{transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.pizza .mt-prato::after{content:"";position:absolute;inset:1%;border-radius:50%;background:radial-gradient(circle,rgba(255,140,30,.05) 40%,rgba(120,50,0,.42) 96%);opacity:0;transition:opacity 1.1s;mix-blend-mode:multiply}.pronto.pizza .mt-prato::after{opacity:1}
.mt-vapor{position:absolute;inset:0;pointer-events:none;z-index:40}.mt-vapor b{position:absolute;bottom:45%;left:30%;width:70px;height:110px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.34),transparent);filter:blur(9px);opacity:0;animation:mtVapor 2.8s ease-out}.mt-vapor b:nth-child(2){left:45%;animation-delay:.35s}.mt-vapor b:nth-child(3){left:58%;animation-delay:.75s}.mt-vapor b:nth-child(4){left:38%;animation-delay:1.1s}
@keyframes mtVapor{0%{opacity:0;transform:translateY(20px) scale(.6)}30%{opacity:.9}100%{opacity:0;transform:translate(18px,-130px) scale(1.7)}}
.mt-dica{display:flex;align-items:center;justify-content:center;gap:10px;min-height:46px;font-size:15px;color:var(--s);text-align:center}.mt-dica button{flex:none;min-height:44px;border:0;background:none;text-decoration:underline;text-underline-offset:3px;font-weight:600;font-size:15px;color:var(--mtt,#111);padding:0 4px}
.mt-ings{flex:none;padding:10px 12px 8px;border-top:1px solid var(--l);background:var(--c)}
.mt-gt{display:flex;justify-content:space-between;align-items:baseline;padding:0 4px 8px;font-size:15px}.mt-cont{color:var(--s);font-size:14px;font-variant-numeric:tabular-nums}
.mt-grade{display:grid;grid-template-columns:repeat(4,1fr);gap:8px 4px}
.mt-i{position:relative}.mt-p{width:100%;min-height:92px;border:0;background:none;padding:0 0 2px;display:grid;justify-items:center;align-content:start;gap:2px}
.mt-d{width:56px;height:56px;border-radius:50%;border:2px solid var(--l);background:#e4e4df;padding:6px;overflow:hidden;transition:border-color .15s,transform .15s}.mt-d img{display:block;width:100%;height:100%;object-fit:contain}.mt-d img.cheio{object-fit:cover;margin:-6px;width:calc(100% + 12px);height:calc(100% + 12px);max-width:none}.mt-p:active .mt-d{transform:scale(.92)}.mt-i.on .mt-d{border-color:var(--bt)}
.mt-n{font-size:13px;font-weight:600;line-height:1.15;margin-top:3px;overflow-wrap:anywhere}.mt-r{font-size:12px;color:var(--s);white-space:nowrap}
.mt-i.esg .mt-d{opacity:.4;filter:grayscale(1)}.mt-i.esg .mt-n{color:var(--s)}.mt .mt-i.esg .mt-p{cursor:default}
.mt-q{position:absolute;left:calc(50% + 12px);top:-3px;min-width:24px;height:24px;border-radius:999px;background:var(--bt);color:var(--btt);font-size:13px;font-weight:700;display:grid;place-items:center;pointer-events:none}.mt-q:empty{display:none}.mt-q svg{width:15px;height:15px;stroke-width:3}
.mt-t{position:absolute;left:calc(50% - 46px);top:-10px;width:44px;height:44px;border:0;background:none;padding:0;font-size:0!important}.mt-t[hidden]{display:none}.mt-t::before{content:"";position:absolute;left:8px;top:8px;width:26px;height:26px;border-radius:50%;background:var(--c);border:1.5px solid var(--bt);box-sizing:border-box}.mt-t::after{content:"";position:absolute;left:15px;top:20px;width:12px;height:2px;background:var(--bt)}
.mt-ex{margin-top:12px;padding:0 4px}.mt-ex>b{display:block;font-size:15px;margin-bottom:6px}.mt-ex>div{display:flex;flex-wrap:wrap;gap:8px}.mt-ex button{min-height:44px;border:1px solid var(--l);background:none;border-radius:12px;padding:4px 14px;font-weight:600;font-size:14px;display:grid;align-content:center;justify-items:center;line-height:1.2}.mt-ex small{font-weight:500;color:var(--s)}.mt-ex button[aria-pressed=true]{background:var(--bt);color:var(--btt);border-color:var(--bt)}.mt-ex button[aria-pressed=true] small{color:inherit}.mt-ex button:disabled{opacity:.45}
.mt-corte{position:absolute;inset:0}.mt-corte b{position:absolute;left:50%;top:6%;height:44%;width:2px;margin-left:-1px;transform-origin:50% 100%;background:linear-gradient(rgba(60,20,0,.55),rgba(60,20,0,.15))}
.mt-frito{position:absolute;left:50%;top:50%;width:min(92cqw,150cqh);max-width:560px;transform:translate(-50%,-50%);filter:drop-shadow(0 12px 12px rgba(0,0,0,.4))}
.mt-dobra,.mt-tampa{position:absolute;inset:0;width:100%;height:100%;transform-origin:50% 50%;backface-visibility:hidden}.mt-dobra{clip-path:inset(0 0 50% 0)}.mt-tampa{clip-path:inset(50% 0 0 0)}.pastel .mt-prato{perspective:900px}
.mt-seg{display:flex;border:1px solid var(--line);border-radius:12px;padding:3px}.mt-seg button{flex:1;min-height:44px;border:0;background:none;border-radius:9px;padding:0 14px;font:inherit;font-weight:600;color:inherit;cursor:pointer}.mt-seg button[aria-pressed=true]{background:#141414;color:#fff}@media (prefers-color-scheme:dark){.mt-seg button[aria-pressed=true]{background:#f2f2f2;color:#141414}}.mt-regra{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:8px 0}
.mt-ilu{margin:6px 4px 0;font-size:12px;color:var(--s)}
.mt-pe{display:flex;gap:8px;padding:8px 12px calc(10px + env(safe-area-inset-bottom,0px));background:var(--c)}
.mt .mt-bt{flex:1;min-width:0;min-height:56px;border-radius:14px;border:1px solid var(--bt);background:var(--bt);color:var(--btt);font-weight:700;font-size:17px;padding:0 18px;display:flex;align-items:center;justify-content:space-between;gap:10px;transition:background .25s,color .25s}
.mt .mt-bt b,.mt-val,.mt-nq{white-space:nowrap;font-variant-numeric:tabular-nums}.mt-val small{font-size:14px;font-weight:600;opacity:.8;margin-right:8px}
.mt .mt-bt.vazio{background:var(--mtb,#f3f3f2);color:var(--mtt,#111);border-color:var(--l)}.mt .mt-bt.ok{background:#15803d;border-color:#15803d;color:#fff;opacity:1}.mt .mt-bt.mt-sec{flex:0 1 auto;background:none;color:var(--mtt,#111);border-color:var(--l);justify-content:center;padding:0 14px;font-size:16px}
.mt-ok{display:flex;align-items:center;gap:8px}.mt-ok svg{width:22px;height:22px}
.mt.feito .mt-ings{pointer-events:none}.mt.feito .mt-grade,.mt.feito .mt-tam{opacity:.45}
@media (max-width:899px){.mt.vendo .mt-ings{display:none}}
@media (max-width:899px) and (max-height:700px){.mt-palco-c{min-height:200px}.mt-palco{min-height:120px;margin-top:4px}.mt-dica{min-height:44px}.mt-d{width:48px;height:48px}.mt-p{min-height:84px}.mt-ings{padding-top:8px}.mt-gt{padding-bottom:6px}.mt-ilu{display:none}}
@media (min-width:900px){.mt-cab{padding:14px 24px 0 16px}.mt-cab h2{font-size:26px}.mt-meio{flex-direction:row;gap:32px;padding:8px 40px 16px;overflow:hidden}.mt-palco-c{flex:1.1;padding:0}.mt-ings{flex:1;max-width:560px;align-self:center;max-height:100%;overflow:auto;border:1px solid var(--l);border-radius:22px;padding:22px}.mt-grade{gap:18px 8px}.mt-d{width:76px;height:76px}.mt-n{font-size:15px}.mt-r{font-size:14px}.mt-q{left:calc(50% + 20px)}.mt-t{left:calc(50% - 54px)}.mt-pe{justify-content:flex-end;padding:12px 40px 20px;border-top:1px solid var(--l)}.mt .mt-bt{flex:0 0 380px}.mt .mt-bt.mt-sec{flex:0 0 180px}}
@media (prefers-reduced-motion:reduce){.mt *{transition:none!important;animation:none!important}}
.ph .mt-capa{width:100%!important;height:100%!important;padding:5%;box-sizing:border-box;object-fit:contain!important;display:block}.pc.mtc .ph,.mc.mtc .ph{background:#ececea!important}
@media (prefers-color-scheme:dark){.pc.mtc .ph,.mc.mtc .ph{background:#262626!important}}
.mt-dono details{border-top:1px solid var(--line)}.mt-dono summary{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:52px;cursor:pointer;list-style:none}.mt-dono summary::after{content:"";width:9px;height:9px;border:solid currentColor;border-width:0 2px 2px 0;rotate:45deg;margin:0 6px 4px 0;order:3}.mt-dono summary .mut{margin-left:auto}.mt-dono details[open] summary::after{rotate:225deg;margin-bottom:-4px}
.mt-ln{display:grid;grid-template-columns:1fr 96px 68px;gap:10px;align-items:center;min-height:52px}.mt-ln input[type=number]{width:96px;min-height:44px}.mt-ln .hr-chave3d{justify-self:end}.mt-ln.cab{min-height:32px;font-size:13px;color:var(--mut)}.mt-ln.cab span:last-child:nth-child(3){text-align:right}
`; document.head.append(css);

  window.PCMonte = { abrir, fechar, mostrar, capa, prato, aPartir, painel, preco: mudaPreco, tem: mudaTem, regraSabor: mudaRegra, refaz, exemplos, aberto: () => !!caixa };
})();
