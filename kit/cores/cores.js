/* Cores do cliente (Padrão HR 57 e 59): tira da logo as paletas prontas e acerta o contraste.
   Mesmo cálculo do estúdio de unhas (unhas/js/core.js), em script comum para qualquer sistema.
   HRCores.paletasDaLogo(src) -> Promise<[{nome, cor, amb}]>  (cor = destaque, amb = ambiente/fundo)
   HRCores.contraste(a, b) -> razão WCAG · HRCores.ate(cor, fundo, alvo, k) -> cor ajustada até o contraste pedido
   HRCores.aplica(cor, amb, el) -> --marca, --marca-claro (para fundo claro), --marca-escuro (para fundo escuro), --marca-amb */
(function () {
  'use strict';
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const luz = c => { const f = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const contraste = (a, b) => { const [x, y] = [luz(rgb(a)), luz(rgb(b))].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  const ok = c => /^#[0-9a-f]{6}$/i.test(c || '');
  // escurece (k<0) ou clareia (k>0) até chegar ao contraste; dourado escurece para bronze, não para verde-oliva
  const ate = (cor, fundo, alvo, k) => { let c = rgb(cor), i = 0; while (contraste(hex(c), fundo) < alvo && i++ < 60) c = k < 0 ? (c[0] >= c[1] && c[1] > c[2] ? [c[0] * .965, c[1] * .945, c[2] * .92] : c.map(v => v * .95)) : c.map(v => v + (255 - v) * .08); return hex(c); };
  // logo quase toda preta ou branca, com a cor num detalhe pequeno (ex.: preta com dourado): junta os pontos coloridos pela família da cor
  function pequena(d, tot, fundo) {
    const g = {}; for (let i = 0; i < d.length; i += 4) { const v = [d[i], d[i + 1], d[i + 2]], mx = Math.max(...v), cr = mx - Math.min(...v); if (d[i + 3] < 200 || cr < 38 || mx < 60) continue; const h = mx === v[0] ? (v[1] - v[2]) / cr : mx === v[1] ? 2 + (v[2] - v[0]) / cr : 4 + (v[0] - v[1]) / cr, k = Math.round(h + 6) % 6; (g[k] = g[k] || []).push([cr, v]); }
    const m = Object.values(g).sort((a, b) => b.length - a.length)[0]; if (!m || m.length < tot * .001) return [];
    m.sort((a, b) => b[0] - a[0]); const t = m.slice(0, Math.ceil(m.length * .35)), c = hex([0, 1, 2].map(j => t.reduce((s, x) => s + x[1][j], 0) / t.length));
    return [{ nome: 'Igual à logo', cor: c, amb: fundo }, { nome: 'Mais viva', cor: c, amb: c }];
  }
  async function paletasDaLogo(src) {
    const im = new Image(); im.crossOrigin = 'anonymous'; im.src = src; await im.decode();
    const n = 96, cv = document.createElement('canvas'); cv.width = cv.height = n; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, n, n);
    const d = x.getImageData(0, 0, n, n).data, g = {}; let tot = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; tot++; const k = [0, 1, 2].map(j => d[i + j] >> 5).join(), q = g[k] = g[k] || { n: 0, s: [0, 0, 0] }; q.n++; [0, 1, 2].forEach(j => q.s[j] += d[i + j]); }
    const l = Object.values(g).filter(q => q.n > tot * .003).map(q => { const v = q.s.map(t => t / q.n), mx = Math.max(...v), mn = Math.min(...v); return { v, n: q.n, h: hex(v), sat: mx ? (mx - mn) / mx : 0, mx, cr: mx - mn }; }).sort((a, b) => b.n - a.n);
    if (!l.length) return [];
    const vivas = l.filter(q => q.cr > 38 && q.mx > 60);
    const viva = [...vivas].sort((a, b) => b.cr * Math.sqrt(b.n) * (b.mx > 235 ? .5 : 1) - a.cr * Math.sqrt(a.n) * (a.mx > 235 ? .5 : 1))[0];
    const fundo = l[0].mx > 40 && !(l[0].mx > 228 && l[0].sat < .08) ? l[0] : null, dest = viva || fundo; if (!dest) return pequena(d, tot, l[0].h);
    const mistura = (a, b, p) => hex(a.map((v, i) => v * p + b[i] * (1 - p))), funda = [...vivas].sort((a, b) => a.mx - b.mx)[0] || dest, out = [];
    const df = (a, b) => rgb(a).reduce((t, v, i) => t + Math.abs(v - rgb(b)[i]), 0);
    const poe = (nome, cor, amb) => { if (out.every(o => df(o.cor, cor) + df(o.amb, amb) > 46)) out.push({ nome, cor, amb }); };
    const amb = (fundo || dest).h;
    poe('Igual à logo', dest.h, amb); poe('Mais escura', mistura(funda.v, [20, 14, 10], .8), amb); poe('Mais viva', dest.h, dest.h);
    poe('Discreta', mistura(rgb(amb), [38, 38, 40], .3), mistura(rgb(amb), [205, 205, 205], .55)); poe('Clara', dest.h, mistura(rgb(amb), [250, 246, 240], .38));
    return out.slice(0, 5);
  }
  function aplica(cor, amb, el) {
    const c = ok(cor) ? cor : '#8a8a90', r = (el || document.documentElement).style;
    r.setProperty('--marca', c); r.setProperty('--marca-amb', ok(amb) ? amb : c);
    r.setProperty('--marca-claro', ate(c, '#ffffff', 4.6, -1)); r.setProperty('--marca-escuro', ate(c, '#161518', 4.6, 1));
    // texto em cima da cor da marca: branco ou quase preto, o que ler melhor
    r.setProperty('--marca-tinta', contraste(c, '#ffffff') >= contraste(c, '#141414') ? '#ffffff' : '#141414');
  }
  window.HRCores = { paletasDaLogo, contraste, ate, aplica, ok };
})();
